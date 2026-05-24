import { Blur, Canvas, Circle, Group, interpolate, Path, useClock } from '@shopify/react-native-skia';
import React from 'react';
import { Dimensions, StyleSheet, View } from 'react-native';
import { useAudio } from '../context/AudioContext';
import { useMood } from '../context/MoodContext';

const { width } = Dimensions.get('window');

function petalPath(cx: number, cy: number, size: number, angle: number): string {
  const rad = (angle * Math.PI) / 180;
  return `M ${cx} ${cy} C ${cx + size * 0.15} ${cy - size * 0.25}, ${cx + size * 0.4} ${cy - size * 0.15}, ${cx + size * 0.35} ${cy + size * 0.05} C ${cx + size * 0.3} ${cy + size * 0.25}, ${cx + size * 0.1} ${cy + size * 0.2}, ${cx} ${cy} Z`;
}

export default function GlassRose() {
  const clock = useClock();
  const { moodData } = useMood();
  const { isPlaying } = useAudio();
  const t = clock.current / 1000;
  const cx = width / 2, cy = 170, size = 100;
  const pulseScale = isPlaying ? 1 + 0.015 * Math.sin(t * 6) : 1;
  const rotation = t * 0.05;
  const innerGlow = interpolate(Math.sin(t * 2) * 0.5 + 0.5, [0, 1], [size * 0.25, size * 0.35]);

  return (
    <View style={styles.container}>
      <Canvas style={styles.canvas}>
        <Circle cx={cx} cy={cy} r={size * 0.7} color={moodData.glowColor} opacity={0.08}><Blur blur={30} /></Circle>
        <Group transform={[{ translateX: cx }, { translateY: cy }, { rotate: rotation }, { scale: pulseScale }, { translateX: -cx }, { translateY: -cy }]}>
          {Array.from({ length: 8 }).map((_, i) => (
            <React.Fragment key={`p-${i}`}>
              <Path path={petalPath(cx, cy, size * 1.1, i * 45)} color="rgba(255,255,255,0.04)" style="fill" />
              <Path path={petalPath(cx, cy, size * 1.1, i * 45)} color={moodData.secondary} style="stroke" strokeWidth={0.8} opacity={0.2} />
              <Path path={petalPath(cx, cy, size * 0.85, i * 45 + 22.5)} color="rgba(255,255,255,0.06)" style="fill" />
              <Path path={petalPath(cx, cy, size * 0.85, i * 45 + 22.5)} color={moodData.primary} style="stroke" strokeWidth={1} opacity={0.3} />
            </React.Fragment>
          ))}
          <Circle cx={cx} cy={cy} r={innerGlow} color={moodData.glowColor} opacity={0.15}><Blur blur={15} /></Circle>
          <Circle cx={cx} cy={cy} r={size * 0.08} color={moodData.primary} opacity={0.6}><Blur blur={4} /></Circle>
        </Group>
        {[0, 60, 120, 180, 240, 300].map((angle, i) => {
          const rad = (angle + t * 20 + i * 30) * Math.PI / 180;
          const dist = size * 0.85 + Math.sin(t * 3 + i) * 15;
          return <Circle key={`pt-${i}`} cx={cx + Math.cos(rad) * dist} cy={cy + Math.sin(rad) * dist} r={2} color={moodData.particleColor} opacity={0.5 + Math.sin(t * 4 + i) * 0.3} />;
        })}
      </Canvas>
    </View>
  );
}

const styles = StyleSheet.create({ container: { height: 340, justifyContent: 'center', alignItems: 'center' }, canvas: { width, height: 340 } });