import { MoodTheme } from '../types';

export const staticColors = {
  backgroundDeep: '#050510',
  glowPrimary: '#FF6FAE',
  glowSecondary: '#D9B46B',
  textWhite: '#F8F4EE',
  textDim: '#F8F4EE88',
  glassBg: 'rgba(20, 5, 40, 0.6)',
};

export const moodThemes: Record<string, MoodTheme> = {
  IN_LOVE: { primary: '#FF6FAE', secondary: '#D9B46B', particleColor: '#FF6FAEAA', glowColor: '#FF6FAE', backgroundColor: '#2B0A3D' },
  HAPPY:   { primary: '#FFB347', secondary: '#FFCC80', particleColor: '#FFD700AA', glowColor: '#FFAA00', backgroundColor: '#1A100A' },
  SLEEPY:  { primary: '#7B68EE', secondary: '#B19CD9', particleColor: '#9B8EC4AA', glowColor: '#9370DB', backgroundColor: '#0A0A1E' },
  SAD:     { primary: '#6495ED', secondary: '#A0C4FF', particleColor: '#89CFF0AA', glowColor: '#4169E1', backgroundColor: '#0A0E1A' },
  SHY:     { primary: '#F8A5C2', secondary: '#FBC2EB', particleColor: '#FAD0C4AA', glowColor: '#FF99AA', backgroundColor: '#1A0A12' },
};