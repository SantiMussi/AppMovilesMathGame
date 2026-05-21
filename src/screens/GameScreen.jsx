import React, { useEffect, useState, useRef } from 'react';
import { View, Text, TextInput, StyleSheet, Animated } from 'react-native';
import { useGameEngine } from '../hooks/useGameEngine';
import ScreenWrapper from '../components/ScreenWrapper';
import AnimatedButton from '../components/AnimatedButton';
import StatBadge from '../components/StatBadge';

export default function GameScreen({ route, navigation }) {
  const { difficulty, mode, totalIterations, maxTimePerQuestion } = route.params;

  const {
    score,
    currentIteration,
    operation,
    timeLeft,
    globalTimeLeft,
    isGameOver,
    stats,
    handleAnswer,
    startGame,
    isTimeAttack,
  } = useGameEngine({ difficulty, mode, totalIterations, maxTimePerQuestion });

  const [classicAnswer, setClassicAnswer] = useState('');
  const [borderColor, setBorderColor] = useState('#2a2a2a');
  
  const popAnim = useRef(new Animated.Value(1)).current;
  const shakeAnim = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    if (operation) {
      popAnim.setValue(0.85);
      Animated.spring(popAnim, {
        toValue: 1,
        friction: 7,
        tension: 100,
        useNativeDriver: true,
      }).start();
    }
  }, [operation, popAnim]);

  const triggerFeedback = (isCorrect) => {
    setBorderColor(isCorrect ? '#16a34a' : '#dc2626');
    
    if (!isCorrect) {
      shakeAnim.setValue(0);
      Animated.sequence([
        Animated.timing(shakeAnim, { toValue: 8, duration: 40, useNativeDriver: true }),
        Animated.timing(shakeAnim, { toValue: -8, duration: 40, useNativeDriver: true }),
        Animated.timing(shakeAnim, { toValue: 6, duration: 40, useNativeDriver: true }),
        Animated.timing(shakeAnim, { toValue: 0, duration: 40, useNativeDriver: true })
      ]).start();
    }

    setTimeout(() => setBorderColor('#2a2a2a'), 500);
  };

  const handleAnswerWrapper = (answer) => {
    let isCorrect = false;
    if (mode === 'true-false') {
      isCorrect = answer === operation.isTrue;
    } else {
      isCorrect = answer === operation.correctAnswer;
    }
    triggerFeedback(isCorrect);
    handleAnswer(answer);
  };

  const hasStarted = useRef(false);

  useEffect(() => {
    if (!hasStarted.current) {
      hasStarted.current = true;
      startGame();
    }
  }, [startGame]);

  useEffect(() => {
    if (isGameOver) {
      navigation.navigate('Results', { score, stats });
    }
  }, [isGameOver, navigation, score, stats]);

  const submitClassicAnswer = () => {
    if (classicAnswer.trim() === '') return;
    handleAnswerWrapper(parseFloat(classicAnswer));
    setClassicAnswer('');
  };

  if (!operation) {
    return (
      <ScreenWrapper scrollable={false}>
        <View style={styles.centerContent}>
          <Text style={styles.loadingText}>Preparando...</Text>
        </View>
      </ScreenWrapper>
    );
  }

  const timerProgress = timeLeft / maxTimePerQuestion;
  const timerColor = timerProgress > 0.5 ? '#FAFAFA' : timerProgress > 0.2 ? '#FF6B35' : '#dc2626';

  return (
    <ScreenWrapper scrollable={true}>
      <View style={styles.content}>
        <View style={styles.header}>
          <StatBadge label="Ronda" value={isTimeAttack ? currentIteration - 1 : `${currentIteration}/${totalIterations}`} />
          <StatBadge label="Puntos" value={score} />
          {isTimeAttack ? (
            <StatBadge label="Quedan" value={`${(globalTimeLeft/1000).toFixed(0)}s`} />
          ) : (
            <StatBadge label="Tiempo" value={`${(timeLeft/1000).toFixed(1)}s`} />
          )}
        </View>

        <View style={styles.timerBarContainer}>
          <View style={[styles.timerBar, { 
            width: `${(isTimeAttack ? globalTimeLeft / 60000 : timerProgress) * 100}%`, 
            backgroundColor: isTimeAttack ? (globalTimeLeft > 20000 ? '#FAFAFA' : globalTimeLeft > 10000 ? '#FF6B35' : '#dc2626') : timerColor 
          }]} />
        </View>

        <View style={styles.gameArea}>
          <Animated.View style={[styles.card, { 
            borderColor: borderColor,
            transform: [
              { scale: popAnim },
              { translateX: shakeAnim }
            ] 
          }]}>
            {mode === 'true-false' ? (
              <>
                <Text style={styles.question}>{operation.question}</Text>
                <Text style={styles.proposedAnswer}>= {operation.displayedAnswer}</Text>
              </>
            ) : (
              <Text style={styles.question}>{operation.question}</Text>
            )}
          </Animated.View>

          {(mode === 'classic' || mode === 'time-attack') && (
            <View style={styles.inputContainer}>
              <TextInput
                style={styles.input}
                keyboardType="numeric"
                value={classicAnswer}
                onChangeText={setClassicAnswer}
                onSubmitEditing={submitClassicAnswer}
                placeholder="Tu respuesta"
                placeholderTextColor="#555"
                autoFocus
              />
              <AnimatedButton 
                title="Enviar" 
                onPress={submitClassicAnswer} 
                variant="primary"
              />
            </View>
          )}

          {mode === 'true-false' && (
            <View style={styles.row}>
              <AnimatedButton 
                title="✓  Verdadero" 
                variant="success" 
                style={styles.choiceBtn} 
                onPress={() => handleAnswerWrapper(true)} 
              />
              <AnimatedButton 
                title="✗  Falso" 
                variant="danger" 
                style={styles.choiceBtn} 
                onPress={() => handleAnswerWrapper(false)} 
              />
            </View>
          )}

          {mode === 'multiple-choice' && operation.options && (
            <View style={styles.grid}>
              {operation.options.map((opt, index) => (
                <AnimatedButton 
                  key={index} 
                  title={opt.toString()} 
                  variant="secondary" 
                  style={styles.gridBtn} 
                  textStyle={styles.gridBtnText}
                  onPress={() => handleAnswerWrapper(opt)} 
                />
              ))}
            </View>
          )}
        </View>
      </View>
    </ScreenWrapper>
  );
}

const styles = StyleSheet.create({
  content: {
    flex: 1,
    padding: 24,
    paddingTop: 8,
  },
  centerContent: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  loadingText: {
    color: '#666',
    fontSize: 18,
    fontWeight: '500',
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 16,
    marginTop: 8,
  },
  timerBarContainer: {
    height: 4,
    backgroundColor: '#1a1a1a',
    borderRadius: 2,
    overflow: 'hidden',
    marginBottom: 32,
  },
  timerBar: {
    height: '100%',
    borderRadius: 2,
  },
  gameArea: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  card: {
    backgroundColor: '#1a1a1a',
    borderRadius: 16,
    padding: 40,
    width: '100%',
    alignItems: 'center',
    marginBottom: 32,
    borderWidth: 1.5,
    borderColor: '#2a2a2a',
  },
  question: {
    fontSize: 48,
    fontWeight: '700',
    color: '#FAFAFA',
    letterSpacing: 1,
    textAlign: 'center',
  },
  proposedAnswer: {
    fontSize: 36,
    fontWeight: '600',
    color: '#FF6B35',
    marginTop: 8,
    textAlign: 'center',
  },
  inputContainer: {
    width: '100%',
    alignItems: 'center',
  },
  input: {
    width: '100%',
    backgroundColor: '#1a1a1a',
    borderWidth: 1.5,
    borderColor: '#2a2a2a',
    color: '#FAFAFA',
    padding: 18,
    borderRadius: 12,
    fontSize: 28,
    fontWeight: '600',
    textAlign: 'center',
    marginBottom: 12,
  },
  row: {
    flexDirection: 'row',
    width: '100%',
    justifyContent: 'space-between',
    gap: 12,
  },
  choiceBtn: {
    flex: 1,
  },
  grid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    width: '100%',
    gap: 10,
  },
  gridBtn: {
    width: '48%',
    flexGrow: 1,
  },
  gridBtnText: {
    fontSize: 22,
    fontWeight: '700',
  }
});
