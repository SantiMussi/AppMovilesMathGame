/**
 * Calcula la puntuación obtenida en una ronda de juego.
 * @param {boolean} isCorrect - Si la respuesta elegida es correcta.
 * @param {number} timeTaken - Tiempo transcurrido en milisegundos o segundos (debe coincidir la unidad con maxTime).
 * @param {number} maxTime - Tiempo máximo disponible para responder.
 * @param {boolean} isTimeout - Si se agotó el tiempo para responder.
 * @returns {number} Puntuación entera obtenida.
 */
export const calculateScore = (isCorrect, timeTaken, maxTime, isTimeout) => {
  if (isTimeout) {
    return -50;
  }
  
  if (!isCorrect) {
    return -30;
  }
  
  // Respuestas correctas
  const timeRatio = timeTaken / maxTime;
  if (timeRatio < 0.75) {
    return 100;
  } else {
    return 70;
  }
};
