import { useMusic, PRESET_SONGS } from './MusicContext';
import { motion, AnimatePresence } from 'motion/react';
import { Loader2, Sparkles, MessageSquare, Play, Pause, SkipForward, SkipBack } from 'lucide-react';
import { useState } from 'react';
import { GoogleGenAI, ThinkingLevel } from '@google/genai';

const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY });

export function MusicSidebar() {
  const { currentTrackIndex, setCurrentTrackIndex, setIsPlaying, generateMusic } = useMusic();
  const [chatOpen, setChatOpen] = useState(false);
  const [aiMessage, setAiMessage] = useState("");
  const [isAiThinking, setIsAiThinking] = useState(false);

  const handleTrackSelect = (index: number) => {
    setCurrentTrackIndex(index);
    // Auto generate when track is clicked
    generateMusic(PRESET_SONGS[index].prompt);
  };

  const askArchitect = async () => {
    if (!aiMessage.trim()) return;
    try {
      setIsAiThinking(true);
      const input = aiMessage;
      setAiMessage("");
      const response = await ai.models.generateContent({
        model: "gemini-3.1-pro-preview",
        contents: `The user says: "${input}". You are the "Sound Architect" of a futuristic neon environment. User is currently playing ${PRESET_SONGS[currentTrackIndex].title}. Provide a deep, technical, and atmospheric response about the music or the vibe. Keep it concise.`,
        config: { thinkingConfig: { thinkingLevel: ThinkingLevel.HIGH } }
      });
      setAiMessage(response.text || "Neural path blocked.");
    } catch (error) {
       console.error(error);
    } finally {
      setIsAiThinking(false);
    }
  };

  return (
    <aside className="w-[280px] border-r border-white/5 bg-black/20 p-8 flex flex-col gap-8 h-full hidden lg:flex">
      <div>
        <h3 className="text-[12px] uppercase tracking-[2px] text-text-dim mb-6 font-bold">Current Playlist</h3>
        <ul className="space-y-2">
          {PRESET_SONGS.map((track, i) => (
            <li 
              key={track.id}
              onClick={() => handleTrackSelect(i)}
              className={`p-4 rounded-lg cursor-pointer border border-transparent transition-all group ${
                currentTrackIndex === i ? 'bg-neon-purple/10 border-neon-purple/30' : 'hover:bg-white/5'
              }`}
            >
              <div className={`text-sm font-semibold mb-1 group-hover:text-neon-cyan transition-colors ${currentTrackIndex === i ? 'text-neon-cyan' : ''}`}>{track.title}</div>
              <div className="text-[11px] text-text-dim">{track.artist} • {track.duration}</div>
            </li>
          ))}
        </ul>
      </div>

      <div className="mt-auto">
        <button 
          onClick={() => setChatOpen(!chatOpen)}
          className="flex items-center gap-2 text-text-dim hover:text-neon-cyan transition-colors text-[11px] uppercase tracking-widest font-bold mb-4"
        >
          <MessageSquare size={14} />
          Consult Architect
        </button>

        <AnimatePresence>
          {chatOpen && (
            <motion.div 
              initial={{ height: 0, opacity: 0 }}
              animate={{ height: 'auto', opacity: 1 }}
              exit={{ height: 0, opacity: 0 }}
              className="overflow-hidden"
            >
              <div className="bg-zinc-900/40 p-3 rounded border border-white/5 text-[10px] text-text-dim mb-3 min-h-[40px]">
                {isAiThinking ? "Accessing frequencies..." : aiMessage || "Establish connection to continue."}
              </div>
              <div className="flex gap-2">
                <input 
                  type="text" 
                  value={aiMessage}
                  onChange={(e) => setAiMessage(e.target.value)}
                  onKeyDown={(e) => e.key === 'Enter' && askArchitect()}
                  placeholder="Neural link..."
                  className="flex-1 bg-black border border-white/10 rounded px-2 py-1 text-[10px] focus:border-neon-purple focus:outline-none"
                />
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </aside>
  );
}

export function MusicFooter() {
  const { currentTrackIndex, isPlaying, isGenerating, audioUrl, handleTogglePlay, handleNext, handlePrev, audioRef, setIsPlaying } = useMusic();
  const track = PRESET_SONGS[currentTrackIndex];

  return (
    <footer className="h-20 bg-[#0a0b0e]/90 backdrop-blur-xl border-t border-white/5 flex items-center px-10 gap-10 sticky bottom-0 z-50">
      <div className="flex items-center gap-4 w-[250px] shrink-0">
        <div className="w-12 h-12 bg-gradient-to-br from-neon-purple to-neon-pink rounded shadow-[0_0_15px_rgba(148,0,255,0.2)] flex items-center justify-center">
            {isGenerating ? <Loader2 size={20} className="animate-spin text-white" /> : <div className="w-1.5 h-1.5 rounded-full bg-white pulsate" />}
        </div>
        <div className="overflow-hidden">
          <div className="text-sm font-bold truncate">{track.title}</div>
          <div className="text-[12px] text-text-dim truncate">{track.artist}</div>
        </div>
      </div>

      <div className="flex-1 flex flex-col items-center gap-2">
        <div className="flex items-center gap-8">
          <button onClick={handlePrev} className="text-text-dim hover:text-white transition-colors">
            <SkipBack size={20} fill="currentColor" />
          </button>
          <button 
            onClick={handleTogglePlay}
            disabled={isGenerating}
            className="w-10 h-10 bg-text-main rounded-full flex items-center justify-center text-bg-deep hover:scale-105 active:scale-95 transition-transform disabled:opacity-50"
          >
            {isPlaying ? <Pause size={20} fill="currentColor" /> : <Play size={20} className="ml-0.5" fill="currentColor" />}
          </button>
          <button onClick={handleNext} className="text-text-dim hover:text-white transition-colors">
            <SkipForward size={20} fill="currentColor" />
          </button>
        </div>
        <div className="w-full max-w-[400px] h-1 bg-white/10 rounded-full relative overflow-hidden">
          <motion.div 
            initial={{ width: 0 }}
            animate={{ width: isPlaying ? '100% ' : '0%' }}
            transition={{ duration: 30, ease: "linear" }}
            className="absolute left-0 top-0 h-full bg-neon-cyan shadow-[0_0_8px_#00f2ff]"
          />
        </div>
      </div>

      <div className="w-[250px] shrink-0 flex justify-end gap-4 text-text-dim text-[11px] font-bold tracking-widest hidden md:flex">
        <span>AI SYNTH {isGenerating ? 'GEN' : 'STREAM'}</span>
        <span>{track.duration}</span>
      </div>

      {audioUrl && (
        <audio 
          ref={audioRef} 
          src={audioUrl} 
          onEnded={() => setIsPlaying(false)}
          className="hidden"
          autoPlay={isPlaying}
        />
      )}
    </footer>
  );
}
