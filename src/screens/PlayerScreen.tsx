import { Ionicons } from '@expo/vector-icons';
import * as ImagePicker from 'expo-image-picker';
import React, { useEffect, useState } from 'react';
import { Dimensions, Image, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import GlassRose from '../components/GlassRose';
import LoveMessage from '../components/LoveMessage';
import MoodSelector from '../components/MoodSelector';
import MusicVisualizer from '../components/MusicVisualizer';
import ParticleField from '../components/ParticleField';
import PlayerControls from '../components/PlayerControls';
import ProgressBar from '../components/ProgressBar';
import { useAudio } from '../context/AudioContext';
import { useMood } from '../context/MoodContext';
import { getSettings } from '../utils/database';
import { mediumHaptic } from '../utils/haptics';

const { width } = Dimensions.get('window');

export default function PlayerScreen({ navigation }: any) {
  const { playlist, currentIndex, isPlaying, sleepTimer, isFavorite, toggleFavorite, isLoading, albumArt, updateAlbumArt, syncDeviceMusic, isSyncing } = useAudio();
  const { moodData } = useMood();
  const [settings, setSettings] = useState({ name: 'أشواق', anniversary: '2024-02-14' });
  const [heartAnim, setHeartAnim] = useState(false);

  useEffect(() => { (async () => { try { setSettings(await getSettings()); } catch {} })(); }, []);

  const track = playlist[currentIndex] || { name: 'اختاري أغنية' };
  const diffDays = Math.ceil(Math.abs(new Date() - new Date(settings.anniversary)) / (1000 * 60 * 60 * 24));
  const imageSource = albumArt ? { uri: albumArt } : require('../../assets/images/icon.png');

  const handleChangeArt = async () => {
    const perm = await ImagePicker.requestMediaLibraryPermissionsAsync();
    if (!perm.granted) return;
    const result = await ImagePicker.launchImageLibraryAsync({ mediaTypes: ['images'], quality: 0.9 });
    if (!result.canceled && result.assets?.length) updateAlbumArt(result.assets[0].uri);
  };

  if (isLoading) return <View style={styles.loadingContainer}><Text style={styles.loadingText}>✨</Text></View>;

  return (
    <View style={styles.container}>
      <ParticleField />
      <SafeAreaView style={styles.safe}>
        <View style={styles.topBar}>
          <View>
            <Text style={styles.appTitle}>Lumière</Text>
            <Text style={styles.subtitle}>{diffDays} يومًا من الحب</Text>
          </View>
          <View style={styles.topActions}>
            {sleepTimer && <View style={styles.sleepBadge}><Text style={styles.sleepBadgeText}>⏳ {sleepTimer}د</Text></View>}
            <TouchableOpacity onPress={syncDeviceMusic} disabled={isSyncing} style={styles.iconBtn}>
              <Ionicons name="sync" size={22} color={isSyncing ? moodData.primary : '#F8F4EEcc'} />
            </TouchableOpacity>
            <TouchableOpacity onPress={handleChangeArt} style={styles.iconBtn}>
              <Ionicons name="camera-outline" size={22} color="#F8F4EEcc" />
            </TouchableOpacity>
          </View>
        </View>

        <GlassRose />

        <View style={styles.trackInfoContainer}>
          <View style={styles.trackNameRow}>
            <TouchableOpacity onPress={() => { mediumHaptic(); toggleFavorite(); setHeartAnim(true); setTimeout(() => setHeartAnim(false), 1000); }}>
              <Text style={[styles.trackName, { color: moodData.secondary }]} numberOfLines={1}>{track.name}</Text>
            </TouchableOpacity>
            <Ionicons name={isFavorite ? 'heart' : 'heart-outline'} size={20} color={isFavorite ? moodData.primary : '#F8F4EE99'} />
          </View>
          <LoveMessage />
          {heartAnim && <Text style={styles.floatingHeart}>💖</Text>}
          <TouchableOpacity onPress={handleChangeArt} style={styles.miniArtContainer}>
            <Image source={imageSource} style={styles.miniArt} />
          </TouchableOpacity>
        </View>

        <MusicVisualizer />
        <ProgressBar />
        <PlayerControls />
        <MoodSelector />
      </SafeAreaView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#050510' },
  safe: { flex: 1, paddingHorizontal: 24 },
  loadingContainer: { flex: 1, backgroundColor: '#050510', justifyContent: 'center', alignItems: 'center' },
  loadingText: { fontSize: 40 },
  topBar: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'flex-start', marginTop: 8 },
  appTitle: { fontSize: 26, color: '#F8F4EE', fontWeight: '200', letterSpacing: 4 },
  subtitle: { fontSize: 12, color: '#F8F4EE88', marginTop: 2 },
  topActions: { flexDirection: 'row', alignItems: 'center', gap: 10 },
  sleepBadge: { backgroundColor: 'rgba(255,255,255,0.1)', borderRadius: 12, paddingHorizontal: 8, paddingVertical: 3 },
  sleepBadgeText: { color: '#F8F4EEcc', fontSize: 11 },
  iconBtn: { padding: 6 },
  trackInfoContainer: { alignItems: 'center', marginTop: -5 },
  trackNameRow: { flexDirection: 'row', alignItems: 'center', gap: 10 },
  trackName: { fontSize: 18, fontWeight: '500' },
  floatingHeart: { position: 'absolute', top: -15, fontSize: 30 },
  miniArtContainer: { width: 44, height: 44, borderRadius: 10, overflow: 'hidden', borderWidth: 1, borderColor: 'rgba(255,255,255,0.2)', marginTop: 10 },
  miniArt: { width: '100%', height: '100%' },
});