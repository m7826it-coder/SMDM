import { BlurView } from 'expo-blur';
import * as LocalAuthentication from 'expo-local-authentication';
import React, { useEffect, useState } from 'react';
import { Alert, StyleSheet, Switch, Text, TextInput, TouchableOpacity, View } from 'react-native';
import { useMood } from '../context/MoodContext';
import { getPassword, getSettings, getUseBiometrics, removePassword, savePassword, saveSettings, saveUseBiometrics } from '../utils/database';

export default function SettingsScreen() {
  const { moodData } = useMood();
  const [curPass, setCurPass] = useState(''); const [newPass, setNewPass] = useState('');
  const [hasPass, setHasPass] = useState(false); const [name, setName] = useState('أشواق');
  const [ann, setAnn] = useState('2024-02-14'); const [useBio, setUseBio] = useState(false); const [bioAvail, setBioAvail] = useState(false);

  useEffect(() => { (async () => { try { setHasPass(!!(await getPassword())); const s = await getSettings(); setName(s.name); setAnn(s.anniversary); setUseBio(await getUseBiometrics()); const h = await LocalAuthentication.hasHardwareAsync(); setBioAvail(h && (await LocalAuthentication.isEnrolledAsync())); } catch {} })(); }, []);

  return (
    <BlurView intensity={50} tint="dark" style={styles.container}>
      <Text style={[styles.heading, { color: moodData.primary }]}>الإعدادات</Text>
      <View style={styles.section}><Text style={styles.label}>الاسم</Text><TextInput style={styles.input} value={name} onChangeText={setName} placeholderTextColor="#555" /></View>
      <View style={styles.section}><Text style={styles.label}>تاريخ المناسبة</Text><TextInput style={styles.input} value={ann} onChangeText={setAnn} placeholder="YYYY-MM-DD" placeholderTextColor="#555" /></View>
      <TouchableOpacity style={[styles.btn, { backgroundColor: moodData.primary }]} onPress={async () => { await saveSettings(name, ann); Alert.alert('تم', 'تم حفظ الإعدادات'); }}><Text style={styles.btnText}>حفظ</Text></TouchableOpacity>
      <View style={styles.section}>
        <Text style={styles.label}>الأمان</Text>
        {bioAvail && <View style={styles.switchRow}><Text style={styles.switchLabel}>فتح بالبصمة</Text><Switch value={useBio} onValueChange={async (v) => { setUseBio(v); await saveUseBiometrics(v); }} trackColor={{ true: moodData.primary }} /></View>}
        {hasPass ? <>
          <TextInput style={styles.input} value={curPass} onChangeText={setCurPass} placeholder="كلمة المرور الحالية" secureTextEntry placeholderTextColor="#555" />
          <TouchableOpacity style={[styles.btn, { backgroundColor: '#FF6FAE' }]} onPress={async () => { if (curPass === (await getPassword())) { await removePassword(); setHasPass(false); setCurPass(''); Alert.alert('تم', 'تم إلغاء كلمة المرور'); } else Alert.alert('خطأ', 'كلمة المرور غير صحيحة'); }}><Text style={styles.btnText}>إلغاء كلمة المرور</Text></TouchableOpacity>
        </> : <>
          <TextInput style={styles.input} value={newPass} onChangeText={setNewPass} placeholder="كلمة مرور جديدة" secureTextEntry placeholderTextColor="#555" />
          <TouchableOpacity style={[styles.btn, { backgroundColor: moodData.primary }]} onPress={async () => { if (newPass.trim().length >= 4) { await savePassword(newPass); setHasPass(true); setNewPass(''); Alert.alert('تم', 'تم تعيين كلمة المرور'); } else Alert.alert('خطأ', '4 أرقام على الأقل'); }}><Text style={styles.btnText}>تعيين كلمة المرور</Text></TouchableOpacity>
        </>}
      </View>
    </BlurView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: 'rgba(5,5,16,0.92)', paddingTop: 60, paddingHorizontal: 24 },
  heading: { fontSize: 28, fontWeight: '200', textAlign: 'center', marginBottom: 30, letterSpacing: 3 },
  section: { marginBottom: 20 },
  label: { color: '#F8F4EE99', fontSize: 13, marginBottom: 6 },
  input: { backgroundColor: 'rgba(255,255,255,0.08)', borderRadius: 12, color: '#F8F4EE', padding: 12, fontSize: 15 },
  btn: { borderRadius: 12, padding: 14, alignItems: 'center', marginTop: 8 },
  btnText: { color: '#F8F4EE', fontSize: 15, fontWeight: '500' },
  switchRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 12 },
  switchLabel: { color: '#F8F4EE', fontSize: 15 },
});