/**
 * Native Astronomical Calculation Engine for Astrology
 *
 * Computes approximate geocentric ecliptic longitudes for celestial bodies
 * using simplified Keplerian orbital elements referenced to the J2000.0 epoch.
 *
 * Purpose: Generate natal chart data for astrological interpretation.
 * The engine calculates the zodiac sign placement for the Sun, Moon,
 * major planets (Mercury through Neptune), and the Ascendant (Rising Sign).
 *
 * Accuracy: Generally within 1–2° for planets, sufficient for determining
 * zodiac sign boundaries in most cases. The Moon may have up to ~2° error
 * without full perturbation series. For dates far from J2000.0 (2000-01-01),
 * accuracy degrades gradually.
 *
 * Limitations:
 * - Uses simplified perturbation corrections for the Moon (3 largest terms only)
 * - Does not include Pluto (its orbit is too irregular for simple Keplerian models)
 * - House cusps use the simple Ascendant-based Whole Sign system
 * - No aspect calculation (can be added as post-processing)
 */

// ============================================================
// Constants
// ============================================================

const RAD = Math.PI / 180.0;
const DEG = 180.0 / Math.PI;

/** Obliquity of the ecliptic at J2000.0, in degrees */
const OBLIQUITY = 23.4393;

// ============================================================
// Types
// ============================================================

export interface PlanetPosition {
  /** Ecliptic longitude in degrees [0, 360) */
  longitude: number;
  /** Zodiac sign name */
  zodiac: string;
  /** Degree within the sign [0, 30) */
  degree: number;
}

export interface NatalChart {
  Sun: PlanetPosition;
  Moon: PlanetPosition;
  Mercury: PlanetPosition;
  Venus: PlanetPosition;
  Mars: PlanetPosition;
  Jupiter: PlanetPosition;
  Saturn: PlanetPosition;
  Uranus: PlanetPosition;
  Neptune: PlanetPosition;
  Ascendant: PlanetPosition;
}

/** Orbital elements as functions of day-number d (days since J2000.0) */
interface OrbitalElements {
  /** Longitude of ascending node (Ω), degrees */
  N: (d: number) => number;
  /** Inclination to the ecliptic, degrees */
  i: (d: number) => number;
  /** Argument of perihelion (ω), degrees */
  w: (d: number) => number;
  /** Semi-major axis, AU (Earth radii for Moon) */
  a: (d: number) => number;
  /** Eccentricity */
  e: (d: number) => number;
  /** Mean anomaly, degrees */
  M: (d: number) => number;
}

// ============================================================
// Math utilities
// ============================================================

/** Normalize an angle to [0, 360) */
function norm360(angle: number): number {
  let a = angle % 360.0;
  if (a < 0) a += 360.0;
  return a;
}

/** Convert a JS Date to Julian Date */
function toJulianDate(date: Date): number {
  return date.getTime() / 86400000.0 + 2440587.5;
}

/** Days since J2000.0 epoch (2000-01-01 12:00 UTC) */
function daysSinceJ2000(date: Date): number {
  return toJulianDate(date) - 2451545.0;
}

/**
 * Solve Kepler's equation M = E - e·sin(E) for E using Newton-Raphson.
 * @param M_deg  Mean anomaly in degrees
 * @param e      Eccentricity
 * @returns      Eccentric anomaly in radians
 */
function solveKepler(M_deg: number, e: number): number {
  const M_rad = norm360(M_deg) * RAD;
  let E = M_rad; // initial guess

  for (let iter = 0; iter < 15; iter++) {
    const dE = (E - e * Math.sin(E) - M_rad) / (1 - e * Math.cos(E));
    E -= dE;
    if (Math.abs(dE) < 1e-12) break;
  }
  return E;
}

/**
 * From eccentric anomaly E and eccentricity e, compute:
 * - true anomaly v (degrees)
 * - heliocentric distance r (in units of semi-major axis)
 */
function trueAnomalyAndRadius(E: number, e: number): { v: number; r: number } {
  const xv = Math.cos(E) - e;
  const yv = Math.sqrt(1 - e * e) * Math.sin(E);
  const v = norm360(Math.atan2(yv, xv) * DEG);
  const r = Math.sqrt(xv * xv + yv * yv); // in units of a
  return { v, r };
}

// ============================================================
// Orbital Elements (simplified, from Paul Schlyter's page)
// Reference: https://stjarnhimlen.se/comp/ppcomp.html
// ============================================================

const elements: Record<string, OrbitalElements> = {
  // "Sun" = Earth's orbit around the Sun (N=0, i=0 by definition)
  Sun: {
    N: () => 0.0,
    i: () => 0.0,
    w: (d) => 282.9404 + 4.70935e-5 * d,
    a: () => 1.0,
    e: (d) => 0.016709 - 1.151e-9 * d,
    M: (d) => norm360(356.0470 + 0.9856002585 * d),
  },
  Moon: {
    N: (d) => norm360(125.1228 - 0.0529538083 * d),
    i: () => 5.1454,
    w: (d) => norm360(318.0634 + 0.1643573223 * d),
    a: () => 60.2666, // Earth radii
    e: () => 0.054900,
    M: (d) => norm360(115.3654 + 13.0649929509 * d),
  },
  Mercury: {
    N: (d) => norm360(48.3313 + 3.24587e-5 * d),
    i: (d) => 7.0047 + 5.00e-8 * d,
    w: (d) => norm360(29.1241 + 1.01444e-5 * d),
    a: () => 0.387098,
    e: (d) => 0.205635 + 5.59e-10 * d,
    M: (d) => norm360(168.6562 + 4.0923344368 * d),
  },
  Venus: {
    N: (d) => norm360(76.6799 + 2.46590e-5 * d),
    i: (d) => 3.3946 + 2.75e-8 * d,
    w: (d) => norm360(54.8910 + 1.38374e-5 * d),
    a: () => 0.723330,
    e: (d) => 0.006773 - 1.302e-9 * d,
    M: (d) => norm360(48.0052 + 1.6021302244 * d),
  },
  Mars: {
    N: (d) => norm360(49.5574 + 2.11081e-5 * d),
    i: (d) => 1.8497 - 1.78e-8 * d,
    w: (d) => norm360(286.5016 + 2.92961e-5 * d),
    a: () => 1.523688,
    e: (d) => 0.093405 + 2.516e-9 * d,
    M: (d) => norm360(18.6021 + 0.5240207766 * d),
  },
  Jupiter: {
    N: (d) => norm360(100.4542 + 2.76854e-5 * d),
    i: (d) => 1.3030 - 1.557e-7 * d,
    w: (d) => norm360(273.8777 + 1.64505e-5 * d),
    a: () => 5.20256,
    e: (d) => 0.048498 + 4.469e-9 * d,
    M: (d) => norm360(19.8950 + 0.0830853001 * d),
  },
  Saturn: {
    N: (d) => norm360(113.6634 + 2.38980e-5 * d),
    i: (d) => 2.4886 - 1.081e-7 * d,
    w: (d) => norm360(339.3939 + 2.97661e-5 * d),
    a: () => 9.55475,
    e: (d) => 0.055546 - 9.499e-9 * d,
    M: (d) => norm360(316.9670 + 0.0334442282 * d),
  },
  Uranus: {
    N: (d) => norm360(74.0005 + 1.3978e-5 * d),
    i: (d) => 0.7733 + 1.9e-8 * d,
    w: (d) => norm360(96.6612 + 3.0565e-5 * d),
    a: () => 19.18171,
    e: (d) => 0.047318 + 7.45e-9 * d,
    M: (d) => norm360(142.5905 + 0.011725806 * d),
  },
  Neptune: {
    N: (d) => norm360(131.7806 + 3.0173e-5 * d),
    i: (d) => 1.7700 - 2.55e-7 * d,
    w: (d) => norm360(272.8461 - 6.027e-6 * d),
    a: () => 30.05826,
    e: (d) => 0.008606 + 2.15e-9 * d,
    M: (d) => norm360(260.2471 + 0.005995147 * d),
  },
};

// ============================================================
// Core calculation: heliocentric ecliptic coordinates
// ============================================================

/**
 * Compute heliocentric ecliptic coordinates (x, y, z) of a planet.
 * For the "Sun" entry this returns Earth's heliocentric position.
 * For the Moon, this returns geocentric ecliptic coordinates directly.
 */
function heliocentricXYZ(
  el: OrbitalElements,
  d: number
): { x: number; y: number; z: number; r: number; lon: number } {
  const M = el.M(d);
  const e = el.e(d);
  const E = solveKepler(M, e);
  const { v, r: rNorm } = trueAnomalyAndRadius(E, e);
  const r = rNorm * el.a(d);

  const N = el.N(d);
  const i = el.i(d);
  const w = el.w(d);

  // Longitude in the orbital plane, measured from ascending node
  const lonInPlane = v + w;

  // Convert orbital plane → ecliptic XYZ
  const lonRad = lonInPlane * RAD;
  const NRad = N * RAD;
  const iRad = i * RAD;

  const cosLon = Math.cos(lonRad);
  const sinLon = Math.sin(lonRad);
  const cosN = Math.cos(NRad);
  const sinN = Math.sin(NRad);
  const cosI = Math.cos(iRad);

  const x = r * (cosN * cosLon - sinN * sinLon * cosI);
  const y = r * (sinN * cosLon + cosN * sinLon * cosI);
  const z = r * sinLon * Math.sin(iRad);

  const lon = norm360(Math.atan2(y, x) * DEG);

  return { x, y, z, r, lon };
}

// ============================================================
// Sun (geocentric ecliptic longitude of the Sun)
// ============================================================

function calculateSun(d: number): number {
  // The "Sun" elements describe Earth's orbit.
  // Earth's heliocentric longitude = v + w.
  // Sun's geocentric longitude = Earth's heliocentric longitude + 180°.
  const el = elements.Sun;
  const M = el.M(d);
  const e = el.e(d);
  const w = el.w(d);
  const E = solveKepler(M, e);
  const { v } = trueAnomalyAndRadius(E, e);

  // Sun's geocentric ecliptic longitude
  return norm360(v + w + 180.0);
}

// ============================================================
// Moon (geocentric, with basic perturbation corrections)
// ============================================================

function calculateMoon(d: number): number {
  const el = elements.Moon;
  const M = el.M(d);
  const e = el.e(d);
  const w = el.w(d);
  const N = el.N(d);

  const E = solveKepler(M, e);
  const { v } = trueAnomalyAndRadius(E, e);

  // Moon's mean longitude (ecliptic)
  let lon = norm360(v + w + N);

  // Sun's mean longitude for perturbation terms
  const sunEl = elements.Sun;
  const Ms = sunEl.M(d);              // Sun's mean anomaly
  const Ls = norm360(Ms + sunEl.w(d) + 180.0); // Sun's mean longitude (geocentric)
  const Lm = norm360(M + w + N);      // Moon's mean longitude

  const D = norm360(Lm - Ls);         // Mean elongation of the Moon
  const F = norm360(Lm - N);          // Moon's argument of latitude

  // Major perturbation corrections (degrees)
  // Evection
  lon += -1.274 * Math.sin((M - 2 * D) * RAD);
  // Variation
  lon += +0.658 * Math.sin(2 * D * RAD);
  // Annual equation (due to Earth's orbital eccentricity)
  lon += -0.186 * Math.sin(Ms * RAD);
  // Reduction to the ecliptic
  lon += -0.059 * Math.sin((2 * M - 2 * D) * RAD);
  // Parallactic inequality
  lon += -0.057 * Math.sin((M - 2 * D + Ms) * RAD);
  // Additional terms
  lon += +0.053 * Math.sin((M + 2 * D) * RAD);
  lon += +0.046 * Math.sin((2 * D - Ms) * RAD);
  lon += +0.041 * Math.sin((M - Ms) * RAD);
  lon += -0.035 * Math.sin(D * RAD);
  lon += -0.031 * Math.sin((M + Ms) * RAD);
  lon += -0.015 * Math.sin((2 * F - 2 * D) * RAD);

  return norm360(lon);
}

// ============================================================
// Planets (heliocentric → geocentric conversion)
// ============================================================

function calculatePlanet(planetName: string, d: number): number {
  const el = elements[planetName];
  if (!el) return 0;

  // 1) Planet's heliocentric ecliptic XYZ
  const planet = heliocentricXYZ(el, d);

  // 2) Earth's heliocentric ecliptic XYZ
  const earth = heliocentricXYZ(elements.Sun, d);

  // 3) Geocentric = Planet_helio - Earth_helio
  const xg = planet.x - earth.x;
  const yg = planet.y - earth.y;
  // zg is used for latitude, not needed for ecliptic longitude

  // 4) Geocentric ecliptic longitude
  return norm360(Math.atan2(yg, xg) * DEG);
}

// ============================================================
// Ascendant (Rising Sign)
// ============================================================

/**
 * Calculate the Ascendant — the ecliptic degree rising on the
 * eastern horizon at the given date/time and geographic location.
 *
 * Formula: tan(ASC) = -cos(RAMC) / (sin(RAMC)·cos(ε) + tan(φ)·sin(ε))
 * where RAMC = Local Sidereal Time (as angle), ε = obliquity, φ = latitude.
 *
 * The atan2 formulation is used for correct quadrant determination.
 */
export function calculateAscendant(date: Date, lat: number, lng: number): number {
  const d = daysSinceJ2000(date);

  // Greenwich Mean Sidereal Time (degrees)
  const GMST = norm360(280.46061837 + 360.98564736629 * d);

  // Local Sidereal Time = GMST + geographic longitude (east positive)
  const LST = norm360(GMST + lng);
  const RAMC = LST * RAD; // Right Ascension of Medium Coeli, in radians

  const eps = OBLIQUITY * RAD;
  const phi = lat * RAD;

  // Ascendant formula (atan2 for correct quadrant)
  const y = -Math.cos(RAMC);
  const x = Math.sin(RAMC) * Math.cos(eps) + Math.tan(phi) * Math.sin(eps);

  let asc = Math.atan2(y, x) * DEG;
  return norm360(asc);
}

// ============================================================
// Zodiac mapping
// ============================================================

export const ZODIAC_SIGNS = [
  'Aries', 'Taurus', 'Gemini', 'Cancer', 'Leo', 'Virgo',
  'Libra', 'Scorpio', 'Sagittarius', 'Capricorn', 'Aquarius', 'Pisces',
] as const;

export const ZODIAC_SYMBOLS: Record<string, string> = {
  Aries: '♈', Taurus: '♉', Gemini: '♊', Cancer: '♋',
  Leo: '♌', Virgo: '♍', Libra: '♎', Scorpio: '♏',
  Sagittarius: '♐', Capricorn: '♑', Aquarius: '♒', Pisces: '♓',
};

export function getZodiacSign(longitude: number): { sign: string; degree: number } {
  const normalized = norm360(longitude);
  const index = Math.floor(normalized / 30) % 12; // safe boundary
  const degree = normalized % 30;
  return {
    sign: ZODIAC_SIGNS[index],
    degree,
  };
}

// ============================================================
// Public API: generate a full natal chart
// ============================================================

function makePlanetPosition(longitude: number): PlanetPosition {
  const { sign, degree } = getZodiacSign(longitude);
  return { longitude, zodiac: sign, degree };
}

/**
 * Generate a natal chart for the given birth date/time and location.
 *
 * @param date  Birth date/time as a JS Date (should be in UTC or local with correct offset)
 * @param lat   Geographic latitude (north positive)
 * @param lng   Geographic longitude (east positive)
 * @returns     A NatalChart object with positions for all celestial bodies
 */
export function generateChart(date: Date, lat: number, lng: number): NatalChart {
  const d = daysSinceJ2000(date);

  return {
    Sun: makePlanetPosition(calculateSun(d)),
    Moon: makePlanetPosition(calculateMoon(d)),
    Mercury: makePlanetPosition(calculatePlanet('Mercury', d)),
    Venus: makePlanetPosition(calculatePlanet('Venus', d)),
    Mars: makePlanetPosition(calculatePlanet('Mars', d)),
    Jupiter: makePlanetPosition(calculatePlanet('Jupiter', d)),
    Saturn: makePlanetPosition(calculatePlanet('Saturn', d)),
    Uranus: makePlanetPosition(calculatePlanet('Uranus', d)),
    Neptune: makePlanetPosition(calculatePlanet('Neptune', d)),
    Ascendant: makePlanetPosition(calculateAscendant(date, lat, lng)),
  };
}
