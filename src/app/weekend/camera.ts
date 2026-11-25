export type Cam = { cx: number; cy: number; w: number; ys: number; xs: number };

export const OVERVIEW_SHEET = 250;
export const STOP_SHEET = 300;
export const DESKTOP_PANEL = 400;
export const DESKTOP_MIN = 900;
/** Map units that must stay in view on desktop: the three stops with their labels and medallions. */
const DESKTOP_SPAN = { w: 860, h: 700 };

export function headerHeight(W: number) {
  return W >= 1024 ? 128 : 104;
}

export function anchor(W: number, H: number, index: number | null, header = headerHeight(W), panel = DESKTOP_PANEL) {
  const desktop = W >= DESKTOP_MIN;
  if (desktop) {
    const free = H - header;
    return { desktop, xs: panel + (W - panel) / 2, ys: header + free * (index == null ? 0.5 : 0.6) };
  }
  if (index == null) return { desktop, xs: W / 2, ys: header + (H - header - OVERVIEW_SHEET) / 2 };
  // 470px on an 844px screen: low in the space above the sheet, so the medallion has room above the pin.
  return { desktop, xs: W / 2, ys: header + (H - header - STOP_SHEET) * 0.846 };
}

/** Visible width (map units) for the desktop overview, so the whole journey fits beside the panel. */
export function desktopOverviewWidth(W: number, H: number, header = headerHeight(W), panel = DESKTOP_PANEL) {
  return Math.max((DESKTOP_SPAN.w * W) / (W - panel), (DESKTOP_SPAN.h * W) / (H - header));
}

export function frame(cam: Cam, W: number, H: number) {
  const h = (cam.w * H) / W;
  const x0 = cam.cx - (cam.xs / W) * cam.w;
  const y0 = cam.cy - (cam.ys / H) * h;
  return { x0, y0, w: cam.w, h, k: cam.w / W };
}

export function ease(t: number) {
  return t < 0.5 ? 4 * t * t * t : 1 - (-2 * t + 2) ** 3 / 2;
}

export function flyFrame(from: Cam, to: Cam, t: number) {
  const e = ease(t);
  const dist = Math.hypot(to.cx - from.cx, to.cy - from.cy);
  const bump = Math.min(0.9, dist / Math.max(from.w, to.w));
  const w = Math.exp(Math.log(from.w) + (Math.log(to.w) - Math.log(from.w)) * e) * (1 + bump * Math.sin(Math.PI * t));
  return {
    cx: from.cx + (to.cx - from.cx) * e,
    cy: from.cy + (to.cy - from.cy) * e,
    ys: from.ys + (to.ys - from.ys) * e,
    xs: from.xs + (to.xs - from.xs) * e,
    w,
  };
}
