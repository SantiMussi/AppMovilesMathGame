import React, { useEffect, useState, useRef } from 'react';
import { View, Text, FlatList, StyleSheet, Animated } from 'react-native';
import { getScores } from '../utils/storage';
import ScreenWrapper from '../components/ScreenWrapper';
import AnimatedButton from '../components/AnimatedButton';

const HistoryItem = ({ item, index }) => {
  const fadeAnim = useRef(new Animated.Value(0)).current;
  const slideAnim = useRef(new Animated.Value(15)).current;
  const barWidth = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    const maxExpectedScore = 2000; 
    let percentage = (Math.max(0, item.score) / maxExpectedScore) * 100;
    if (percentage > 100) percentage = 100;

    Animated.sequence([
      Animated.delay(index * 80),
      Animated.parallel([
        Animated.timing(fadeAnim, { toValue: 1, duration: 350, useNativeDriver: true }),
        Animated.spring(slideAnim, { toValue: 0, friction: 9, tension: 50, useNativeDriver: true })
      ]),
      Animated.spring(barWidth, {
        toValue: percentage,
        friction: 6,
        tension: 35,
        useNativeDriver: false
      })
    ]).start();
  }, [item.score]);

  const totalQ = item.stats ? item.stats.correct + item.stats.incorrect : 0;
  const accuracy = totalQ > 0 ? Math.round((item.stats.correct / totalQ) * 100) : 0;

  return (
    <Animated.View style={[styles.item, { opacity: fadeAnim, transform: [{ translateY: slideAnim }] }]}>
      <View style={styles.itemTop}>
        <Text style={styles.itemScore}>{item.score}</Text>
        <View style={styles.itemMeta}>
          <Text style={styles.itemDate}>
            {new Date(item.date).toLocaleDateString('es-AR', { day: 'numeric', month: 'short' })}
          </Text>
          {item.stats && <Text style={styles.itemAccuracy}>{accuracy}%</Text>}
        </View>
      </View>
      <View style={styles.barContainer}>
        <Animated.View style={[
          styles.bar, 
          { width: barWidth.interpolate({ inputRange: [0, 100], outputRange: ['0%', '100%'] }) }
        ]} />
      </View>
    </Animated.View>
  );
};

export default function HistoryScreen({ navigation }) {
  const [history, setHistory] = useState([]);

  useEffect(() => {
    const fetchHistory = async () => {
      try {
        const data = await getScores();
        setHistory(data || []);
      } catch (e) {
        console.error(e);
      }
    };
    fetchHistory();
  }, []);

  return (
    <ScreenWrapper scrollable={false}>
      <View style={styles.content}>
        <Text style={styles.title}>Historial</Text>
        <Text style={styles.subtitle}>{history.length} {history.length === 1 ? 'partida' : 'partidas'} jugadas</Text>
        
        {history.length === 0 ? (
          <View style={styles.emptyContainer}>
            <Text style={styles.emptyEmoji}>📊</Text>
            <Text style={styles.emptyText}>Aún no hay partidas.</Text>
            <Text style={styles.emptySubtext}>Jugá una ronda para ver tus resultados acá.</Text>
          </View>
        ) : (
          <FlatList
            data={history}
            keyExtractor={(item, index) => index.toString()}
            renderItem={({ item, index }) => <HistoryItem item={item} index={index} />}
            contentContainerStyle={styles.listContainer}
            showsVerticalScrollIndicator={false}
          />
        )}

        <View style={styles.footer}>
          <AnimatedButton 
            title="Volver" 
            onPress={() => navigation.goBack()}
            variant="ghost"
          />
        </View>
      </View>
    </ScreenWrapper>
  );
}

const styles = StyleSheet.create({
  content: { 
    flex: 1, 
    padding: 24,
    paddingTop: 24,
  },
  title: { 
    fontSize: 28, 
    fontWeight: '700', 
    color: '#FAFAFA',
  },
  subtitle: {
    fontSize: 14,
    color: '#666',
    fontWeight: '400',
    marginTop: 4,
    marginBottom: 24,
  },
  emptyContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  emptyEmoji: {
    fontSize: 40,
    marginBottom: 16,
  },
  emptyText: {
    fontSize: 17,
    color: '#FAFAFA',
    fontWeight: '600',
    marginBottom: 6,
  },
  emptySubtext: {
    fontSize: 14,
    color: '#666',
    textAlign: 'center',
  },
  listContainer: {
    paddingBottom: 16,
  },
  item: { 
    marginBottom: 12, 
    padding: 16, 
    backgroundColor: '#1a1a1a', 
    borderRadius: 12,
  },
  itemTop: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 10,
  },
  itemScore: { 
    fontSize: 22, 
    fontWeight: '700', 
    color: '#FAFAFA',
  },
  itemMeta: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  itemDate: { 
    fontSize: 13, 
    color: '#666', 
    fontWeight: '500',
  },
  itemAccuracy: {
    fontSize: 13,
    color: '#FF6B35',
    fontWeight: '600',
  },
  barContainer: {
    height: 4,
    backgroundColor: '#2a2a2a',
    borderRadius: 2,
    overflow: 'hidden',
  },
  bar: { 
    height: '100%', 
    backgroundColor: '#FF6B35', 
    borderRadius: 2,
  },
  footer: {
    paddingTop: 12,
  }
});
