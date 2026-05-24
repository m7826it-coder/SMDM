import React from 'react';
import { StyleSheet, Text, View } from 'react-native';

export class ErrorBoundary extends React.Component<{ children: React.ReactNode }, { hasError: boolean }> {
  state = { hasError: false };
  static getDerivedStateFromError() { return { hasError: true }; }
  render() {
    if (this.state.hasError) return <View style={styles.container}><Text style={styles.icon}>💖</Text><Text style={styles.text}>حدث خطأ بسيط</Text><Text style={styles.sub}>أعيدي فتح التطبيق</Text></View>;
    return this.props.children;
  }
}
const styles = StyleSheet.create({ container: { flex: 1, backgroundColor: '#050510', justifyContent: 'center', alignItems: 'center' }, icon: { fontSize: 60, marginBottom: 20 }, text: { color: '#F8F4EE', fontSize: 22 }, sub: { color: '#FFB3C6', fontSize: 15, marginTop: 10 } });