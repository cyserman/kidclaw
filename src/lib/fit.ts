/** Size a play area to fill the screen below its top edge, so the whole board is visible without scrolling. */
export function fitToScreen(el: HTMLElement, min = 360, bottomGap = 20): number {
  const top = el.getBoundingClientRect().top;
  const h = Math.max(min, Math.floor(window.innerHeight - top - bottomGap));
  el.style.height = `${h}px`;
  return h;
}
