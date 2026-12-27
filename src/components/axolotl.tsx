import { View } from 'react-native';

const BODY = '#a78bfa';
const GILL = '#c084fc';
const GILL_PINK = '#f0abfc';
const CHEEK = '#f9a8d4';
const EYE_DARK = '#1e1b2e';
const MOUTH = '#be185d';

export function Axolotl({ size = 120 }: { size?: number }) {
  const s = size;

  const gills = [
    { side: -1, top: 0.36, rot: -20, len: 0.28 },
    { side: -1, top: 0.52, rot: -8, len: 0.26 },
    { side: 1, top: 0.36, rot: 20, len: 0.28 },
    { side: 1, top: 0.52, rot: 8, len: 0.26 },
  ];

  return (
    <View style={{ width: s, height: s }}>
      {gills.map((g, i) => (
        <View
          key={`g${i}`}
          style={{
            position: 'absolute',
            width: s * g.len,
            height: s * 0.09,
            borderRadius: s * 0.045,
            backgroundColor: i % 2 === 0 ? GILL : GILL_PINK,
            top: s * g.top,
            left: g.side < 0 ? s * 0.0 : undefined,
            right: g.side > 0 ? s * 0.0 : undefined,
            transform: [{ rotate: `${g.rot}deg` }],
          }}
        />
      ))}

      <View style={{ position: 'absolute', width: s * 0.66, height: s * 0.6, borderRadius: s * 0.33, backgroundColor: BODY, left: s * 0.17, top: s * 0.2 }} />

      <View style={{ position: 'absolute', width: s * 0.1, height: s * 0.06, borderRadius: s * 0.03, backgroundColor: CHEEK, left: s * 0.24, top: s * 0.52, opacity: 0.8 }} />
      <View style={{ position: 'absolute', width: s * 0.1, height: s * 0.06, borderRadius: s * 0.03, backgroundColor: CHEEK, right: s * 0.24, top: s * 0.52, opacity: 0.8 }} />

      {[0.3, 0.56].map((x) => (
        <View key={x} style={{ position: 'absolute', left: s * x, top: s * 0.34, width: s * 0.15, height: s * 0.15, borderRadius: s * 0.075, backgroundColor: EYE_DARK }}>
          <View style={{ position: 'absolute', left: s * 0.03, top: s * 0.03, width: s * 0.05, height: s * 0.05, borderRadius: s * 0.025, backgroundColor: '#ffffff' }} />
        </View>
      ))}

      <View style={{ position: 'absolute', left: s * 0.42, top: s * 0.56, width: s * 0.16, height: s * 0.08, borderBottomLeftRadius: s * 0.08, borderBottomRightRadius: s * 0.08, backgroundColor: MOUTH }} />
    </View>
  );
}