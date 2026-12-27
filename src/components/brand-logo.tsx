import React from 'react';
import { Image, StyleSheet, View } from 'react-native';

type BrandLogoProps = {
  size?: number;
};

export default function BrandLogo({ size = 160 }: BrandLogoProps) {
  return (
    <View style={[styles.wrap, { width: size, height: size }]}>
      <Image
        source={require('../../assets/images/lingoli-logo.png')}
        style={{ width: size, height: size }}
        resizeMode="contain"
        accessibilityLabel="Lingoli logosu"
      />
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: {
    alignItems: 'center',
    justifyContent: 'center',
  },
});