#import <Foundation/Foundation.h>
#import <PDFKit/PDFKit.h>
#import <AppKit/AppKit.h>

static int renderPage(PDFPage *page, NSString *outPath, CGFloat scale, CGRect cropNorm, BOOL hasCrop) {
    CGRect box = [page boundsForBox:kPDFDisplayBoxMediaBox];
    CGRect srcRect = box;
    if (hasCrop) {
        // cropNorm: x, y, w, h in [0,1], with origin at TOP-LEFT of page visually
        CGFloat x = box.origin.x + cropNorm.origin.x * box.size.width;
        CGFloat w = cropNorm.size.width * box.size.width;
        CGFloat h = cropNorm.size.height * box.size.height;
        CGFloat y = box.origin.y + (1.0 - cropNorm.origin.y - cropNorm.size.height) * box.size.height;
        srcRect = CGRectMake(x, y, w, h);
    }
    NSInteger pxW = (NSInteger)llround(srcRect.size.width * scale);
    NSInteger pxH = (NSInteger)llround(srcRect.size.height * scale);
    if (pxW <= 0 || pxH <= 0) return 1;

    CGColorSpaceRef cs = CGColorSpaceCreateDeviceRGB();
    CGContextRef ctx = CGBitmapContextCreate(NULL, pxW, pxH, 8, pxW * 4, cs, kCGImageAlphaPremultipliedLast);
    CGColorSpaceRelease(cs);
    if (!ctx) return 2;

    CGContextSetRGBFillColor(ctx, 1.0, 1.0, 1.0, 1.0);
    CGContextFillRect(ctx, CGRectMake(0, 0, pxW, pxH));
    CGContextSetInterpolationQuality(ctx, kCGInterpolationHigh);
    CGContextSetAllowsAntialiasing(ctx, true);
    CGContextSetShouldAntialias(ctx, true);

    CGContextScaleCTM(ctx, scale, scale);
    CGContextTranslateCTM(ctx, -srcRect.origin.x, -srcRect.origin.y);

    // Draw PDF page
    CGPDFPageRef cgPage = page.pageRef;
    if (cgPage) {
        CGContextDrawPDFPage(ctx, cgPage);
    }

    CGImageRef img = CGBitmapContextCreateImage(ctx);
    CGContextRelease(ctx);
    if (!img) return 3;

    NSBitmapImageRep *rep = [[NSBitmapImageRep alloc] initWithCGImage:img];
    CGImageRelease(img);
    NSData *png = [rep representationUsingType:NSBitmapImageFileTypePNG properties:@{}];
    BOOL ok = [png writeToFile:outPath atomically:YES];
    return ok ? 0 : 4;
}

int main(int argc, const char *argv[]) {
    @autoreleasepool {
        if (argc < 4) {
            fprintf(stderr, "Usage: pdf_render <pdf> <out_dir_or_png> <all|pageNum> [scale] [cx cy cw ch]\n");
            return 1;
        }
        NSString *pdfPath = [NSString stringWithUTF8String:argv[1]];
        NSString *outTarget = [NSString stringWithUTF8String:argv[2]];
        NSString *mode = [NSString stringWithUTF8String:argv[3]];
        CGFloat scale = (argc >= 5) ? atof(argv[4]) : 0.75;

        PDFDocument *doc = [[PDFDocument alloc] initWithURL:[NSURL fileURLWithPath:pdfPath]];
        if (!doc) { fprintf(stderr, "Cannot open PDF\n"); return 1; }

        if ([mode isEqualToString:@"all"]) {
            for (NSUInteger i = 0; i < doc.pageCount; i++) {
                PDFPage *p = [doc pageAtIndex:i];
                NSString *out = [outTarget stringByAppendingPathComponent:[NSString stringWithFormat:@"page_%02lu.png", (unsigned long)(i + 1)]];
                int rc = renderPage(p, out, scale, CGRectZero, NO);
                CGRect b = [p boundsForBox:kPDFDisplayBoxMediaBox];
                printf("Page %02lu: %.0fx%.0f pt (rot=%ld) -> %s (rc=%d)\n",
                       (unsigned long)(i+1), b.size.width, b.size.height, (long)p.rotation, out.UTF8String, rc);
            }
        } else {
            NSInteger pno = [mode integerValue];
            if (pno < 1 || pno > (NSInteger)doc.pageCount) { fprintf(stderr, "Invalid page\n"); return 1; }
            PDFPage *p = [doc pageAtIndex:(NSUInteger)(pno - 1)];
            BOOL hasCrop = (argc >= 9);
            CGRect crop = hasCrop ? CGRectMake(atof(argv[5]), atof(argv[6]), atof(argv[7]), atof(argv[8])) : CGRectZero;
            int rc = renderPage(p, outTarget, scale, crop, hasCrop);
            printf("Rendered page %ld -> %s (rc=%d)\n", (long)pno, outTarget.UTF8String, rc);
            return rc;
        }
    }
    return 0;
}
