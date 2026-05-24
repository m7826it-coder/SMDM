import { Ionicons } from '@expo/vector-icons';
import { BlurView } from 'expo-blur';
import * as ImagePicker from 'expo-image-picker';
import React, { useEffect, useState } from 'react';
import { Dimensions, FlatList, Image, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { useMood } from '../context/MoodContext';
import { addMemory, getMemories, removeMemory } from '../utils/database';
import { lightHaptic } from '../utils/haptics';

const { width } = Dimensions.get('window');
const numColumns = 2;
const CARD_WIDTH = (width - 40) / numColumns;

export default function MemoriesScreen() {
  const [memories, setMemories] = useState<{ id: string; uri: string; caption: string }[]>([]);
  const { moodData } = useMood();

  useEffect(() => { loadMemories(); }, []);
  const loadMemories = async () => setMemories(await getMemories());

  const pickImages = async () => {
    const perm = await ImagePicker.requestMediaLibraryPermissionsAsync();
    if (!perm.granted) return;
    const result = await ImagePicker.launchImageLibraryAsync({ mediaTypes: ['images'], allowsMultipleSelection: true, quality: 0.9 });
    if (!result.canceled && result.assets?.length) { for (const a of result.assets) await addMemory(a.uri, 'ذكرى ✨'); loadMemories(); }
  };

  const deleteMemory = async (id: string) => { await removeMemory(id); loadMemories(); };

  return (
    <BlurView intensity={60} tint="dark" style={styles.container}>
      <View style={styles.header}>
        <Text style={[styles.title, { color: moodData.primary }]}>الذكريات</Text>
        <TouchableOpacity onPress={() => { lightHaptic(); pickImages(); }}><Ionicons name="add-circle-outline" size={30} color={moodData.primary} /></TouchableOpacity>
      </View>
      <FlatList
        data={memories}
        numColumns={numColumns}
        keyExtractor={(item) => item.id}
        contentContainerStyle={{ paddingHorizontal: 10 }}
        renderItem={({ item }) => (
          <View style={styles.card}>
            <Image source={{ uri: item.uri }} style={styles.image} />
            <Text style={[styles.caption, { color: moodData.secondary }]}>{item.caption}</Text>
            <TouchableOpacity style={styles.deleteBtn} onPress={() => deleteMemory(item.id)}><Ionicons name="close-circle" size={20} color="#FF6FAE" /></TouchableOpacity>
          </View>
        )}
      />
    </BlurView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: 'rgba(5,5,16,0.9)', paddingTop: 60, paddingHorizontal: 10 },
  header: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 15, paddingHorizontal: 10 },
  title: { fontSize: 26, fontWeight: '300', letterSpacing: 2 },
  card: { flex: 1, margin: 6, backgroundColor: 'rgba(255,255,255,0.06)', borderRadius: 15, padding: 10, alignItems: 'center' },
  image: { width: CARD_WIDTH - 20, aspectRatio: 1, borderRadius: 10 },
  caption: { fontSize: 12, marginTop: 5 },
  deleteBtn: { position: 'absolute', top: 15, right: 15 },
});