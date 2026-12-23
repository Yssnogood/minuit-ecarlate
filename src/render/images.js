// Conversion des images RGBA (produites par sprites/) en canvas dessinables.

import { flipHorizontal } from '../sprites/lib/pixelart.js';

export function createCanvas(width, height) {
  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;
  return canvas;
}

/** Contexte 2D sans lissage, pour garder les pixels nets. */
export function context2d(canvas, options) {
  const ctx = canvas.getContext('2d', options);
  ctx.imageSmoothingEnabled = false;
  return ctx;
}

const canvasCache = new WeakMap();
const flippedCache = new WeakMap();

/** Canvas d'une image RGBA, mis en cache. */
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

/** Canvas de l'image retournée horizontalement, mis en cache. */
export function toFlippedCanvas(image) {
  let canvas = flippedCache.get(image);
  if (!canvas) {
    canvas = toCanvas(flipHorizontal(image));
    flippedCache.set(image, canvas);
  }
  return canvas;
}
