import { Ionicons } from '@expo/vector-icons';
import { BlurView } from 'expo-blur';
import React from 'react';
import { ActivityIndicator, FlatList, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { useAudio } from '../context/AudioContext';
import { useMood } from '../context/MoodContext';
import { lightHaptic } from '../utils/haptics';

export default function PlaylistScreen() {
  const { playlist, currentIndex, playTrack, removeTrack, syncDeviceMusic, isSyncing } = useAudio();
  const { moodData } = useMood();

  return (
    <BlurView intensity={50} tint="dark" style={styles.container}>
      <View style={styles.header}>
        <Text style={[styles.title, { color: moodData.primary }]}>قائمة التشغيل</Text>
        <View style={styles.headerActions}>
          {isSyncing ? <ActivityIndicator color={moodData.primary} /> : (
            <TouchableOpacity onPress={() => { lightHaptic(); syncDeviceMusic(); }}>
              <Ionicons name="sync" size={24} color={moodData.primary} />
            </TouchableOpacity>
          )}
        </View>
      </View>
      <Text style={styles.count}>{playlist.length} أغنية</Text>
      {playlist.length === 0 ? <View style={styles.empty}><Text style={styles.emptyText}>لا توجد أغانٍ</Text><TouchableOpacity onPress={() => { lightHaptic(); syncDeviceMusic(); }}><Text style={styles.syncLink}>مزامنة الموسيقى من الجهاز</Text></TouchableOpacity></View> :
        <FlatList data={playlist} keyExtractor={i => i.id} renderItem={({ item, index }) => (
          <TouchableOpacity style={[styles.item, index === currentIndex && { backgroundColor: moodData.primary + '18' }]} onPress={() => { playTrack(index); }}>
            <Text style={[styles.itemText, index === currentIndex && { color: moodData.primary }]}>{item.name}</Text>
            {!item.isDefault && <TouchableOpacity onPress={() => removeTrack(item.id)}><Ionicons name="trash-outline" size={18} color="#FF6FAE" /></TouchableOpacity>}
          </TouchableOpacity>
        )} />
      }
    </BlurView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: 'rgba(5,5,16,0.9)', paddingTop: 60, paddingHorizontal: 20 },
  header: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 5 },
  title: { fontSize: 26, fontWeight: '300', letterSpacing: 2 },
  headerActions: { flexDirection: 'row', gap: 10 },
  count: { color: '#F8F4EE88', fontSize: 14, marginBottom: 15 },
  empty: { flex: 1, justifyContent: 'center', alignItems: 'center' },
  emptyText: { color: '#F8F4EE88', fontSize: 18 },
  syncLink: { color: '#FF6FAE', fontSize: 16, marginTop: 10 },
  item: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', paddingVertical: 15, paddingHorizontal: 18, borderRadius: 14, marginBottom: 6, backgroundColor: 'rgba(255,255,255,0.04)' },
  itemText: { color: '#F8F4EE', fontSize: 15, flex: 1 },
});