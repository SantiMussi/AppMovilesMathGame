import AsyncStorage from '@react-native-async-storage/async-storage';

const STORAGE_KEY = '@math_game_scores';

/**
 * Obtiene el array de puntuaciones guardado en AsyncStorage.
 * Si no hay puntuaciones previas, retorna un array vacío.
 * @returns {Promise<Array>} Promesa que resuelve a un array de objetos de puntuación.
 */
export async function getScores() {
  try {
    const jsonValue = await AsyncStorage.getItem(STORAGE_KEY);
    return jsonValue != null ? JSON.parse(jsonValue) : [];
  } catch (e) {
    console.error('Error al obtener puntuaciones de AsyncStorage:', e);
    return [];
  }
}

/**
 * Guarda un objeto de puntuación en el array de puntuaciones existente en AsyncStorage.
 * @param {Object} score Objeto de puntuación a guardar.
 * @returns {Promise<Array>} Promesa que resuelve al array actualizado de puntuaciones.
 */
export async function saveScore(score) {
  try {
    const existingScores = await getScores();
    const updatedScores = [...existingScores, score];
    await AsyncStorage.setItem(STORAGE_KEY, JSON.stringify(updatedScores));
    return updatedScores;
  } catch (e) {
    console.error('Error al guardar puntuación en AsyncStorage:', e);
    throw e;
  }
}
