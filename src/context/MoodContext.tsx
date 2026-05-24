import React, { createContext, ReactNode, useContext, useState } from 'react';
import { moodThemes } from '../theme/colors';
import { MoodTheme } from '../types';

interface MoodContextType { mood: string; setMood: (m: string) => void; moodData: MoodTheme; }
const MoodContext = createContext<MoodContextType>({} as MoodContextType);

export function MoodProvider({ children }: { children: ReactNode }) {
  const [mood, setMood] = useState('IN_LOVE');
  return <MoodContext.Provider value={{ mood, setMood, moodData: moodThemes[mood] }}>{children}</MoodContext.Provider>;
}
export function useMood() { return useContext(MoodContext); }