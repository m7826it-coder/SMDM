import { Ionicons } from '@expo/vector-icons';
import { BlurView } from 'expo-blur';
import React from 'react';
import { ScrollView, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { useMood } from '../context/MoodContext';
import { moodThemes } from '../theme/colors';
import { lightHaptic } from '../utils/haptics';
const icons: Record<string, string> = { IN_LOVE: 'heart', HAPPY: 'sunny', SLEEPY: 'moon', SAD: 'rainy', SHY: 'happy' };
const labels: Record<string, string> = { IN_LOVE: 'عاشق', HAPPY: 'سعيد', SLEEPY: 'نعسان', SAD: 'حزين', SHY: 'خجول' };

export default function MoodSelector() {
  const { mood, setMood } = useMood();

  return (
    <BlurView intensity={20} tint="dark" style={styles.container}>
      <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.scroll}>
        {Object.keys(moodThemes).map((key) => {
          const active = mood === key;
          return (
            <TouchableOpacity key={key} onPress={() => { lightHaptic(); setMood(key); }} style={[styles.item, active && styles.activeItem]}>
              <View style={[styles.iconCircle, active && { borderColor: moodThemes[key].primary, backgroundColor: moodThemes[key].primary + '20' }]}>
                <Ionicons name={icons[key]} size={24} color={active ? moodThemes[key].primary : '#F8F4EE88'} />
              </View>
              <Text style={[styles.label, active && { color: moodThemes[key].primary }]}>{labels[key]}</Text>
            </TouchableOpacity>
          );
        })}
      </ScrollView>
    </BlurView>
  );
}

const styles = StyleSheet.create({
  container: { borderRadius: 25, marginHorizontal: 15, marginTop: 10, overflow: 'hidden' },
  scroll: { flexDirection: 'row', paddingVertical: 12, paddingHorizontal: 10 },
  item: { alignItems: 'center', marginHorizontal: 10 },
  activeItem: { transform: [{ scale: 1.1 }] },
  iconCircle: { width: 48, height: 48, borderRadius: 24, borderWidth: 1, borderColor: 'transparent', justifyContent: 'center', alignItems: 'center', marginBottom: 4 },
  label: { fontSize: 11, color: '#F8F4EE88' },
});