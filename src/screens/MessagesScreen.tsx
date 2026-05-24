import { Ionicons } from '@expo/vector-icons';
import { BlurView } from 'expo-blur';
import React, { useEffect, useState } from 'react';
import { FlatList, Modal, StyleSheet, Text, TextInput, TouchableOpacity, View } from 'react-native';
import { useMood } from '../context/MoodContext';
import { addLoveMessage, deleteLoveMessage, getLoveMessages } from '../utils/database';
import { lightHaptic } from '../utils/haptics';

export default function MessagesScreen() {
  const [messages, setMessages] = useState<{ id: string; title: string; content: string }[]>([]);
  const [selected, setSelected] = useState<{ id: string; title: string; content: string } | null>(null);
  const [adding, setAdding] = useState(false);
  const [title, setTitle] = useState('');
  const [content, setContent] = useState('');
  const { moodData } = useMood();

  useEffect(() => { load(); }, []);
  const load = async () => setMessages(await getLoveMessages());

  const handleAdd = async () => {
    if (!title.trim() || !content.trim()) return;
    await addLoveMessage(title, content);
    setTitle(''); setContent(''); setAdding(false);
    load();
  };

  const handleDelete = async (id: string) => { await deleteLoveMessage(id); load(); };

  return (
    <BlurView intensity={60} tint="dark" style={styles.container}>
      <View style={styles.header}>
        <Text style={[styles.heading, { color: moodData.primary }]}>رسائل حب</Text>
        <TouchableOpacity onPress={() => { lightHaptic(); setAdding(true); }}><Ionicons name="add-circle-outline" size={28} color={moodData.primary} /></TouchableOpacity>
      </View>
      <FlatList
        data={messages}
        keyExtractor={(item) => item.id}
        contentContainerStyle={{ paddingHorizontal: 15 }}
        renderItem={({ item }) => (
          <TouchableOpacity style={[styles.env, { borderColor: moodData.primary }]} onPress={() => setSelected(item)}>
            <Text style={{ fontSize: 35 }}>💌</Text>
            <Text style={styles.envTitle}>{item.title}</Text>
            <TouchableOpacity onPress={() => handleDelete(item.id)} style={{ marginTop: 5 }}><Ionicons name="close-circle" size={18} color="#FF6FAE" /></TouchableOpacity>
          </TouchableOpacity>
        )}
      />
      <Modal visible={adding} transparent>
        <BlurView intensity={80} tint="dark" style={styles.modal}>
          <View style={styles.addForm}>
            <TextInput placeholder="العنوان" placeholderTextColor="#999" style={styles.input} value={title} onChangeText={setTitle} />
            <TextInput placeholder="المحتوى" placeholderTextColor="#999" style={[styles.input, { height: 80 }]} multiline value={content} onChangeText={setContent} />
            <View style={styles.buttonRow}>
              <TouchableOpacity onPress={handleAdd} style={[styles.addBtn, { backgroundColor: moodData.primary }]}><Text style={{ color: '#fff' }}>حفظ</Text></TouchableOpacity>
              <TouchableOpacity onPress={() => setAdding(false)} style={styles.addBtn}><Text style={{ color: '#fff' }}>إلغاء</Text></TouchableOpacity>
            </View>
          </View>
        </BlurView>
      </Modal>
      {selected && (
        <View style={styles.messageOverlay}>
          <BlurView intensity={80} tint="dark" style={StyleSheet.absoluteFill} />
          <View style={styles.messageCard}>
            <Text style={[styles.messageTitle, { color: moodData.primary }]}>{selected.title}</Text>
            <Text style={styles.messageContent}>{selected.content}</Text>
            <TouchableOpacity onPress={() => setSelected(null)}><Text style={{ color: '#D9B46B' }}>إغلاق</Text></TouchableOpacity>
          </View>
        </View>
      )}
    </BlurView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: 'rgba(5,5,16,0.9)', paddingTop: 60 },
  header: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', paddingHorizontal: 20, marginBottom: 20 },
  heading: { fontSize: 26, fontWeight: '300', letterSpacing: 2 },
  env: { margin: 10, borderRadius: 20, padding: 20, borderWidth: 1, backgroundColor: 'rgba(255,255,255,0.05)', alignItems: 'center' },
  envTitle: { color: '#F8F4EE', fontSize: 14, marginTop: 10 },
  modal: { flex: 1, justifyContent: 'center', alignItems: 'center' },
  addForm: { width: '85%', backgroundColor: 'rgba(20,5,40,0.9)', borderRadius: 20, padding: 20, borderWidth: 1, borderColor: '#FF6FAE' },
  input: { backgroundColor: 'rgba(255,255,255,0.1)', borderRadius: 10, color: '#F8F4EE', padding: 10, marginBottom: 10 },
  buttonRow: { flexDirection: 'row', justifyContent: 'space-around' },
  addBtn: { paddingVertical: 8, paddingHorizontal: 25, borderRadius: 15, backgroundColor: 'rgba(255,255,255,0.15)' },
  messageOverlay: { position: 'absolute', top: 0, left: 0, right: 0, bottom: 0, justifyContent: 'center', alignItems: 'center' },
  messageCard: { backgroundColor: 'rgba(20,5,40,0.9)', borderRadius: 20, padding: 30, width: '80%', borderWidth: 1, borderColor: '#FF6FAE' },
  messageTitle: { fontSize: 24, fontWeight: '500', textAlign: 'center', marginBottom: 15 },
  messageContent: { fontSize: 18, color: '#F8F4EE', textAlign: 'center', lineHeight: 28, marginBottom: 20 },
});