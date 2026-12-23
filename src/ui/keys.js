// Keyboard for menu screens. Listens on the document during the capture
// phase, so an open menu sees keys before the game does and can keep them
// (Escape closing the options must not also resume the run).

/**
 * @param {() => boolean} isActive   the screen wants keys right now
 * @param {(code: string, event: KeyboardEvent) => boolean} handler
 *        returns true when it used the key
 */
export function onMenuKeys(isActive, handler) {
  document.addEventListener(
    'keydown',
    (event) => {
      if (event.repeat || !isActive()) return;
      if (handler(event.code, event)) {
        event.preventDefault();
        // Stop here: the key that opens a screen must not also act on it.
        event.stopImmediatePropagation();
      }
    },
    true,
  );
}

/** Draws an image enlarged by an integer factor into a new canvas. */
export function pixelCanvas(image, scale) {
  const canvas = document.createElement('canvas');
  canvas.width = image.width * scale;
  canvas.height = image.height * scale;
  const ctx = canvas.getContext('2d');
  ctx.imageSmoothingEnabled = false;
  ctx.drawImage(image, 0, 0, canvas.width, canvas.height);
  return canvas;
}
