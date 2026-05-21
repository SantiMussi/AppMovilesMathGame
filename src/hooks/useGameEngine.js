import { useState, useEffect, useCallback, useRef } from 'react';
import { generateOperation } from '../utils/mathEngine';
import { calculateScore } from '../utils/scoreEngine';

export const useGameEngine = ({ difficulty, mode, totalIterations, maxTimePerQuestion }) => {
  const [score, setScore] = useState(0);
  const [currentIteration, setCurrentIteration] = useState(1);
  const [operation, setOperation] = useState(null);
  const [timeLeft, setTimeLeft] = useState(maxTimePerQuestion);
  const [timeLimit, setTimeLimit] = useState(maxTimePerQuestion);
  const [isGameOver, setIsGameOver] = useState(false);
  const [stats, setStats] = useState({ correct: 0, incorrect: 0, totalReactionTime: 0 });

  // Time-attack: 60 seconds global timer
  const GLOBAL_TIME = 60000;
  const [globalTimeLeft, setGlobalTimeLeft] = useState(GLOBAL_TIME);
  const globalTimerRef = useRef(null);

  const currentIterationRef = useRef(currentIteration);
  const timerRef = useRef(null);
  const isGameOverRef = useRef(false);

  useEffect(() => {
    currentIterationRef.current = currentIteration;
  }, [currentIteration]);

  useEffect(() => {
    isGameOverRef.current = isGameOver;
  }, [isGameOver]);

  // Global timer for time-attack mode
  const globalStarted = useRef(false);

  useEffect(() => {
    if (mode === 'time-attack' && operation && !isGameOver && !globalStarted.current) {
      globalStarted.current = true;
      globalTimerRef.current = setInterval(() => {
        setGlobalTimeLeft((prev) => {
          const next = prev - 1000;
          if (next <= 0) {
            clearInterval(globalTimerRef.current);
            clearInterval(timerRef.current);
            setIsGameOver(true);
            isGameOverRef.current = true;
            return 0;
          }
          return next;
        });
      }, 1000);

      return () => clearInterval(globalTimerRef.current);
    }
  }, [mode, operation, isGameOver]);

  const generateNext = useCallback((wasCorrect = false) => {
    if (isGameOverRef.current) return;

    const nextIter = currentIterationRef.current;

    // Classic, true-false, multiple-choice: end after totalIterations
    if (mode !== 'time-attack' && nextIter > totalIterations) {
      setIsGameOver(true);
      isGameOverRef.current = true;
      return;
    }
    
    // Time-attack: reduce per-question time on correct answers
    let newTimeLimit = timeLimit;
    if (mode === 'time-attack' && wasCorrect) {
      newTimeLimit = Math.max(2000, timeLimit * 0.92);
      setTimeLimit(newTimeLimit);
    }
    
    const newOperation = generateOperation(difficulty);
    setOperation(newOperation);
    setTimeLeft(mode === 'time-attack' ? newTimeLimit : maxTimePerQuestion);
  }, [difficulty, mode, totalIterations, timeLimit, maxTimePerQuestion]);

  // Per-question timer (all modes)
  useEffect(() => {
    if (operation && !isGameOver) {
      timerRef.current = setInterval(() => {
        setTimeLeft((prevTime) => {
          const nextTime = prevTime - 100;
          if (nextTime <= 0) {
            clearInterval(timerRef.current);
            
            const points = calculateScore(false, maxTimePerQuestion, maxTimePerQuestion, true);
            
            setScore((prevScore) => prevScore + points);
            setStats((prevStats) => ({
              ...prevStats,
              incorrect: prevStats.incorrect + 1,
              totalReactionTime: prevStats.totalReactionTime + maxTimePerQuestion
            }));
            
            setCurrentIteration((prev) => prev + 1);
            currentIterationRef.current += 1;
            
            generateNext(false);
            return 0;
          }
          return nextTime;
        });
      }, 100);
      
      return () => clearInterval(timerRef.current);
    }
  }, [operation, isGameOver, difficulty, mode, maxTimePerQuestion, generateNext]);

  const handleAnswer = useCallback((userAnswer) => {
    if (isGameOverRef.current || !operation) return;

    clearInterval(timerRef.current);
    const timeTaken = maxTimePerQuestion - timeLeft;
    
    let isCorrect = false;
    if (mode === 'true-false') {
      isCorrect = userAnswer === operation.isTrue;
    } else {
      isCorrect = userAnswer === operation.correctAnswer;
    }

    const points = calculateScore(isCorrect, timeTaken, maxTimePerQuestion, false);

    setScore((prevScore) => prevScore + points);
    setStats((prevStats) => ({
      ...prevStats,
      correct: isCorrect ? prevStats.correct + 1 : prevStats.correct,
      incorrect: !isCorrect ? prevStats.incorrect + 1 : prevStats.incorrect,
      totalReactionTime: prevStats.totalReactionTime + timeTaken
    }));
    
    setCurrentIteration((prev) => prev + 1);
    currentIterationRef.current += 1;
    
    generateNext(isCorrect);
  }, [isGameOver, operation, timeLeft, maxTimePerQuestion, mode, difficulty, generateNext]);

  return {
    score,
    currentIteration,
    operation,
    timeLeft,
    globalTimeLeft,
    isGameOver,
    stats,
    handleAnswer,
    startGame: generateNext,
    isTimeAttack: mode === 'time-attack',
  };
};
