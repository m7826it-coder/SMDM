export interface Track {
  id: string;
  name: string;
  uri: any;
  isDefault: boolean;
  artist?: string;
}

export interface MoodTheme {
  primary: string;
  secondary: string;
  particleColor: string;
  glowColor: string;
  backgroundColor: string;
}

export interface Memory {
  id: string;
  uri: string;
  caption: string;
}

export interface LoveMessage {
  id: string;
  title: string;
  content: string;
}

export interface LyricsLine {
  timeSec: number;
  line: string;
}