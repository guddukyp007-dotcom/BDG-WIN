
import React, { useState, useEffect, useRef, useCallback } from 'react';
import { Plane, History, TrendingUp, Wallet, AlertCircle, Play, Timer, CheckCircle2 } from 'lucide-react';

interface AviatorGameProps {
  walletBalance: number;
  setWalletBalance: React.Dispatch<React.SetStateAction<number>>;
}

type GameState = 'WAITING' | 'FLYING' | 'CRASHED';

const AviatorGame: React.FC<AviatorGameProps> = ({ walletBalance, setWalletBalance }) => {
  const [gameState, setGameState] = useState<GameState>('WAITING');
  const [multiplier, setMultiplier] = useState(1.00);
  const [countdown, setCountdown] = useState(5);
  const [crashHistory, setCrashHistory] = useState<number[]>([]);
  
  // Betting states
  const [betAmount, setBetAmount] = useState(10);
  const [isBetted, setIsBetted] = useState(false);
  const [hasCashedOut, setHasCashedOut] = useState(false);
  const [winAmount, setWinAmount] = useState(0);

  const canvasRef = useRef<HTMLCanvasElement>(null);
  // Fix: Added undefined as initial value to satisfy TypeScript requirement for 1 argument
  const requestRef = useRef<number | undefined>(undefined);
  const startTimeRef = useRef<number>(0);
  const crashPointRef = useRef<number>(1.00);

  // Generate a random crash point
  const generateCrashPoint = () => {
    // 90% chance of crash between 1.01 and 10.00
    // 10% chance of going higher
    const r = Math.random();
    if (r < 0.05) return 1.00; // Instant crash
    if (r < 0.95) return parseFloat((1 + Math.random() * 4).toFixed(2));
    return parseFloat((5 + Math.random() * 20).toFixed(2));
  };

  const startNewRound = useCallback(() => {
    setGameState('WAITING');
    setCountdown(5);
    setMultiplier(1.00);
    setIsBetted(false);
    setHasCashedOut(false);
    setWinAmount(0);
    crashPointRef.current = generateCrashPoint();
  }, []);

  // Main game loop
  useEffect(() => {
    let timer: number;
    if (gameState === 'WAITING') {
      timer = window.setInterval(() => {
        setCountdown(prev => {
          if (prev <= 1) {
            setGameState('FLYING');
            startTimeRef.current = Date.now();
            return 0;
          }
          return prev - 1;
        });
      }, 1000);
    }

    if (gameState === 'FLYING') {
      const update = () => {
        const elapsed = (Date.now() - startTimeRef.current) / 1000;
        // Growth formula: 1.07 ^ elapsed
        const currentMult = Math.pow(1.08, elapsed);
        
        if (currentMult >= crashPointRef.current) {
          setMultiplier(crashPointRef.current);
          setGameState('CRASHED');
          setCrashHistory(prev => [crashPointRef.current, ...prev].slice(0, 10));
          setTimeout(startNewRound, 3000);
          return;
        }

        setMultiplier(parseFloat(currentMult.toFixed(2)));
        requestRef.current = requestAnimationFrame(update);
      };
      requestRef.current = requestAnimationFrame(update);
    }

    return () => {
      clearInterval(timer);
      if (requestRef.current) cancelAnimationFrame(requestRef.current);
    };
  }, [gameState, startNewRound]);

  // Canvas Animation
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const draw = () => {
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      
      if (gameState === 'FLYING') {
        const elapsed = (Date.now() - startTimeRef.current) / 1000;
        const progress = Math.min(elapsed / 10, 1); // Normalize 10 seconds to full width
        
        const x = progress * (canvas.width - 50);
        const y = canvas.height - (Math.pow(progress, 2) * (canvas.height - 50));

        // Draw path
        ctx.beginPath();
        ctx.moveTo(0, canvas.height);
        ctx.quadraticCurveTo(canvas.width / 2, canvas.height, x, y);
        ctx.strokeStyle = '#e91e63';
        ctx.lineWidth = 4;
        ctx.stroke();

        // Draw shadow under path
        ctx.lineTo(x, canvas.height);
        ctx.lineTo(0, canvas.height);
        const gradient = ctx.createLinearGradient(0, 0, 0, canvas.height);
        gradient.addColorStop(0, 'rgba(233, 30, 99, 0.2)');
        gradient.addColorStop(1, 'transparent');
        ctx.fillStyle = gradient;
        ctx.fill();

        // Draw Plane (Circle for simplicity in drawing, or use image)
        ctx.beginPath();
        ctx.arc(x, y, 8, 0, Math.PI * 2);
        ctx.fillStyle = '#fff';
        ctx.fill();
        ctx.shadowBlur = 15;
        ctx.shadowColor = '#e91e63';
      }

      if (gameState === 'CRASHED') {
        ctx.font = 'bold 24px Inter';
        ctx.fillStyle = '#ef4444';
        ctx.textAlign = 'center';
        ctx.fillText('FLEW AWAY!', canvas.width / 2, canvas.height / 2);
      }
      
      requestRef.current = requestAnimationFrame(draw);
    };

    draw();
    return () => {
      if (requestRef.current) cancelAnimationFrame(requestRef.current);
    };
  }, [gameState]);

  const handlePlaceBet = () => {
    if (gameState !== 'WAITING') return;
    if (betAmount > walletBalance) return alert('Insufficient balance');
    
    setWalletBalance(prev => prev - betAmount);
    setIsBetted(true);
  };

  const handleCashOut = () => {
    if (gameState !== 'FLYING' || !isBetted || hasCashedOut) return;

    const win = betAmount * multiplier;
    setWinAmount(win);
    setWalletBalance(prev => prev + win);
    setHasCashedOut(true);
  };

  return (
    <div className="bg-[#1a1a1a] min-h-screen pb-24 text-white">
      {/* Top Header */}
      <div className="bg-[#2b2b2b] p-4 flex items-center justify-between border-b border-gray-800">
        <div className="flex items-center gap-2">
          <Plane className="text-red-500 fill-red-500 rotate-[-45deg]" size={24} />
          <h1 className="text-xl font-black italic tracking-tighter uppercase">Aviator</h1>
        </div>
        <div className="bg-[#1a1a1a] px-3 py-1 rounded-full border border-gray-800 flex items-center gap-2">
          <Wallet size={14} className="text-yellow-500" />
          <span className="text-xs font-bold">₹{walletBalance.toFixed(2)}</span>
        </div>
      </div>

      {/* History */}
      <div className="p-2 flex gap-2 overflow-x-auto no-scrollbar bg-[#111]">
        {crashHistory.map((h, i) => (
          <div key={i} className={`px-3 py-1 rounded-full text-[10px] font-black min-w-fit ${h > 2 ? 'bg-violet-600 text-white' : 'bg-gray-800 text-blue-400'}`}>
            {h.toFixed(2)}x
          </div>
        ))}
        {crashHistory.length === 0 && <span className="text-[10px] text-gray-600 uppercase font-bold px-2">Waiting for results...</span>}
      </div>

      {/* Game Stage */}
      <div className="relative aspect-video bg-[#000] m-4 rounded-2xl overflow-hidden border border-gray-800 shadow-2xl">
        <canvas 
          ref={canvasRef} 
          width={800} 
          height={450} 
          className="w-full h-full"
        />
        
        {/* Multiplier Overlay */}
        <div className="absolute inset-0 flex flex-col items-center justify-center pointer-events-none">
          {gameState === 'WAITING' ? (
            <div className="text-center">
              <div className="text-[#f9bc01] text-xs font-black uppercase tracking-[0.2em] mb-2">Next round in</div>
              <div className="text-5xl font-black text-white">{countdown}s</div>
              <div className="mt-4 flex gap-1 justify-center">
                 <div className="w-8 h-1 bg-red-500 rounded-full animate-pulse"></div>
                 <div className="w-8 h-1 bg-red-500 rounded-full animate-pulse delay-75"></div>
              </div>
            </div>
          ) : (
            <div className={`text-6xl font-black tracking-tighter transition-colors ${gameState === 'CRASHED' ? 'text-red-500' : 'text-white'}`}>
              {multiplier.toFixed(2)}x
            </div>
          )}
        </div>

        {/* Cased Out Notification */}
        {hasCashedOut && (
          <div className="absolute top-4 left-1/2 -translate-x-1/2 bg-green-500/90 text-black font-black px-6 py-2 rounded-xl flex flex-col items-center animate-bounce shadow-xl">
             <div className="text-[10px] uppercase">Cashed Out</div>
             <div className="text-xl">₹{winAmount.toFixed(2)}</div>
          </div>
        )}
      </div>

      {/* Betting Panel */}
      <div className="p-4 grid grid-cols-1 gap-4">
        <div className="bg-[#222] rounded-3xl p-5 border border-gray-800">
           <div className="flex items-center justify-between mb-4">
              <div className="flex gap-2">
                 {[10, 50, 100, 500].map(amt => (
                   <button 
                    key={amt} 
                    onClick={() => setBetAmount(amt)}
                    className={`px-3 py-1 rounded-lg text-[10px] font-black border transition-all ${betAmount === amt ? 'bg-yellow-500 text-black border-yellow-500' : 'border-gray-700 text-gray-500'}`}
                   >
                     {amt}
                   </button>
                 ))}
              </div>
              <div className="flex items-center gap-2 text-[10px] font-bold text-gray-500">
                <TrendingUp size={12} /> Auto Bet OFF
              </div>
           </div>

           <div className="flex gap-4">
              <div className="flex-1 bg-[#1a1a1a] rounded-2xl p-3 border border-gray-800 flex flex-col">
                 <span className="text-[10px] text-gray-500 font-bold uppercase mb-1">Amount</span>
                 <input 
                  type="number" 
                  value={betAmount} 
                  onChange={(e) => setBetAmount(Math.max(1, parseInt(e.target.value) || 0))}
                  className="bg-transparent text-xl font-black outline-none w-full" 
                 />
              </div>

              {gameState === 'FLYING' && isBetted && !hasCashedOut ? (
                <button 
                  onClick={handleCashOut}
                  className="flex-[1.5] bg-gradient-to-b from-yellow-400 to-yellow-600 text-black rounded-2xl flex flex-col items-center justify-center font-black active:scale-95 transition-transform shadow-lg shadow-yellow-500/20"
                >
                  <span className="text-xs uppercase">Cash Out</span>
                  <span className="text-lg">₹{(betAmount * multiplier).toFixed(2)}</span>
                </button>
              ) : (
                <button 
                  disabled={isBetted || gameState !== 'WAITING'}
                  onClick={handlePlaceBet}
                  className={`flex-[1.5] rounded-2xl flex flex-col items-center justify-center font-black active:scale-95 transition-transform ${isBetted ? 'bg-gray-700 text-gray-500' : 'bg-green-600 text-white shadow-lg shadow-green-600/20'}`}
                >
                  {isBetted ? (
                    <>
                      <CheckCircle2 size={16} className="mb-1" />
                      <span className="text-xs uppercase">Betted</span>
                    </>
                  ) : (
                    <>
                      <span className="text-sm uppercase">Bet</span>
                      <span className="text-lg">₹{betAmount}</span>
                    </>
                  )}
                </button>
              )}
           </div>
        </div>

        {/* Info Card */}
        <div className="bg-[#222]/50 p-4 rounded-2xl flex items-center gap-3 border border-gray-800/50">
           <div className="bg-blue-500/10 p-2 rounded-lg text-blue-500">
              <AlertCircle size={20} />
           </div>
           <div>
              <div className="text-xs font-bold text-gray-300">How to play?</div>
              <p className="text-[10px] text-gray-500 leading-tight">Place your bet before the plane takes off and cash out before it flies away to win!</p>
           </div>
        </div>
      </div>
    </div>
  );
};

export default AviatorGame;
