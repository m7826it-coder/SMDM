import React, { useEffect, useState } from 'react';
import { StyleSheet, Text } from 'react-native';

const messages = ['لأنكِ النبض ♥️', 'أنتِ الأمان 💖', 'لكِ وحدكِ هذا الصوت 🎶', 'كل نغمة تعزف اسمكِ', 'في عينيكِ أغنيتي', 'يا دفء الروح'];

export default function LoveMessage() {
  const [msg, setMsg] = useState('');
  useEffect(() => { setMsg(messages[Math.floor(Math.random() * messages.length)]); }, []);
  return <Text style={styles.text}>{msg}</Text>;
}
const styles = StyleSheet.create({ text: { color: '#D9B46B', fontSize: 13, textAlign: 'center', marginTop: 4, fontStyle: 'italic' } });