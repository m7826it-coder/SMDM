import * as LocalAuthentication from 'expo-local-authentication';
import React, { useEffect, useState } from 'react';
import { StyleSheet, Text, TextInput, TouchableOpacity, View } from 'react-native';
import { useMood } from '../context/MoodContext';
import { getPassword, getUseBiometrics } from '../utils/database';

export default function LockScreen({ onUnlock }: { onUnlock: () => void }) {
  const [input, setInput] = useState(''); const [pass, setPass] = useState(''); const [bio, setBio] = useState(false);
  const { moodData } = useMood();

  useEffect(() => { (async () => { try { setPass((await getPassword()) || ''); const b = await getUseBiometrics(); setBio(b); if (b) { const r = await LocalAuthentication.authenticateAsync({ promptMessage: 'افتحي التطبيق', fallbackLabel: 'استخدمي كلمة المرور' }); if (r.success) onUnlock(); } } catch {} })(); }, []);

  return (
    <View style={styles.container}>
      <Text style={[styles.title, { color: moodData.primary }]}>Lumière</Text>
      {!bio ? <><Text style={styles.sub}>أدخلي كلمة المرور</Text><TextInput style={styles.input} value={input} onChangeText={setInput} keyboardType="number-pad" maxLength={6} secureTextEntry placeholder="****" placeholderTextColor="#555" onSubmitEditing={() => { if (input === pass) onUnlock(); else alert('كلمة المرور غير صحيحة'); }} /><TouchableOpacity style={[styles.btn, { backgroundColor: moodData.primary }]} onPress={() => { if (input === pass) onUnlock(); else alert('كلمة المرور غير صحيحة'); }}><Text style={styles.btnText}>💖 فتح</Text></TouchableOpacity></>
      : <TouchableOpacity style={[styles.bioBtn, { borderColor: moodData.primary }]} onPress={async () => { const r = await LocalAuthentication.authenticateAsync(); if (r.success) onUnlock(); }}><Text style={styles.bioIcon}>👆</Text><Text style={styles.bioText}>المس لفتح</Text></TouchableOpacity>}
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#050510', justifyContent: 'center', alignItems: 'center', padding: 30 },
  title: { fontSize: 36, fontWeight: '200', letterSpacing: 6, marginBottom: 30 },
  sub: { color: '#F8F4EE88', fontSize: 16, marginBottom: 20 },
  input: { backgroundColor: 'rgba(255,255,255,0.08)', borderRadius: 14, color: '#F8F4EE', fontSize: 26, padding: 14, width: '60%', textAlign: 'center', marginBottom: 20 },
  btn: { borderRadius: 14, paddingVertical: 14, paddingHorizontal: 40 },
  btnText: { color: '#F8F4EE', fontSize: 17, fontWeight: '500' },
  bioBtn: { borderWidth: 1.5, borderRadius: 25, paddingVertical: 20, paddingHorizontal: 45, justifyContent: 'center', alignItems: 'center' },
  bioIcon: { fontSize: 44, marginBottom: 8 },
  bioText: { color: '#F8F4EE', fontSize: 18 },
});