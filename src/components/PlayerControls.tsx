import { Ionicons } from '@expo/vector-icons';
import React from 'react';
import { StyleSheet, TouchableOpacity, View } from 'react-native';
import { useAudio } from '../context/AudioContext';
import { useMood } from '../context/MoodContext';
import { lightHaptic, mediumHaptic } from '../utils/haptics';

export default function PlayerControls() {
  const { isPlaying, togglePlay, handleNext, handlePrev, loop, setLoop, shuffle, setShuffle, playlist } = useAudio();
  const { moodData } = useMood();
  const disabled = playlist.length === 0;

  return (
    <View style={styles.container}>
      <TouchableOpacity onPress={() => { lightHaptic(); setShuffle(!shuffle); }} style={styles.control} disabled={disabled}><Ionicons name="shuffle" size={20} color={shuffle ? moodData.primary : '#F8F4EE88'} /></TouchableOpacity>
      <TouchableOpacity onPress={() => { lightHaptic(); handlePrev(); }} style={styles.control} disabled={disabled}><Ionicons name="play-back" size={28} color="#F8F4EE" /></TouchableOpacity>
      <TouchableOpacity onPress={() => { mediumHaptic(); togglePlay(); }} style={[styles.playBtn, { borderColor: moodData.primary }]}><Ionicons name={isPlaying ? 'pause' : 'play'} size={40} color={moodData.primary} /></TouchableOpacity>
      <TouchableOpacity onPress={() => { lightHaptic(); handleNext(); }} style={styles.control} disabled={disabled}><Ionicons name="play-forward" size={28} color="#F8F4EE" /></TouchableOpacity>
      <TouchableOpacity onPress={() => { lightHaptic(); setLoop(!loop); }} style={styles.control} disabled={disabled}><Ionicons name="repeat" size={20} color={loop ? moodData.primary : '#F8F4EE88'} /></TouchableOpacity>
    </View>
  );
}
const styles = StyleSheet.create({ container: { flexDirection: 'row', justifyContent: 'space-evenly', alignItems: 'center', marginVertical: 20, paddingHorizontal: 10 }, control: { padding: 10 }, playBtn: { width: 75, height: 75, borderRadius: 37.5, borderWidth: 1.5, justifyContent: 'center', alignItems: 'center', backgroundColor: 'rgba(255,255,255,0.04)' } });