/**
 * Genera un número aleatorio entero entre min y max (ambos incluidos).
 */
const getRandomInt = (min, max) => {
  return Math.floor(Math.random() * (max - min + 1)) + min;
};

/**
 * Obtiene los rangos de números según la dificultad y el operador.
 */
const getRanges = (difficulty, operator) => {
  switch (difficulty) {
    case 'easy':
      if (operator === '*') return { min: 1, max: 10 };
      return { min: 1, max: 20 };
    case 'medium':
      if (operator === '*') return { min: 2, max: 12 };
      return { min: 10, max: 100 };
    case 'hard':
      if (operator === '*') return { min: 5, max: 25 };
      return { min: 50, max: 500 };
    default:
      if (operator === '*') return { min: 1, max: 10 };
      return { min: 1, max: 20 };
  }
};

/**
 * Genera un conjunto de opciones únicas, incluyendo la respuesta correcta y
 * tres opciones incorrectas cercanas.
 */
const generateOptions = (correctAnswer) => {
  const offsets = [-3, -2, -1, 1, 2, 3, -4, 4, -5, 5, -10, 10];
  const shuffledOffsets = [...offsets].sort(() => Math.random() - 0.5);
  
  const options = new Set([correctAnswer]);
  
  for (const offset of shuffledOffsets) {
    if (options.size === 4) break;
    const option = correctAnswer + offset;
    // Preferimos opciones positivas
    if (option >= 0) {
      options.add(option);
    }
  }

  // Fallback en caso raro de que no se logren 4 opciones con los offsets positivos
  let fallback = 0;
  while (options.size < 4) {
    if (!options.has(fallback)) {
      options.add(fallback);
    }
    fallback++;
  }

  const optionsArray = Array.from(options);
  // Mezclar opciones
  return optionsArray.sort(() => Math.random() - 0.5);
};

/**
 * Genera una operación matemática basada en la dificultad.
 * @param {string} difficulty - 'easy', 'medium', o 'hard'.
 * @returns {Object} Datos de la operación generada.
 */
export const generateOperation = (difficulty) => {
  const operators = ['+', '-', '*'];
  const operator = operators[Math.floor(Math.random() * operators.length)];
  
  const { min, max } = getRanges(difficulty, operator);
  
  let num1 = getRandomInt(min, max);
  let num2 = getRandomInt(min, max);
  
  // Evitar resultados negativos en restas
  if (operator === '-' && num1 < num2) {
    const temp = num1;
    num1 = num2;
    num2 = temp;
  }
  
  let correctAnswer = 0;
  switch (operator) {
    case '+':
      correctAnswer = num1 + num2;
      break;
    case '-':
      correctAnswer = num1 - num2;
      break;
    case '*':
      correctAnswer = num1 * num2;
      break;
  }
  
  const question = `${num1} ${operator} ${num2}`;
  const options = generateOptions(correctAnswer);
  
  const isTrue = Math.random() < 0.5;
  let displayedAnswer = correctAnswer;
  
  if (!isTrue) {
    const incorrectOptions = options.filter(opt => opt !== correctAnswer);
    displayedAnswer = incorrectOptions[Math.floor(Math.random() * incorrectOptions.length)];
  }
  
  return {
    question,
    correctAnswer,
    options,
    isTrue,
    displayedAnswer
  };
};
