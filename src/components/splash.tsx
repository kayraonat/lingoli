import React, { useEffect, useRef, useState } from 'react';
import { Animated, Easing, Image, StyleSheet } from 'react-native';
import BrandLogo from './brand-logo';

const BG = '#352f44';
const SHOW_MS = 4200;
const FADE_MS = 500;
const LOGO_SIZE = 200;

export default function Splash({ onDone }: { onDone?: () => void }) {
  const [visible, setVisible] = useState(true);
  const opacity = useRef(new Animated.Value(0)).current;
  const scale = useRef(new Animated.Value(0.92)).current;

  useEffect(() => {
    Animated.parallel([
      Animated.timing(opacity, {
        toValue: 1,
        duration: 600,
        easing: Easing.out(Easing.cubic),
        useNativeDriver: true,
      }),
      Animated.spring(scale, {
        toValue: 1,
        friction: 6,
        useNativeDriver: true,
      }),
    ]).start();

    const t = setTimeout(() => {
      Animated.timing(opacity, {
        toValue: 0,
        duration: FADE_MS,
        useNativeDriver: true,
      }).start(() => {
        setVisible(false);
        onDone?.();
      });
    }, SHOW_MS);

    return () => clearTimeout(t);
  }, [opacity, scale, onDone]);

  if (!visible) return null;

  return (
    <Animated.View style={[styles.root, { opacity }]} pointerEvents="none">
      <Animated.View style={{ transform: [{ scale }] }}>
        <BrandLogo size={LOGO_SIZE} />
      </Animated.View>

      <Image
        source={require('../../assets/images/kayr-logo.png')}
        style={styles.corner}
        resizeMode="contain"
      />
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  root: {
    ...StyleSheet.absoluteFill,
    backgroundColor: BG,
    alignItems: 'center',
    justifyContent: 'center',
    zIndex: 999,
  },
  corner: {
    position: 'absolute',
    right: 20,
    bottom: 40,
    width: 70,
    height: 70,
  },
});