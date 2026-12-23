// Turns RGBA images (produced by sprites/) into drawable canvases.

import { flipHorizontal } from '../sprites/lib/pixelart.js';

export function createCanvas(width, height) {
  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;
  return canvas;
}

/** 2D context without smoothing, to keep pixels crisp. */
export function context2d(canvas, options) {
  const ctx = canvas.getContext('2d', options);
  ctx.imageSmoothingEnabled = false;
  return ctx;
}

const canvasCache = new WeakMap();
const flippedCache = new WeakMap();

/** Canvas of an RGBA image, cached. */
export function toCanvas(image) {
  let canvas = canvasCache.get(image);
  if (!canvas) {
    canvas = createCanvas(image.width, image.height);
    const ctx = context2d(canvas);
    ctx.putImageData(new ImageData(image.data, image.width, image.height), 0, 0);
    canvasCache.set(image, canvas);
  }
  return canvas;
}

/** Canvas of the horizontally mirrored image, cached. */
export function toFlippedCanvas(image) {
  let canvas = flippedCache.get(image);
  if (!canvas) {
    canvas = toCanvas(flipHorizontal(image));
    flippedCache.set(image, canvas);
  }
  return canvas;
}
