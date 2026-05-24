import React, { useEffect, useRef, useState } from 'react';
import { StyleSheet, View } from 'react-native';
import { useAudio } from '../context/AudioContext';
import { useMood } from '../context/MoodContext';

export default function MusicVisualizer() {
  const { isPlaying } = useAudio();
  const { moodData } = useMood();
  const [bars, setBars] = useState<number[]>(Array(40).fill(0.1));
  const animRef = useRef<number | null>(null);

  useEffect(() => {
    const update = () => {
      const t = Date.now() / 1000;
      setBars(Array.from({ length: 40 }, (_, i) => {
        const v = (Math.sin(t * 4.5 + i * 0.25) * 0.35 + Math.sin(t * 2.1 + i * 0.6) * 0.25 + Math.sin(t * 0.8 + i) * 0.2) * 0.5 + 0.5;
        return isPlaying ? v * 0.85 + 0.05 : 0.04;
      }));
      animRef.current = requestAnimationFrame(update);
    };
    animRef.current = requestAnimationFrame(update);
    return () => { if (animRef.current) cancelAnimationFrame(animRef.current); };
  }, [isPlaying]);

  return (
    <View style={styles.container}>
      {bars.map((v, i) => (
        <View key={i} style={[styles.bar, { height: Math.max(1.5, v * 28), backgroundColor: v > 0.6 ? moodData.primary : v > 0.3 ? moodData.secondary : moodData.particleColor, opacity: 0.5 + v * 0.5 }]} />
      ))}
    </View>
  );
}
const styles = StyleSheet.create({ container: { flexDirection: 'row', justifyContent: 'center', alignItems: 'flex-end', height: 35, marginVertical: 8, gap: 1.5 }, bar: { width: 2.5, borderRadius: 2 } });