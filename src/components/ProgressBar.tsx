import React from 'react';
import { Dimensions, StyleSheet, View } from 'react-native';
import { Gesture, GestureDetector } from 'react-native-gesture-handler';
import Animated, { useAnimatedStyle, useSharedValue } from 'react-native-reanimated';
import { useAudio } from '../context/AudioContext';
import { useMood } from '../context/MoodContext';
import { lightHaptic } from '../utils/haptics';

const { width } = Dimensions.get('window');

export default function ProgressBar() {
  const { progress, seekTo } = useAudio();
  const { moodData } = useMood();
  const translateX = useSharedValue(0);

  const panGesture = Gesture.Pan()
    .onUpdate((e) => { translateX.value = e.translationX; })
    .onEnd((e) => {
      const barWidth = width - 80;
      const newProgress = Math.min(1, Math.max(0, progress + e.translationX / barWidth));
      seekTo(newProgress);
      translateX.value = 0;
      lightHaptic();
    });

  const thumbStyle = useAnimatedStyle(() => ({ transform: [{ translateX: translateX.value }] }));

  return (
    <GestureDetector gesture={panGesture}>
      <View style={styles.progressBar}>
        <View style={[styles.progressFill, { width: `${progress * 100}%`, backgroundColor: moodData.primary }]} />
        <Animated.View style={[styles.progressThumb, { left: `${progress * 100}%`, backgroundColor: moodData.glowColor }, thumbStyle]} />
      </View>
    </GestureDetector>
  );
}

const styles = StyleSheet.create({
  progressBar: { height: 4, backgroundColor: 'rgba(255,255,255,0.12)', borderRadius: 2, marginVertical: 12, overflow: 'visible' },
  progressFill: { height: '100%', borderRadius: 2 },
  progressThumb: { position: 'absolute', top: -7, width: 17, height: 17, borderRadius: 9, shadowOpacity: 0.8, shadowRadius: 8 },
});