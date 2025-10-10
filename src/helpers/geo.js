// src/helpers/geo.js
export function toRad(v) { return (v * Math.PI) / 180; }
export function distanceMeters(a, b) {
  const [lng1, lat1] = a; const [lng2, lat2] = b;
  const R = 6371000;
  const φ1 = toRad(lat1), φ2 = toRad(lat2);
  const Δφ = toRad(lat2 - lat1), Δλ = toRad(lng2 - lng1);
  const aa = Math.sin(Δφ/2)**2 + Math.cos(φ1)*Math.cos(φ2)*Math.sin(Δλ/2)**2;
  const c = 2 * Math.atan2(Math.sqrt(aa), Math.sqrt(1-aa));
  return R * c;
}
export function lerp(a, b, t) { return a + (b - a) * t; }
export function interpolate(a, b, t) { return [ lerp(a[0], b[0], t), lerp(a[1], b[1], t) ]; }
