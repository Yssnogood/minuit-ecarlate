// Calcul du zoom entier et de la zone visible. Fonction pure, testable sans navigateur.

/**
 * Choisit un zoom entier pour que le petit côté de l'écran montre environ
 * `targetShortSide` pixels de jeu. Pas de bandes noires : la zone visible
 * s'adapte à la forme de l'écran.
 *
 * @param {number} deviceWidth  largeur de l'écran en pixels physiques
 * @param {number} deviceHeight hauteur de l'écran en pixels physiques
 * @param {{targetShortSide: number, minShortSide: number, maxZoom: number}} view
 * @returns {{zoom: number, width: number, height: number}} zoom et taille du tampon de jeu
 */
export function computeViewport(deviceWidth, deviceHeight, view) {
  const shortSide = Math.max(1, Math.min(deviceWidth, deviceHeight));
  let zoom = Math.round(shortSide / view.targetShortSide);
  zoom = Math.min(Math.max(zoom, 1), view.maxZoom);
  // Si l'arrondi montre trop peu de jeu, on dézoome d'un cran.
  while (zoom > 1 && shortSide / zoom < view.minShortSide) zoom--;

  return {
    zoom,
    width: Math.ceil(deviceWidth / zoom),
    height: Math.ceil(deviceHeight / zoom),
  };
}
