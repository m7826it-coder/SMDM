import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { NavigationContainer } from '@react-navigation/native';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import * as SplashScreen from 'expo-splash-screen';
import React, { useEffect, useState } from 'react';
import { StatusBar, StyleSheet, View } from 'react-native';
import { GestureHandlerRootView } from 'react-native-gesture-handler';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { ErrorBoundary } from './src/components/ErrorBoundary';
import { AudioProvider } from './src/context/AudioContext';
import { MoodProvider } from './src/context/MoodContext';
import LockScreen from './src/screens/LockScreen';
import MemoriesScreen from './src/screens/MemoriesScreen';
import MessagesScreen from './src/screens/MessagesScreen';
import PlayerScreen from './src/screens/PlayerScreen';
import PlaylistScreen from './src/screens/PlaylistScreen';
import SettingsScreen from './src/screens/SettingsScreen';
import { getPassword, getUseBiometrics, initDatabase } from './src/utils/database';
import { initNotifications } from './src/utils/notifications';

SplashScreen.preventAutoHideAsync();

const Stack = createNativeStackNavigator();
const Tab = createBottomTabNavigator();

function MainTabs() {
  return (
    <Tab.Navigator screenOptions={{ headerShown: false, tabBarStyle: { backgroundColor: 'rgba(20,5,40,0.8)', borderTopWidth: 0 } }}>
      <Tab.Screen name="player" component={PlayerScreen} />
      <Tab.Screen name="playlist" component={PlaylistScreen} />
      <Tab.Screen name="memories" component={MemoriesScreen} />
      <Tab.Screen name="messages" component={MessagesScreen} />
      <Tab.Screen name="settings" component={SettingsScreen} />
    </Tab.Navigator>
  );
}

export default function App() {
  const [isLocked, setIsLocked] = useState(true);
  const [appReady, setAppReady] = useState(false);

  useEffect(() => {
    (async () => {
      await initDatabase();
      await initNotifications();
      const pass = await getPassword();
      const bio = await getUseBiometrics();
      if (!pass && !bio) setIsLocked(false);
      setAppReady(true);
      setTimeout(() => { SplashScreen.hideAsync(); }, 500);
    })();
  }, []);

  if (!appReady) return <View style={styles.splash} />;

  return (
    <ErrorBoundary>
      <MoodProvider>
        <AudioProvider>
          <GestureHandlerRootView style={{ flex: 1 }}>
            <SafeAreaProvider>
              <StatusBar barStyle="light-content" backgroundColor="#050510" />
              <NavigationContainer>
                <Stack.Navigator screenOptions={{ headerShown: false }}>
                  {isLocked ? (
                    <Stack.Screen name="Lock">{() => <LockScreen onUnlock={() => setIsLocked(false)} />}</Stack.Screen>
                  ) : (
                    <Stack.Screen name="Main" component={MainTabs} />
                  )}
                </Stack.Navigator>
              </NavigationContainer>
            </SafeAreaProvider>
          </GestureHandlerRootView>
        </AudioProvider>
      </MoodProvider>
    </ErrorBoundary>
  );
}

const styles = StyleSheet.create({ splash: { flex: 1, backgroundColor: '#050510' } });