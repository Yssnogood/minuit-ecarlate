// Integer zoom and visible area. Pure function, testable without a browser.

/**
 * Picks an integer zoom so the screen's short side shows about
 * `targetShortSide` game pixels. No letterboxing: the visible area adapts to
 * the shape of the screen.
 *
 * @param {number} deviceWidth  screen width in physical pixels
 * @param {number} deviceHeight screen height in physical pixels
 * @param {{targetShortSide: number, minShortSide: number, maxZoom: number}} view
 * @returns {{zoom: number, width: number, height: number}} zoom and size of the game buffer
 */
export function computeViewport(deviceWidth, deviceHeight, view) {
  const shortSide = Math.max(1, Math.min(deviceWidth, deviceHeight));
  let zoom = Math.round(shortSide / view.targetShortSide);
  zoom = Math.min(Math.max(zoom, 1), view.maxZoom);
  // If rounding shows too little of the game, zoom out one step.
  while (zoom > 1 && shortSide / zoom < view.minShortSide) zoom--;

  return {
    zoom,
    width: Math.ceil(deviceWidth / zoom),
    height: Math.ceil(deviceHeight / zoom),
  };
}
