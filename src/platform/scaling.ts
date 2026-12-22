import { DISPLAY } from '../config/display';

/**
 * Räknar ut hur många CSS-pixlar en spelpixel ska ta.
 * Heltalsskalan räknas i skärmens verkliga pixlar, så att varje spelpixel blir lika stor.
 */
export function computeZoom(
  availableWidth: number,
  availableHeight: number,
  devicePixelRatio: number,
): number {
  const ratio = devicePixelRatio > 0 ? devicePixelRatio : 1;
  const fit = Math.min(
    (availableWidth * ratio) / DISPLAY.width,
    (availableHeight * ratio) / DISPLAY.height,
  );
  if (!(fit > 0)) return 1;
  const whole = Math.floor(fit);
  const wholeFits = whole >= 1;
  const dense = ratio >= DISPLAY.denseScreenRatio;
  const useWhole = wholeFits && (!dense || whole / fit >= DISPLAY.integerFillOnDense);
  return (useWhole ? whole : fit) / ratio;
}

/** Håller spelytan rätt skalad när fönstret ändras. */
export function keepScaled(parent: HTMLElement, setZoom: (zoom: number) => void): void {
  const update = (): void => {
    const style = getComputedStyle(parent);
    const width =
      parent.clientWidth - parseFloat(style.paddingLeft) - parseFloat(style.paddingRight);
    const height =
      parent.clientHeight - parseFloat(style.paddingTop) - parseFloat(style.paddingBottom);
    setZoom(computeZoom(width, height, window.devicePixelRatio));
  };
  new ResizeObserver(update).observe(parent);
  window.addEventListener('orientationchange', update);
  update();
}
