export function generateUUID() {
  // UUID v4 généré avec Math.random()
  // Suffisant pour un session_token Mapbox (pas un usage cryptographique sensible)
  return "xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx".replace(/[xy]/g, (c) => {
    const r = (Math.random() * 16) | 0;
    const v = c === "x" ? r : (r & 0x3) | 0x8;
    return v.toString(16);
  });
}
