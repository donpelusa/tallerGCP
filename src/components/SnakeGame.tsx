import { useEffect, useRef, useState, useCallback } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Trophy, RefreshCcw, Play } from 'lucide-react';

interface Point {
  x: number;
  y: number;
}

const GRID_SIZE = 20;
const INITIAL_SPEED = 150;
const SPEED_INCREMENT = 2;

export default function SnakeGame() {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [snake, setSnake] = useState<Point[]>([{ x: 10, y: 10 }]);
  const [food, setFood] = useState<Point>({ x: 5, y: 5 });
  const [direction, setDirection] = useState<Point>({ x: 0, y: 0 });
  const [score, setScore] = useState(0);
  const [highScore, setHighScore] = useState(0);
  const [gameOver, setGameOver] = useState(false);
  const [isPaused, setIsPaused] = useState(true);
  const [gameStarted, setGameStarted] = useState(false);

  const generateFood = useCallback((currentSnake: Point[]) => {
    let newFood: Point;
    while (true) {
      newFood = {
        x: Math.floor(Math.random() * GRID_SIZE),
        y: Math.floor(Math.random() * GRID_SIZE),
      };
      const isOnSnake = currentSnake.some(
        (segment) => segment.x === newFood.x && segment.y === newFood.y
      );
      if (!isOnSnake) break;
    }
    return newFood;
  }, []);

  const resetGame = () => {
    setSnake([{ x: 10, y: 10 }]);
    setFood(generateFood([{ x: 10, y: 10 }]));
    setDirection({ x: 0, y: 0 });
    setScore(0);
    setGameOver(false);
    setIsPaused(false);
    setGameStarted(true);
  };

  useEffect(() => {
    const handleKeyPress = (e: KeyboardEvent) => {
      if (isPaused || gameOver) return;
      
      switch (e.key) {
        case 'ArrowUp':
          if (direction.y === 0) setDirection({ x: 0, y: -1 });
          break;
        case 'ArrowDown':
          if (direction.y === 0) setDirection({ x: 0, y: 1 });
          break;
        case 'ArrowLeft':
          if (direction.x === 0) setDirection({ x: -1, y: 0 });
          break;
        case 'ArrowRight':
          if (direction.x === 0) setDirection({ x: 1, y: 0 });
          break;
      }
    };

    window.addEventListener('keydown', handleKeyPress);
    return () => window.removeEventListener('keydown', handleKeyPress);
  }, [direction, isPaused, gameOver]);

  useEffect(() => {
    if (isPaused || gameOver || (direction.x === 0 && direction.y === 0)) return;

    const moveSnake = () => {
      setSnake((prevSnake) => {
        const head = prevSnake[0];
        const newHead = {
          x: (head.x + direction.x + GRID_SIZE) % GRID_SIZE,
          y: (head.y + direction.y + GRID_SIZE) % GRID_SIZE,
        };

        // Check collision with self
        if (prevSnake.some((segment) => segment.x === newHead.x && segment.y === newHead.y)) {
          setGameOver(true);
          return prevSnake;
        }

        const newSnake = [newHead, ...prevSnake];

        // Check food
        if (newHead.x === food.x && newHead.y === food.y) {
          setScore((s) => s + 10);
          setFood(generateFood(newSnake));
        } else {
          newSnake.pop();
        }

        return newSnake;
      });
    };

    const gameLoop = setInterval(moveSnake, Math.max(50, INITIAL_SPEED - score * SPEED_INCREMENT));
    return () => clearInterval(gameLoop);
  }, [direction, food, isPaused, gameOver, score, generateFood]);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const size = canvas.width / GRID_SIZE;

    // Clear board
    ctx.fillStyle = '#0a0a0a';
    ctx.fillRect(0, 0, canvas.width, canvas.height);

    // Draw grid lines (subtle)
    ctx.strokeStyle = '#222';
    ctx.lineWidth = 0.5;
    for (let i = 0; i <= GRID_SIZE; i++) {
        ctx.beginPath();
        ctx.moveTo(i * size, 0);
        ctx.lineTo(i * size, canvas.height);
        ctx.stroke();
        ctx.beginPath();
        ctx.moveTo(0, i * size);
        ctx.lineTo(canvas.width, i * size);
        ctx.stroke();
    }

    // Draw snake
    snake.forEach((segment, index) => {
      ctx.fillStyle = index === 0 ? '#fff' : '#00f2ff';
      ctx.shadowBlur = index === 0 ? 12 : 8;
      ctx.shadowColor = '#00f2ff';
      ctx.fillRect(segment.x * size + 1, segment.y * size + 1, size - 2, size - 2);
    });

    // Draw food
    ctx.fillStyle = '#ff00cc';
    ctx.shadowBlur = 10;
    ctx.shadowColor = '#ff00cc';
    ctx.beginPath();
    ctx.arc(
        food.x * size + size / 2,
        food.y * size + size / 2,
        size / 3,
        0,
        Math.PI * 2
    );
    ctx.fill();

    // Reset shadow for further drawing
    ctx.shadowBlur = 0;
  }, [snake, food]);

  useEffect(() => {
    if (score > highScore) {
      setHighScore(score);
    }
  }, [score, highScore]);

  return (
    <div className="flex flex-col items-center gap-6 p-4">
      <div className="flex w-full max-w-[400px] justify-between items-end mb-2">
        <div className="flex flex-col">
          <span className="text-[10px] uppercase tracking-widest text-text-dim font-bold">Current Score</span>
          <span className="text-3xl font-bold font-mono text-neon-pink">{score.toString().padStart(6, '0')}</span>
        </div>
        <div className="flex flex-col items-end">
          <span className="text-[10px] uppercase tracking-widest text-text-dim font-bold">High Score</span>
          <div className="flex items-center gap-2">
            <Trophy size={16} className="text-neon-cyan" />
            <span className="text-xl font-bold text-neon-cyan">{highScore.toString().padStart(6, '0')}</span>
          </div>
        </div>
      </div>

      <div className="relative group">
        <canvas
          ref={canvasRef}
          width={400}
          height={400}
          className="relative block bg-black border-2 border-neon-pink shadow-[0_0_20px_rgba(255,0,204,0.3),_inset_0_0_15px_rgba(255,0,204,0.1)]"
          style={{ width: '100%', maxWidth: '400px', aspectRatio: '1/1' }}
        />
        
        <AnimatePresence>
          {(!gameStarted || gameOver) && (
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="absolute inset-0 flex flex-col items-center justify-center bg-black/80 backdrop-blur-sm rounded-lg"
            >
              {gameOver ? (
                <div className="text-center mb-6">
                  <h2 className="text-4xl font-black neon-text-pink mb-2">GAME OVER</h2>
                  <p className="text-zinc-400">Final Score: {score}</p>
                </div>
              ) : (
                <h2 className="text-4xl font-black neon-text-blue mb-8">NEON SNAKE</h2>
              )}

              <button
                onClick={resetGame}
                className="flex items-center gap-2 bg-transparent border-2 border-neon-blue text-neon-blue px-8 py-3 rounded-full font-bold hover:bg-neon-blue hover:text-black transition-all duration-300 group/btn"
              >
                {gameOver ? <RefreshCcw size={20} className="group-hover/btn:rotate-180 transition-transform duration-500" /> : <Play size={20} />}
                {gameOver ? 'TRY AGAIN' : 'START MISSION'}
              </button>
              
              {!gameOver && (
                <p className="mt-8 text-xs text-zinc-500 uppercase tracking-widest animate-pulse">Use arrow keys to navigate</p>
              )}
            </motion.div>
          )}
        </AnimatePresence>
      </div>
      
      <div className="grid grid-cols-3 gap-4 w-full max-w-[400px]">
        <div className="bg-zinc-900/50 p-3 rounded-lg border border-zinc-800 flex flex-col items-center">
            <span className="text-[8px] uppercase text-zinc-500 font-bold mb-1">Speed</span>
            <span className="text-sm font-bold text-neon-blue">{Math.floor(100 - (Math.max(50, INITIAL_SPEED - score * SPEED_INCREMENT) / INITIAL_SPEED) * 100)}%</span>
        </div>
        <div className="bg-zinc-900/50 p-3 rounded-lg border border-zinc-800 flex flex-col items-center">
            <span className="text-[8px] uppercase text-zinc-500 font-bold mb-1">Difficulty</span>
            <span className="text-sm font-bold text-neon-pink">ELITE</span>
        </div>
        <div className="bg-zinc-900/50 p-3 rounded-lg border border-zinc-800 flex flex-col items-center">
            <span className="text-[8px] uppercase text-zinc-500 font-bold mb-1">Status</span>
            <span className="text-sm font-bold text-neon-green">ACTIVE</span>
        </div>
      </div>
    </div>
  );
}
