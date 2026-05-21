import React, { useState, useEffect, useRef } from 'react';
import { View, Text, TextInput, StyleSheet, Animated, Pressable } from 'react-native';
import ScreenWrapper from '../components/ScreenWrapper';
import AnimatedButton from '../components/AnimatedButton';

export default function HomeScreen({ navigation }) {
  const [difficulty, setDifficulty] = useState('easy');
  const [mode, setMode] = useState('classic');
  const [totalIterations, setTotalIterations] = useState('10');

  const fadeAnimTitle = useRef(new Animated.Value(0)).current;
  const slideAnimTitle = useRef(new Animated.Value(20)).current;
  const fadeAnimSections = useRef(new Animated.Value(0)).current;
  const slideAnimSections = useRef(new Animated.Value(20)).current;
  const fadeAnimFooter = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    Animated.stagger(120, [
      Animated.parallel([
        Animated.timing(fadeAnimTitle, { toValue: 1, duration: 400, useNativeDriver: true }),
        Animated.spring(slideAnimTitle, { toValue: 0, tension: 60, friction: 9, useNativeDriver: true })
      ]),
      Animated.parallel([
        Animated.timing(fadeAnimSections, { toValue: 1, duration: 400, useNativeDriver: true }),
        Animated.spring(slideAnimSections, { toValue: 0, tension: 60, friction: 9, useNativeDriver: true })
      ]),
      Animated.timing(fadeAnimFooter, { toValue: 1, duration: 400, useNativeDriver: true })
    ]).start();
  }, []);

  const difficulties = [
    { id: 'easy', label: 'Fácil' },
    { id: 'medium', label: 'Medio' },
    { id: 'hard', label: 'Difícil' }
  ];
  const modes = [
    { id: 'classic', label: 'Clásico' },
    { id: 'true-false', label: 'V / F' },
    { id: 'multiple-choice', label: 'Opciones' },
    { id: 'time-attack', label: 'Contrarreloj' }
  ];

  const startGame = () => {
    let maxTime = 10000;
    if (difficulty === 'medium') maxTime = 7000;
    if (difficulty === 'hard') maxTime = 4000;

    navigation.navigate('Game', {
      difficulty,
      mode,
      totalIterations: parseInt(totalIterations, 10) || 10,
      maxTimePerQuestion: maxTime,
    });
  };

  const Chip = ({ label, selected, onPress }) => (
    <Pressable
      onPress={onPress}
      hitSlop={8}
      style={[styles.chip, selected && styles.chipSelected]}
    >
      <Text style={[styles.chipText, selected && styles.chipTextSelected]}>{label}</Text>
    </Pressable>
  );

  return (
    <ScreenWrapper scrollable={true}>
      <View style={styles.content}>
        
        <Animated.View style={{ opacity: fadeAnimTitle, transform: [{ translateY: slideAnimTitle }] }}>
          <Text style={styles.emoji}>🧠</Text>
          <Text style={styles.title}>MathGenius</Text>
          <Text style={styles.subtitle}>Entrenamiento mental diario</Text>
        </Animated.View>

        <Animated.View style={{ opacity: fadeAnimSections, transform: [{ translateY: slideAnimSections }] }}>
          <View style={styles.section}>
            <Text style={styles.sectionTitle}>Dificultad</Text>
            <View style={styles.chipRow}>
              {difficulties.map((d) => (
                <Chip key={d.id} label={d.label} selected={difficulty === d.id} onPress={() => setDifficulty(d.id)} />
              ))}
            </View>
          </View>

          <View style={styles.section}>
            <Text style={styles.sectionTitle}>Modo</Text>
            <View style={styles.chipRow}>
              {modes.map((m) => (
                <Chip key={m.id} label={m.label} selected={mode === m.id} onPress={() => setMode(m.id)} />
              ))}
            </View>
          </View>

          <View style={styles.section}>
            <Text style={styles.sectionTitle}>Rondas</Text>
            <TextInput
              style={styles.input}
              keyboardType="numeric"
              value={totalIterations}
              onChangeText={setTotalIterations}
              placeholderTextColor="#555"
            />
          </View>
        </Animated.View>

        <Animated.View style={[styles.footer, { opacity: fadeAnimFooter }]}>
          <AnimatedButton 
            title="Comenzar" 
            onPress={startGame}
            variant="primary"
            style={{ marginBottom: 8 }}
          />
          <AnimatedButton 
            title="Historial" 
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
    padding: 24,
    paddingTop: 32,
  },
  emoji: {
    fontSize: 48,
    textAlign: 'center',
    marginBottom: 12,
  },
  title: {
    fontSize: 32,
    fontWeight: '700',
    color: '#FAFAFA',
    textAlign: 'center',
    letterSpacing: -0.5,
  },
  subtitle: {
    fontSize: 15,
    color: '#666',
    textAlign: 'center',
    marginBottom: 40,
    marginTop: 6,
    fontWeight: '400',
  },
  section: {
    marginBottom: 28,
  },
  sectionTitle: {
    fontSize: 13,
    fontWeight: '600',
    color: '#888',
    textTransform: 'uppercase',
    marginBottom: 10,
    letterSpacing: 0.8,
  },
  chipRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
  },
  chip: {
    paddingVertical: 10,
    paddingHorizontal: 18,
    borderRadius: 10,
    backgroundColor: '#1a1a1a',
    borderWidth: 1.5,
    borderColor: '#2a2a2a',
  },
  chipSelected: {
    backgroundColor: '#FF6B35',
    borderColor: '#FF6B35',
  },
  chipText: {
    color: '#888',
    fontSize: 14,
    fontWeight: '600',
  },
  chipTextSelected: {
    color: '#fff',
  },
  input: {
    backgroundColor: '#1a1a1a',
    borderWidth: 1.5,
    borderColor: '#2a2a2a',
    color: '#FAFAFA',
    padding: 16,
    borderRadius: 12,
    fontSize: 18,
    fontWeight: '600',
    textAlign: 'center',
  },
  footer: {
    marginTop: 16,
    paddingBottom: 20,
  }
});
