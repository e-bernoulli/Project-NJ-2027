/**
 * Physically Accurate NOAA Solar Ephemeris & True-North Survey Mapping
 * for 24 Marion Ave, Cliffside Park, NJ (40.8222° N, 73.9879° W).
 */

import * as THREE from 'three';
import { PROJECT } from '../data/project.js';

const DEG = Math.PI / 180;
const RAD = 180 / Math.PI;

/**
 * Determine US Eastern DST (2nd Sunday in March to 1st Sunday in November).
 * Returns UTC offset in hours (-4 for EDT, -5 for EST).
 */
export function getEasternUtcOffset(year, month, day) {
  // month: 1..12
  if (month < 3 || month > 11) return -5;
  if (month > 3 && month < 11) return -4;
  const dow = (y, m, d) => new Date(Date.UTC(y, m - 1, d)).getUTCDay();
  if (month === 3) {
    // 2nd Sunday of March
    const firstSun = 1 + ((7 - dow(year, 3, 1)) % 7);
    const secondSun = firstSun + 7;
    return day >= secondSun ? -4 : -5;
  }
  // 1st Sunday of November
  const firstSun = 1 + ((7 - dow(year, 11, 1)) % 7);
  return day < firstSun ? -4 : -5;
}

export function dayOfYear(month, day, year = 2026) {
  const start = Date.UTC(year, 0, 1);
  const cur = Date.UTC(year, month - 1, day);
  return Math.floor((cur - start) / 86400000) + 1;
}

export function monthDayFromDoy(doy, year = 2026) {
  const clamped = Math.max(1, Math.min(365, Math.round(doy)));
  const d = new Date(Date.UTC(year, 0, clamped));
  return { month: d.getUTCMonth() + 1, day: d.getUTCDate() };
}

/**
 * Compute solar altitude (deg) and azimuth (deg CW from True North)
 * using NOAA solar equations (accurate to ~0.05°).
 */
export function computeSunPosition(month, day, localHour, year = 2026) {
  const { latitude, longitude } = PROJECT.geo;
  const tz = getEasternUtcOffset(year, month, day);
  const doy = dayOfYear(month, day, year);

  // Fractional year gamma (radians)
  const gamma = (2 * Math.PI / 365) * (doy - 1 + (localHour - 12) / 24);

  // Equation of time (minutes)
  const eqTime = 229.18 * (
    0.000075
    + 0.001868 * Math.cos(gamma)
    - 0.032077 * Math.sin(gamma)
    - 0.014615 * Math.cos(2 * gamma)
    - 0.040849 * Math.sin(2 * gamma)
  );

  // Solar declination angle (radians)
  const decl =
    0.006918
    - 0.399912 * Math.cos(gamma)
    + 0.070257 * Math.sin(gamma)
    - 0.006758 * Math.cos(2 * gamma)
    + 0.000907 * Math.sin(2 * gamma)
    - 0.002697 * Math.cos(3 * gamma)
    + 0.001480 * Math.sin(3 * gamma);

  // True solar time (minutes)
  const timeOffset = eqTime + 4 * longitude - 60 * tz;
  const tst = localHour * 60 + timeOffset;
  const haDeg = (tst / 4) - 180; // hour angle in degrees
  const ha = haDeg * DEG;
  const lat = latitude * DEG;

  // Solar zenith angle
  const cosZenith = Math.max(-1, Math.min(1,
    Math.sin(lat) * Math.sin(decl) + Math.cos(lat) * Math.cos(decl) * Math.cos(ha)
  ));
  const zenith = Math.acos(cosZenith);
  const altitudeDeg = 90 - zenith * RAD;

  // Solar azimuth (clockwise from True North: 0=N, 90=E, 180=S, 270=W)
  const denom = Math.cos(lat) * Math.sin(zenith);
  let azimuthDeg = 180;
  if (Math.abs(denom) > 1e-6) {
    const cosAz = Math.max(-1, Math.min(1,
      (Math.sin(decl) - Math.sin(lat) * cosZenith) / denom
    ));
    const az = Math.acos(cosAz) * RAD;
    azimuthDeg = haDeg > 0 ? (360 - az) % 360 : az;
  }

  // Approximate sunrise / sunset local hours
  const cosHa0 = Math.max(-1, Math.min(1,
    (Math.cos(90.833 * DEG) / (Math.cos(lat) * Math.cos(decl))) - Math.tan(lat) * Math.tan(decl)
  ));
  const ha0Deg = Math.acos(cosHa0) * RAD;
  const solarNoonMin = 720 - 4 * longitude - eqTime + 60 * tz;
  const sunriseHour = (solarNoonMin - ha0Deg * 4) / 60;
  const sunsetHour = (solarNoonMin + ha0Deg * 4) / 60;

  return {
    altitudeDeg,
    azimuthDeg,
    sunriseHour,
    sunsetHour,
    tzLabel: tz === -4 ? 'EDT' : 'EST',
    direction: sunDirectionVector(altitudeDeg, azimuthDeg),
    compassLabel: azimuthToCompass(azimuthDeg),
  };
}

/**
 * Map (altitudeDeg, azimuthDeg CW from True North) to Three.js world unit vector
 * pointing FROM the building TOWARD the sun, using exact Sheet A1 survey bearings!
 */
export function sunDirectionVector(altitudeDeg, azimuthDeg) {
  const alt = altitudeDeg * DEG;
  const az = azimuthDeg * DEG;
  const [nx, nz] = PROJECT.geo.northVec;
  const [ex, ez] = PROJECT.geo.eastVec;

  const horiz = Math.cos(alt);
  const nComp = horiz * Math.cos(az);
  const eComp = horiz * Math.sin(az);

  return new THREE.Vector3(
    nComp * nx + eComp * ex,
    Math.sin(alt),
    nComp * nz + eComp * ez
  ).normalize();
}

export function azimuthToCompass(az) {
  const dirs = ['N', 'NNE', 'NE', 'ENE', 'E', 'ESE', 'SE', 'SSE', 'S', 'SSW', 'SW', 'WSW', 'W', 'WNW', 'NW', 'NNW'];
  return dirs[Math.round(((az % 360 + 360) % 360) / 22.5) % 16];
}

export function formatHour(h) {
  const totalMin = Math.round(((h % 24) + 24) % 24 * 60);
  const hh = Math.floor(totalMin / 60) % 24;
  const mm = totalMin % 60;
  const ampm = hh >= 12 ? 'PM' : 'AM';
  const h12 = hh % 12 === 0 ? 12 : hh % 12;
  return `${h12}:${String(mm).padStart(2, '0')} ${ampm}`;
}

/**
 * Sample the sun arc across daylight hours for the 3D sky path visualization.
 */
export function computeSolarArcPoints(month, day, radius = 95, center = new THREE.Vector3(18, 0, -27.5)) {
  const pts = [];
  for (let h = 4.5; h <= 21.0; h += 0.25) {
    const pos = computeSunPosition(month, day, h);
    if (pos.altitudeDeg >= -0.5) {
      pts.push(center.clone().addScaledVector(pos.direction, radius));
    }
  }
  return pts;
}
