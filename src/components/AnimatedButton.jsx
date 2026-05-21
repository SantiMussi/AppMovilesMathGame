import React, { useRef } from 'react';
import { Animated, Pressable, Text, StyleSheet, View } from 'react-native';

export default function AnimatedButton({ 
  title, 
  onPress, 
  style,
  textStyle,
  disabled = false,
  variant = 'primary' // 'primary', 'secondary', 'ghost', 'danger'
}) {
  const scaleAnim = useRef(new Animated.Value(1)).current;

  const handlePressIn = () => {
    Animated.spring(scaleAnim, {
      toValue: 0.97,
      useNativeDriver: true,
      speed: 24,
      bounciness: 4,
    }).start();
  };

  const handlePressOut = () => {
    Animated.spring(scaleAnim, {
      toValue: 1,
      useNativeDriver: true,
      speed: 18,
      bounciness: 6,
    }).start();
  };

  const getVariantStyles = () => {
    if (disabled) return { bg: '#1a1a1a', text: '#555', border: '#2a2a2a' };
    switch (variant) {
      case 'primary':
        return { bg: '#FF6B35', text: '#fff', border: '#FF6B35' };
      case 'secondary':
        return { bg: '#1a1a1a', text: '#FF6B35', border: '#FF6B35' };
      case 'ghost':
        return { bg: 'transparent', text: '#999', border: '#2a2a2a' };
      case 'danger':
        return { bg: '#dc2626', text: '#fff', border: '#dc2626' };
      case 'success':
        return { bg: '#16a34a', text: '#fff', border: '#16a34a' };
      default:
        return { bg: '#FF6B35', text: '#fff', border: '#FF6B35' };
    }
  };

  const v = getVariantStyles();

  return (
    <Animated.View style={[{ transform: [{ scale: scaleAnim }] }, styles.container, style]}>
      <Pressable
        onPress={onPress}
        onPressIn={handlePressIn}
        onPressOut={handlePressOut}
        disabled={disabled}
        hitSlop={12}
        style={[
          styles.pressable, 
          { backgroundColor: v.bg, borderColor: v.border }
        ]}
      >
        <Text style={[styles.text, { color: v.text }, textStyle]}>
          {title}
        </Text>
      </Pressable>
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  container: {
    width: '100%',
    marginVertical: 6,
  },
  pressable: {
    borderRadius: 12,
    borderWidth: 1.5,
    paddingVertical: 15,
    paddingHorizontal: 20,
    alignItems: 'center',
    justifyContent: 'center',
  },
  text: {
    fontSize: 16,
    fontWeight: '600',
    letterSpacing: 0.3,
  },
});
