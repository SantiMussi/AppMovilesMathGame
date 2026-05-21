import React, { useEffect, useState, useRef } from 'react';
import { View, Text, StyleSheet, Animated } from 'react-native';
import { saveScore } from '../utils/storage';
import ScreenWrapper from '../components/ScreenWrapper';
import AnimatedButton from '../components/AnimatedButton';

export default function ResultsScreen({ route, navigation }) {
  const { score, stats } = route.params;

  const [displayScore, setDisplayScore] = useState(0);
  const counterAnim = useRef(new Animated.Value(0)).current;
  const fadeAnim = useRef(new Animated.Value(0)).current;
  const slideAnim = useRef(new Animated.Value(20)).current;

  useEffect(() => {
    const save = async () => {
      try {
        await saveScore({ score, stats, date: new Date().toISOString() });
      } catch (e) {
        console.error('Error saving score', e);
      }
    };
    save();

    counterAnim.addListener((v) => {
      setDisplayScore(Math.floor(v.value));
    });
    
    Animated.timing(counterAnim, {
      toValue: score,
      duration: 1200,
      useNativeDriver: false,
    }).start();

    Animated.parallel([
      Animated.timing(fadeAnim, { toValue: 1, duration: 500, delay: 400, useNativeDriver: true }),
      Animated.spring(slideAnim, { toValue: 0, tension: 50, friction: 9, delay: 400, useNativeDriver: true })
    ]).start();

    return () => counterAnim.removeAllListeners();
  }, [score, stats]);

  const totalQuestions = stats.correct + stats.incorrect;
  const accuracy = totalQuestions > 0 ? Math.round((stats.correct / totalQuestions) * 100) : 0;

  const getPerformanceLabel = () => {
    if (accuracy >= 90) return { text: 'Excelente', color: '#16a34a' };
    if (accuracy >= 70) return { text: 'Bien hecho', color: '#FF6B35' };
    if (accuracy >= 50) return { text: 'Puede mejorar', color: '#eab308' };
    return { text: 'Seguí practicando', color: '#dc2626' };
  };

  const perf = getPerformanceLabel();

  return (
    <ScreenWrapper scrollable={true}>
      <View style={styles.content}>
        
        <View style={styles.scoreSection}>
          <Text style={[styles.perfLabel, { color: perf.color }]}>{perf.text}</Text>
          <Text style={styles.scoreText}>{displayScore}</Text>
          <Text style={styles.scoreUnit}>puntos</Text>
        </View>

        <Animated.View style={[styles.card, { opacity: fadeAnim, transform: [{ translateY: slideAnim }] }]}>
          <View style={styles.statRow}>
            <Text style={styles.statLabel}>Aciertos</Text>
            <Text style={styles.statValue}>{stats.correct}</Text>
          </View>
          <View style={styles.divider} />
          <View style={styles.statRow}>
            <Text style={styles.statLabel}>Errores</Text>
            <Text style={styles.statValue}>{stats.incorrect}</Text>
          </View>
          <View style={styles.divider} />
          <View style={styles.statRow}>
            <Text style={styles.statLabel}>Precisión</Text>
            <Text style={[styles.statValue, { color: '#FF6B35' }]}>{accuracy}%</Text>
          </View>
          <View style={styles.divider} />
          <View style={styles.statRow}>
            <Text style={styles.statLabel}>Tiempo promedio</Text>
            <Text style={styles.statValue}>
              {totalQuestions > 0 ? ((stats.totalReactionTime / totalQuestions) / 1000).toFixed(1) : '0'}s
            </Text>
          </View>
        </Animated.View>

        <Animated.View style={{ opacity: fadeAnim, width: '100%' }}>
          <AnimatedButton 
            title="Jugar de nuevo" 
            onPress={() => navigation.navigate('Home')}
            variant="primary"
            style={{ marginBottom: 8 }}
          />
          <AnimatedButton 
            title="Ver historial" 
            onPress={() => navigation.navigate('History')}
            variant="ghost"
          />
        </Animated.View>
      </View>
    </ScreenWrapper>
  );
}

const styles = StyleSheet.create({
  content: { 
    flex: 1, 
    padding: 24, 
    justifyContent: 'center', 
    alignItems: 'center' 
  },
  scoreSection: {
    alignItems: 'center',
    marginBottom: 36,
  },
  perfLabel: {
    fontSize: 16,
    fontWeight: '600',
    textTransform: 'uppercase',
    letterSpacing: 1,
    marginBottom: 8,
  },
  scoreText: { 
    fontSize: 72, 
    fontWeight: '700', 
    color: '#FAFAFA', 
    lineHeight: 78,
  },
  scoreUnit: {
    fontSize: 16,
    color: '#666',
    fontWeight: '400',
    marginTop: 4,
  },
  card: { 
    backgroundColor: '#1a1a1a', 
    padding: 0, 
    borderRadius: 14, 
    width: '100%', 
    marginBottom: 32, 
    overflow: 'hidden',
  },
  statRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: 16,
    paddingHorizontal: 20,
  },
  divider: {
    height: 1,
    backgroundColor: '#2a2a2a',
  },
  statLabel: {
    fontSize: 15,
    color: '#888',
    fontWeight: '500',
  },
  statValue: {
    fontSize: 17,
    fontWeight: '700',
    color: '#FAFAFA',
  },
});
