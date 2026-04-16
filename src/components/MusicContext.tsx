import React, { createContext, useContext, useState, useRef } from 'react';
import { GoogleGenAI } from '@google/genai';

const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY });

export const PRESET_SONGS = [
  { id: 1, title: "Synthetic Dreams", artist: "AI Orchestrator", duration: "03:42", prompt: "Fast paced industrial cyberpunk techno beats with heavy bass and glitchy synths" },
  { id: 2, title: "Neon Horizon", artist: "Cyber Core", duration: "04:15", prompt: "Atmospheric dreamy synthwave with lush 80s pads and smooth electronic drums" },
  { id: 3, title: "Voltage Pulse", artist: "Static Flow", duration: "02:58", prompt: "Experimental glitch hop with complex rhythms and hyper-processed vocal chops" },
];

interface MusicContextType {
  currentTrackIndex: number;
  setCurrentTrackIndex: (index: number) => void;
  isPlaying: boolean;
  setIsPlaying: (playing: boolean) => void;
  isGenerating: boolean;
  audioUrl: string | null;
  statusMessage: string;
  generateMusic: (prompt: string) => Promise<void>;
  handleTogglePlay: () => void;
  handleNext: () => void;
  handlePrev: () => void;
  audioRef: React.RefObject<HTMLAudioElement>;
}

const MusicContext = createContext<MusicContextType | undefined>(undefined);

export function MusicProvider({ children }: { children: React.ReactNode }) {
  const [currentTrackIndex, setCurrentTrackIndex] = useState(0);
  const [isPlaying, setIsPlaying] = useState(false);
  const [isGenerating, setIsGenerating] = useState(false);
  const [audioUrl, setAudioUrl] = useState<string | null>(null);
  const [statusMessage, setStatusMessage] = useState("");
  const audioRef = useRef<HTMLAudioElement>(null);

  const currentTrack = PRESET_SONGS[currentTrackIndex];

  const generateMusic = async (prompt: string) => {
    try {
      setIsGenerating(true);
      setIsPlaying(false);
      setStatusMessage("ARCHITECTING...");
      
      const response = await ai.models.generateContentStream({
        model: "lyria-3-clip-preview",
        contents: prompt,
      });

      let audioBase64 = "";
      let mimeType = "audio/wav";

      for await (const chunk of response) {
        const parts = chunk.candidates?.[0]?.content?.parts;
        if (!parts) continue;
        for (const part of parts) {
          if (part.inlineData?.data) {
            if (!audioBase64 && part.inlineData.mimeType) {
              mimeType = part.inlineData.mimeType;
            }
            audioBase64 += part.inlineData.data;
          }
        }
      }

      if (audioBase64) {
        const binary = atob(audioBase64);
        const bytes = new Uint8Array(binary.length);
        for (let i = 0; i < binary.length; i++) {
          bytes[i] = binary.charCodeAt(i);
        }
        const blob = new Blob([bytes], { type: mimeType });
        const url = URL.createObjectURL(blob);
        setAudioUrl(url);
        setIsPlaying(true);
      }
    } catch (error) {
      console.error("Music generation failed:", error);
      setStatusMessage("ERROR");
    } finally {
      setIsGenerating(false);
      setStatusMessage("");
    }
  };

  const handleTogglePlay = () => {
    if (!audioUrl && !isGenerating) {
      generateMusic(currentTrack.prompt);
    } else if (audioRef.current) {
      if (isPlaying) {
        audioRef.current.pause();
      } else {
        audioRef.current.play();
      }
      setIsPlaying(!isPlaying);
    }
  };

  const handleNext = () => {
    const nextIndex = (currentTrackIndex + 1) % PRESET_SONGS.length;
    setCurrentTrackIndex(nextIndex);
    setAudioUrl(null);
    generateMusic(PRESET_SONGS[nextIndex].prompt);
  };

  const handlePrev = () => {
    const prevIndex = (currentTrackIndex - 1 + PRESET_SONGS.length) % PRESET_SONGS.length;
    setCurrentTrackIndex(prevIndex);
    setAudioUrl(null);
    generateMusic(PRESET_SONGS[prevIndex].prompt);
  };

  return (
    <MusicContext.Provider value={{
      currentTrackIndex,
      setCurrentTrackIndex,
      isPlaying,
      setIsPlaying,
      isGenerating,
      audioUrl,
      statusMessage,
      generateMusic,
      handleTogglePlay,
      handleNext,
      handlePrev,
      audioRef
    }}>
      {children}
    </MusicContext.Provider>
  );
}

export function useMusic() {
  const context = useContext(MusicContext);
  if (context === undefined) {
    throw new Error('useMusic must be used within a MusicProvider');
  }
  return context;
}
