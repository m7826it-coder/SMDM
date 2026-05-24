import { Audio, AVPlaybackStatus } from 'expo-av';
import * as MediaLibrary from 'expo-media-library';
import React, { createContext, ReactNode, useContext, useEffect, useRef, useState } from 'react';
import { Track } from '../types';
import { addFavorite, getAlbumArt, getFavorites, removeFavorite, saveAlbumArt } from '../utils/database';
import { getMusic } from '../utils/safeAssets';

interface AudioContextType {
  playlist: Track[];
  currentIndex: number;
  isPlaying: boolean;
  progress: number;
  duration: number;
  positionMillis: number;
  isLoading: boolean;
  isSyncing: boolean;
  syncDeviceMusic: () => Promise<void>;
  loop: boolean; setLoop: (v: boolean) => void;
  shuffle: boolean; setShuffle: (v: boolean) => void;
  sleepTimer: number | null; setSleepTimerMinutes: (min: number) => void;
  favorites: string[]; isFavorite: boolean; toggleFavorite: () => void;
  albumArt: string | null; updateAlbumArt: (uri: string) => void;
  playTrack: (index: number) => Promise<void>; togglePlay: () => Promise<void>;
  handleNext: () => void; handlePrev: () => void; seekTo: (value: number) => Promise<void>;
  removeTrack: (id: string) => Promise<void>;
}

const AudioContext = createContext<AudioContextType>({} as AudioContextType);

function buildDefaultTracks(): Track[] {
  return [
    { id: 'def-1', name: 'لحن الشوق', uri: getMusic(1), isDefault: true },
    { id: 'def-2', name: 'همسات', uri: getMusic(2), isDefault: true },
    { id: 'def-3', name: 'قرب', uri: getMusic(3), isDefault: true },
  ].filter(t => t.uri) as Track[];
}

export function AudioProvider({ children }: { children: ReactNode }) {
  const [playlist, setPlaylist] = useState<Track[]>(buildDefaultTracks);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [isPlaying, setIsPlaying] = useState(false);
  const [progress, setProgress] = useState(0);
  const [duration, setDuration] = useState(0);
  const [positionMillis, setPositionMillis] = useState(0);
  const [loop, setLoop] = useState(false);
  const [shuffle, setShuffle] = useState(false);
  const [sleepTimer, setSleepTimer] = useState<number | null>(null);
  const [favorites, setFavorites] = useState<string[]>([]);
  const [albumArt, setAlbumArt] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [isSyncing, setIsSyncing] = useState(false);
  const soundRef = useRef(new Audio.Sound());
  const sleepTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const fadeOutRef = useRef<ReturnType<typeof setInterval> | null>(null);

  useEffect(() => {
    Audio.setAudioModeAsync({ allowsRecordingIOS: false, playsInSilentModeIOS: true, staysActiveInBackground: true, shouldDuckAndroid: true }).catch(() => {});
    initializePlaylist();
  }, []);

  const initializePlaylist = async () => {
    try {
      const defaults = buildDefaultTracks();
      const favs = await getFavorites();
      setFavorites(favs);
      const art = await getAlbumArt();
      if (art) setAlbumArt(art);
      setPlaylist(defaults);
    } catch {} finally { setIsLoading(false); }
  };

  const syncDeviceMusic = async () => {
    setIsSyncing(true);
    try {
      const { status } = await MediaLibrary.requestPermissionsAsync();
      if (status !== 'granted') { setIsSyncing(false); return; }

      const media = await MediaLibrary.getAssetsAsync({
        mediaType: 'audio',
        first: 1000,
      });

      const deviceTracks: Track[] = media.assets.map((asset, i) => ({
        id: `device-${asset.id}`,
        name: asset.filename || `أغنية ${i + 1}`,
        uri: { uri: asset.uri },
        isDefault: false,
      }));

      const defaults = buildDefaultTracks();
      setPlaylist([...defaults, ...deviceTracks]);
    } catch {} finally { setIsSyncing(false); }
  };

  const onPlaybackStatusUpdate = (status: AVPlaybackStatus) => {
    if (!status.isLoaded) return;
    setProgress(status.positionMillis / (status.durationMillis || 1));
    setDuration(status.durationMillis || 0);
    setPositionMillis(status.positionMillis || 0);
    setIsPlaying(status.isPlaying);
    if (status.didJustFinish && !loop) handleNext();
  };

  const playTrack = async (index: number) => {
    try {
      if (soundRef.current) { await soundRef.current.unloadAsync().catch(() => {}); soundRef.current = new Audio.Sound(); }
      if (index < 0 || index >= playlist.length) return;
      const track = playlist[index];
      const source = track.isDefault ? track.uri : { uri: track.uri.uri };
      const { sound } = await Audio.Sound.createAsync(source, { shouldPlay: true, isLooping: loop, volume: 0.8 }, onPlaybackStatusUpdate);
      soundRef.current = sound;
      setCurrentIndex(index);
      setIsPlaying(true);
    } catch { if (index < playlist.length - 1) playTrack(index + 1); }
  };

  const togglePlay = async () => {
    if (!soundRef.current) { if (playlist.length > 0) playTrack(0); return; }
    try { if (isPlaying) await soundRef.current.pauseAsync(); else await soundRef.current.playAsync(); } catch {}
  };

  const handleNext = () => { if (playlist.length === 0) return; playTrack(shuffle ? Math.floor(Math.random() * playlist.length) : (currentIndex + 1) % playlist.length); };
  const handlePrev = () => { if (playlist.length === 0) return; if (progress > 0.03) soundRef.current?.setPositionAsync(0).catch(() => {}); else playTrack((currentIndex - 1 + playlist.length) % playlist.length); };
  const seekTo = async (value: number) => { if (soundRef.current && duration) await soundRef.current.setPositionAsync(value * duration).catch(() => {}); };

  const removeTrack = async (id: string) => {
    const track = playlist.find(t => t.id === id); if (!track || track.isDefault) return;
    const updated = playlist.filter(t => t.id !== id);
    setPlaylist(updated);
    if (id === playlist[currentIndex]?.id && updated.length > 0) playTrack(0);
  };

  const updateAlbumArt = async (uri: string) => { try { await saveAlbumArt(uri); setAlbumArt(uri); } catch {} };
  const isFav = favorites.includes(playlist[currentIndex]?.id);
  const toggleFavorite = async () => {
    const id = playlist[currentIndex]?.id; if (!id) return;
    try { if (isFav) { await removeFavorite(id); setFavorites(prev => prev.filter(f => f !== id)); } else { await addFavorite(id); setFavorites(prev => [...prev, id]); } } catch {}
  };

  const startFadeOut = async (dur = 30000) => {
    if (!soundRef.current) return;
    const steps = 30; const interval = dur / steps; let vol = 0.8;
    if (fadeOutRef.current) clearInterval(fadeOutRef.current);
    fadeOutRef.current = setInterval(async () => { vol -= 0.8 / steps; if (vol <= 0.01) { clearInterval(fadeOutRef.current!); await soundRef.current?.pauseAsync().catch(() => {}); setIsPlaying(false); } else { await soundRef.current?.setVolumeAsync(vol).catch(() => {}); } }, interval);
  };

  const setSleepTimerMinutes = (min: number) => {
    if (sleepTimerRef.current) clearTimeout(sleepTimerRef.current);
    if (fadeOutRef.current) { clearInterval(fadeOutRef.current); fadeOutRef.current = null; }
    if (min === 0) { setSleepTimer(null); return; }
    setSleepTimer(min);
    const total = min * 60000; const fadeStart = Math.max(total - 30000, 0);
    sleepTimerRef.current = setTimeout(() => { if (fadeStart > 0) setTimeout(() => startFadeOut(30000), fadeStart); else startFadeOut(total); setSleepTimer(null); }, total);
  };

  return (
    <AudioContext.Provider value={{
      playlist, currentIndex, isPlaying, progress, duration, positionMillis, isLoading, isSyncing,
      syncDeviceMusic, loop, setLoop, shuffle, setShuffle, sleepTimer, setSleepTimerMinutes,
      favorites, isFavorite: isFav, toggleFavorite, albumArt, updateAlbumArt,
      playTrack, togglePlay, handleNext, handlePrev, seekTo, removeTrack,
    }}>
      {children}
    </AudioContext.Provider>
  );
}
export function useAudio() { return useContext(AudioContext); }