/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useState, useEffect } from 'react';
import SnakeGame from './components/SnakeGame';
import { MusicSidebar, MusicFooter } from './components/MusicPlayer';
import { MusicProvider } from './components/MusicContext';
import { motion } from 'motion/react';

export default function App() {
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
  }, []);

  if (!mounted) return null;

  return (
    <MusicProvider>
      <div className="h-screen bg-bg-deep text-text-main flex flex-col font-sans selection:bg-neon-pink/30 overflow-hidden relative">
        <div className="scanline" />

        {/* Header Bar */}
        <header className="h-[70px] px-10 flex items-center justify-between border-b border-white/5 bg-black/60 backdrop-blur-xl z-50">
          <div className="text-2xl font-black tracking-tighter flex items-center gap-2">
            <span className="text-neon-cyan drop-shadow-[0_0_10px_rgba(0,242,255,0.5)]">SYNTH</span>
            <span className="text-white">GRID</span>
          </div>
          <div className="bg-neon-cyan/10 border border-neon-cyan/30 px-3 py-1 rounded-full text-[11px] uppercase tracking-widest text-neon-cyan font-bold">
            System Active: v3.1.0-PRO
          </div>
        </header>

        {/* Main Layout Grid */}
        <div className="flex-1 flex overflow-hidden">
          {/* Left Sidebar */}
          <MusicSidebar />

          {/* Center Viewport */}
          <main className="flex-1 flex items-center justify-center p-8 relative overflow-hidden">
            <motion.div 
               initial={{ opacity: 0, scale: 0.9 }}
               animate={{ opacity: 1, scale: 1 }}
               className="w-full max-w-[600px]"
            >
              <SnakeGame />
            </motion.div>
          </main>
        </div>

        {/* Bottom Music Bar */}
        <MusicFooter />
      </div>
    </MusicProvider>
  );
}


