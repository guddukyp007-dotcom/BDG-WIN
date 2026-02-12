
import React, { useState, useEffect, useCallback, useMemo, useRef } from 'react';
import { Clock, Volume2, ChevronRight, BrainCircuit, Sparkles, History, List, Minus, Plus, Wallet, Info, CheckCircle2, XCircle, Timer, BarChart3, TrendingUp, Trophy, Hash, Layers, AlertCircle, Loader2 } from 'lucide-react';
import { 
  BarChart, 
  Bar, 
  XAxis, 
  YAxis, 
  CartesianGrid, 
  Tooltip, 
  ResponsiveContainer, 
  LineChart, 
  Line,
  Cell
} from 'recharts';
import { GameRecord } from '../types';
import { getGameStrategy } from '../services/geminiService';

interface UserBet {
  id: string;
  period: string;
  amount: number;
  selection: string;
  status: 'Win' | 'Loss' | 'Pending';
  payout?: number;
  time: string;
}

interface WinGoGameProps {
  walletBalance: number;
  setWalletBalance: React.Dispatch<React.SetStateAction<number>>;
}

const WinGoGame: React.FC<WinGoGameProps> = ({ walletBalance, setWalletBalance }) => {
  const [timeLeft, setTimeLeft] = useState(30);
  const [activeTab, setActiveTab] = useState<'Game' | 'Chart' | 'History'>('Game');
  const [activeMode, setActiveMode] = useState<'30sec' | '1min' | '3min' | '5min'>('30sec');
  const [records, setRecords] = useState<GameRecord[]>([]);
  const [userBets, setUserBets] = useState<UserBet[]>([]);
  const [aiAdvice, setAiAdvice] = useState<string | null>(null);
  const [isAiLoading, setIsAiLoading] = useState(false);
  const [showWinPopup, setShowWinPopup] = useState<{ amount: number } | null>(null);
  const [showBetConfirm, setShowBetConfirm] = useState(false);
  const [isPlacingBet, setIsPlacingBet] = useState(false);
  const [toast, setToast] = useState<{ message: string, type: 'success' | 'error' } | null>(null);
  
  // Betting state
  const [betAmount, setBetAmount] = useState<number>(10); 
  const [multiplier, setMultiplier] = useState<number>(1); 
  const [currentSelection, setCurrentSelection] = useState<string | null>(null);

  const audioCtxRef = useRef<AudioContext | null>(null);

  const playSound = (freq: number, type: OscillatorType = 'sine', duration = 0.1) => {
    try {
      if (!audioCtxRef.current) audioCtxRef.current = new (window.AudioContext || (window as any).webkitAudioContext)();
      const osc = audioCtxRef.current.createOscillator();
      const gain = audioCtxRef.current.createGain();
      osc.type = type;
      osc.frequency.setValueAtTime(freq, audioCtxRef.current.currentTime);
      gain.gain.setValueAtTime(0.05, audioCtxRef.current.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.001, audioCtxRef.current.currentTime + duration);
      osc.connect(gain);
      gain.connect(audioCtxRef.current.destination);
      osc.start();
      osc.stop(audioCtxRef.current.currentTime + duration);
    } catch (e) {}
  };

  const showToast = (message: string, type: 'success' | 'error' = 'success') => {
    setToast({ message, type });
    setTimeout(() => setToast(null), 3000);
  };

  useEffect(() => {
    const initial = Array.from({ length: 50 }, (_, i) => {
      const num = Math.floor(Math.random() * 10);
      return {
        period: `20260212100050${823 - i}`,
        number: num,
        bigSmall: num >= 5 ? 'Big' : 'Small',
        color: num === 0 ? 'Red-Violet' : num === 5 ? 'Green-Violet' : num % 2 === 0 ? 'Red' : 'Green'
      };
    }) as GameRecord[];
    setRecords(initial);
  }, []);

  // RESOLUTION LOGIC - Triggered whenever records update
  useEffect(() => {
    if (records.length === 0) return;
    const latestRecord = records[0];
    const latestPeriod = latestRecord.period;

    setUserBets(prev => {
      let totalWinAmount = 0;
      let stateChanged = false;

      const updated = prev.map(bet => {
        // Only process pending bets for the period that just arrived
        if (bet.status !== 'Pending' || bet.period !== latestPeriod) return bet;
        
        stateChanged = true;
        let isWin = false;
        
        // 1. Big/Small Logic (Strict string comparison)
        if (bet.selection === 'Big' || bet.selection === 'Small') {
          isWin = bet.selection === latestRecord.bigSmall;
        } 
        // 2. Color Logic
        else if (['Red', 'Green', 'Violet'].includes(bet.selection)) {
          if (bet.selection === 'Violet') isWin = latestRecord.color.includes('Violet');
          else isWin = latestRecord.color.includes(bet.selection);
        }
        // 3. Number Logic
        else if (!isNaN(Number(bet.selection))) {
          isWin = Number(bet.selection) === latestRecord.number;
        }

        const multiplierVal = !isNaN(Number(bet.selection)) ? 9 : (bet.selection === 'Violet' ? 4.5 : 2);
        const payout = isWin ? bet.amount * multiplierVal : 0;
        
        if (isWin) totalWinAmount += payout;

        return {
          ...bet,
          status: isWin ? 'Win' : 'Loss',
          payout: payout
        } as UserBet;
      });

      if (stateChanged) {
        if (totalWinAmount > 0) {
          setWalletBalance(curr => curr + totalWinAmount);
          playSound(880, 'triangle', 0.3);
          setShowWinPopup({ amount: totalWinAmount });
          setTimeout(() => setShowWinPopup(null), 4000);
        } else {
          playSound(220, 'sine', 0.2);
        }
        return updated;
      }
      return prev;
    });
  }, [records, setWalletBalance]);

  // Timer logic
  useEffect(() => {
    const timer = setInterval(() => {
      setTimeLeft((prev) => {
        if (prev <= 5 && prev > 1) {
          playSound(440);
        }
        if (prev <= 1) {
          const lastPeriod = records[0]?.period || "20260212100050823";
          const newPeriodNum = parseInt(lastPeriod) + 1;
          
          let num = Math.floor(Math.random() * 10);
          const forcedResult = localStorage.getItem('bdg_next_result');
          if (forcedResult !== null) {
            num = parseInt(forcedResult);
            localStorage.removeItem('bdg_next_result'); 
          }

          const newRecord: GameRecord = {
            period: newPeriodNum.toString(),
            number: num,
            bigSmall: num >= 5 ? 'Big' : 'Small',
            color: num === 0 ? 'Red-Violet' : num === 5 ? 'Green-Violet' : num % 2 === 0 ? 'Red' : 'Green'
          };
          
          setRecords(prevRec => [newRecord, ...prevRec.slice(0, 49)]);
          return activeMode === '30sec' ? 30 : 60;
        }
        return prev - 1;
      });
    }, 1000);
    return () => clearInterval(timer);
  }, [records, activeMode]);

  const handleAiConsultation = async () => {
    setIsAiLoading(true);
    const advice = await getGameStrategy(records);
    setAiAdvice(advice);
    setIsAiLoading(false);
  };

  const handlePlaceBetRequest = () => {
    if (timeLeft <= 5) return showToast('Betting is locked for this period', 'error');
    if (!currentSelection) return showToast('Please select a color, number, or category', 'error');
    
    const total = betAmount * multiplier;
    if (total > walletBalance) return showToast('Insufficient balance!', 'error');
    
    setShowBetConfirm(true);
  };

  const confirmBetPlacement = () => {
    setIsPlacingBet(true);
    
    setTimeout(() => {
      const total = betAmount * multiplier;
      // Target the NEXT period
      const nextPeriod = (parseInt(records[0]?.period || '0') + 1).toString();
      
      const newBet: UserBet = {
        id: Math.random().toString(36).substr(2, 9),
        period: nextPeriod,
        amount: total,
        selection: currentSelection!,
        status: 'Pending',
        time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit' })
      };

      setWalletBalance(curr => curr - total);
      setUserBets(prev => [newBet, ...prev]);
      
      setIsPlacingBet(false);
      setShowBetConfirm(false);
      showToast(`Bet placed successfully on ${currentSelection}!`);
      playSound(660, 'sine', 0.05);
    }, 300);
  };

  const getColorForNum = (n: number) => {
    if (n === 0) return 'bg-gradient-to-tr from-red-500 to-violet-500';
    if (n === 5) return 'bg-gradient-to-tr from-green-500 to-violet-500';
    return n % 2 === 0 ? 'bg-red-500' : 'bg-green-500';
  };

  const getDotColor = (n: number | string) => {
    if (typeof n === 'string') {
        if (n.includes('Red') && n.includes('Violet')) return 'bg-gradient-to-tr from-red-500 to-violet-500';
        if (n.includes('Green') && n.includes('Violet')) return 'bg-gradient-to-tr from-green-500 to-violet-500';
        if (n === 'Red') return 'bg-red-500';
        if (n === 'Green') return 'bg-green-500';
        if (n === 'Violet') return 'bg-violet-500';
        if (n === 'Big') return 'bg-yellow-500';
        if (n === 'Small') return 'bg-blue-500';
        return 'bg-gray-500';
    }
    if (n === 0) return 'bg-gradient-to-tr from-red-500 to-violet-500';
    if (n === 5) return 'bg-gradient-to-tr from-green-500 to-violet-500';
    return n % 2 === 0 ? 'bg-red-500' : 'bg-green-500';
  };

  const stats = useMemo(() => {
    const total = records.length || 1;
    const bigs = records.filter(r => r.bigSmall === 'Big').length;
    const smalls = records.filter(r => r.bigSmall === 'Small').length;
    return {
      bigRate: Math.round((bigs / total) * 100),
      smallRate: Math.round((smalls / total) * 100),
      greenRate: Math.round((records.filter(r => r.color.includes('Green')).length / total) * 100),
      redRate: Math.round((records.filter(r => r.color.includes('Red')).length / total) * 100),
    };
  }, [records]);

  const chartData = useMemo(() => {
    const frequency: { [key: number]: number } = {};
    for (let i = 0; i <= 9; i++) frequency[i] = 0;
    records.forEach(rec => frequency[rec.number]++);
    return Object.keys(frequency).map(key => ({
      name: key, count: frequency[parseInt(key)], color: parseInt(key) % 2 === 0 ? '#ef4444' : '#10b981'
    }));
  }, [records]);

  return (
    <div className="pb-24 bg-[#1a1a1a] relative">
      {/* Notifications */}
      {toast && (
        <div className={`fixed top-20 left-1/2 -translate-x-1/2 z-[200] px-6 py-3 rounded-2xl font-black text-sm shadow-2xl flex items-center gap-3 animate-in slide-in-from-top-4 ${toast.type === 'success' ? 'bg-green-600 text-white' : 'bg-red-600 text-white'}`}>
           {toast.type === 'success' ? <CheckCircle2 size={18} /> : <AlertCircle size={18} />}
           {toast.message}
        </div>
      )}

      {/* Win Animation */}
      {showWinPopup && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center bg-black/80 backdrop-blur-sm animate-in fade-in duration-300">
           <div className="text-center animate-bounce">
              <div className="w-32 h-32 bg-[#f9bc01] rounded-full mx-auto flex items-center justify-center shadow-[0_0_50px_rgba(249,188,1,0.5)] mb-4">
                 <Trophy size={64} className="text-black" />
              </div>
              <h2 className="text-4xl font-black text-[#f9bc01] italic uppercase">CONGRATULATIONS!</h2>
              <div className="text-6xl font-black text-white mt-2">₹{showWinPopup.amount.toFixed(2)}</div>
           </div>
        </div>
      )}

      {/* Confirmation Modal */}
      {showBetConfirm && (
        <div className="fixed inset-0 z-[110] flex items-center justify-center bg-black/90 p-6 backdrop-blur-md animate-in fade-in zoom-in duration-200">
          <div className="bg-[#222222] w-full max-w-xs rounded-3xl border border-gray-800 p-6 shadow-2xl">
            <h3 className="text-lg font-black text-[#f9bc01] uppercase italic mb-4">Confirm Your Bet</h3>
            <div className="space-y-4 mb-8">
              <div className="flex justify-between items-center bg-black/30 p-3 rounded-xl">
                <span className="text-[10px] text-gray-500 font-bold uppercase">Selection</span>
                <span className="text-white font-black">{currentSelection}</span>
              </div>
              <div className="flex justify-between items-center bg-yellow-500/10 p-4 rounded-xl border border-yellow-500/20">
                <span className="text-xs text-yellow-500 font-bold uppercase">Total Amount</span>
                <span className="text-xl font-black text-[#f9bc01]">₹{(betAmount * multiplier).toFixed(2)}</span>
              </div>
            </div>
            <div className="flex gap-4">
              <button disabled={isPlacingBet} onClick={() => setShowBetConfirm(false)} className="flex-1 py-3 rounded-xl bg-gray-800 text-gray-400 font-bold">Cancel</button>
              <button disabled={isPlacingBet} onClick={confirmBetPlacement} className="flex-1 py-3 rounded-xl bg-[#f9bc01] text-black font-black uppercase">
                {isPlacingBet ? <Loader2 size={16} className="animate-spin mx-auto" /> : 'Confirm'}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Wallet */}
      <div className="p-4">
        <div className="bg-[#2b2b2b] rounded-2xl p-6 text-center shadow-lg border border-gray-800">
          <div className="text-3xl font-bold text-white mb-1">₹{walletBalance.toFixed(2)}</div>
          <div className="flex items-center justify-center gap-2 text-gray-400 text-sm mb-6">
            <Wallet size={16} className="text-yellow-500" />
            <span>Game Balance</span>
          </div>
          <div className="flex gap-4">
            <button className="flex-1 bg-red-500 text-white font-bold py-3 rounded-full">Withdraw</button>
            <button className="flex-1 bg-green-500 text-white font-bold py-3 rounded-full">Deposit</button>
          </div>
        </div>
      </div>

      {/* Timer Section */}
      <div className="px-4 mb-6 flex justify-between items-start">
        <div className="flex-1">
          <div className="text-yellow-500 font-black text-sm mb-3 italic uppercase tracking-tighter">WinGo {activeMode}</div>
          <div className="flex gap-2">
            {records.slice(0, 5).map((rec, idx) => (
               <div key={idx} className={`w-7 h-7 rounded-full flex items-center justify-center text-white font-black text-xs border border-white/10 ${getColorForNum(rec.number)} ${idx === 0 ? 'ring-2 ring-yellow-500' : 'opacity-60'}`}>
                 {rec.number}
               </div>
            ))}
          </div>
        </div>
        <div className="text-right">
          <div className="text-yellow-500 text-[10px] font-black uppercase mb-1 tracking-widest">Time left</div>
          <div className="flex gap-1.5 justify-end mb-2">
            <div className={`bg-[#222222] w-7 h-9 rounded-lg flex items-center justify-center text-xl font-black ${timeLeft <= 5 ? 'text-red-500' : 'text-white'}`}>
              {Math.floor(timeLeft / 10)}
            </div>
            <div className={`bg-[#222222] w-7 h-9 rounded-lg flex items-center justify-center text-xl font-black ${timeLeft <= 5 ? 'text-red-500' : 'text-white'}`}>
              {timeLeft % 10}
            </div>
          </div>
          <div className="text-yellow-600 font-mono text-[10px]">{records[0]?.period}</div>
        </div>
      </div>

      {/* Betting Controls */}
      <div className="px-4">
        <div className="bg-[#222222] rounded-2xl p-4 border border-gray-800 shadow-xl">
          <div className="grid grid-cols-3 gap-3 mb-6">
            <button onClick={() => setCurrentSelection('Green')} className={`h-12 rounded-lg bg-green-600 text-white font-black uppercase tracking-tighter ${currentSelection === 'Green' ? 'ring-4 ring-white/50 border-2 border-white' : ''}`}>Green</button>
            <button onClick={() => setCurrentSelection('Violet')} className={`h-12 rounded-lg bg-violet-600 text-white font-black uppercase tracking-tighter ${currentSelection === 'Violet' ? 'ring-4 ring-white/50 border-2 border-white' : ''}`}>Violet</button>
            <button onClick={() => setCurrentSelection('Red')} className={`h-12 rounded-lg bg-red-600 text-white font-black uppercase tracking-tighter ${currentSelection === 'Red' ? 'ring-4 ring-white/50 border-2 border-white' : ''}`}>Red</button>
          </div>

          <div className="grid grid-cols-5 gap-y-4 gap-x-3 mb-6 bg-black/20 p-4 rounded-xl">
            {[0, 1, 2, 3, 4, 5, 6, 7, 8, 9].map((num) => (
              <button
                key={num}
                onClick={() => setCurrentSelection(num.toString())}
                className={`w-12 h-12 rounded-full flex items-center justify-center text-xl font-black text-white border-2 border-white/10 ${getColorForNum(num)} ${currentSelection === num.toString() ? 'ring-4 ring-white/50 scale-105' : ''}`}
              >
                {num}
              </button>
            ))}
          </div>

          <div className="grid grid-cols-2 gap-3 mb-4">
            <button onClick={() => setCurrentSelection('Big')} className={`h-12 rounded-lg bg-yellow-600 text-white font-black text-lg uppercase ${currentSelection === 'Big' ? 'ring-4 ring-white/50 border-2 border-white shadow-lg' : ''}`}>Big</button>
            <button onClick={() => setCurrentSelection('Small')} className={`h-12 rounded-lg bg-blue-600 text-white font-black text-lg uppercase ${currentSelection === 'Small' ? 'ring-4 ring-white/50 border-2 border-white shadow-lg' : ''}`}>Small</button>
          </div>

          <div className="space-y-4 mb-6">
             <div className="flex items-center justify-between">
                <span className="text-[10px] text-gray-500 font-bold uppercase">Unit Amount</span>
                <div className="flex gap-2">
                   {[10, 100, 1000].map(amt => (
                     <button key={amt} onClick={() => setBetAmount(amt)} className={`px-3 py-1.5 rounded-md text-[11px] font-black ${betAmount === amt ? 'bg-yellow-500 text-black' : 'bg-black text-gray-500 border border-gray-800'}`}>₹{amt}</button>
                   ))}
                </div>
             </div>
             <div className="flex items-center justify-between">
                <span className="text-[10px] text-gray-500 font-bold uppercase">Multiplier</span>
                <div className="flex items-center gap-1.5 overflow-x-auto no-scrollbar py-1">
                   <button onClick={() => setMultiplier(prev => Math.max(1, prev - 1))} className="w-8 h-8 rounded-md bg-black border border-gray-800 text-gray-400 flex items-center justify-center"><Minus size={14} /></button>
                   {[1, 5, 10, 50].map(x => (
                     <button key={x} onClick={() => setMultiplier(x)} className={`px-3 py-1.5 rounded-md text-[11px] font-black ${multiplier === x ? 'bg-green-600 text-white' : 'bg-black text-gray-500 border border-gray-800'}`}>X{x}</button>
                   ))}
                   <button onClick={() => setMultiplier(prev => prev + 1)} className="w-8 h-8 rounded-md bg-black border border-gray-800 text-gray-400 flex items-center justify-center"><Plus size={14} /></button>
                </div>
             </div>
          </div>

          <button 
            onClick={handlePlaceBetRequest}
            className={`w-full h-16 text-black font-black text-xl rounded-2xl shadow-xl flex flex-col items-center justify-center leading-tight mb-4 ${timeLeft <= 5 ? 'bg-gray-700 text-gray-400 cursor-not-allowed' : 'bg-gradient-to-r from-yellow-500 to-yellow-600 active:scale-[0.98]'}`}
          >
            <span className="text-[10px] opacity-70 font-black uppercase tracking-widest mb-1">
              {timeLeft <= 5 ? 'LOCKED' : 'Bet Now'}
            </span>
            <span>{timeLeft <= 5 ? 'WAIT FOR NEXT' : `PLACE BET ₹${(betAmount * multiplier).toFixed(2)}`}</span>
          </button>

          <button onClick={handleAiConsultation} disabled={isAiLoading} className="w-full h-12 bg-[#2b2b2b] border border-[#f9bc01]/30 text-[#f9bc01] rounded-xl flex items-center justify-center gap-2 font-black uppercase tracking-tighter disabled:opacity-50">
            {isAiLoading ? <Loader2 size={18} className="animate-spin" /> : <><BrainCircuit size={18} /> Consult AI Analyst</>}
          </button>
        </div>
      </div>

      {/* Tabs */}
      <div className="mt-8 px-4">
        <div className="flex bg-[#222222] rounded-2xl p-1.5 mb-6 border border-gray-800/50">
          <button onClick={() => setActiveTab('Game')} className={`flex-1 py-3 text-xs font-black uppercase rounded-xl transition-all ${activeTab === 'Game' ? 'bg-[#f9bc01] text-black shadow-lg' : 'text-gray-500'}`}>History</button>
          <button onClick={() => setActiveTab('History')} className={`flex-1 py-3 text-xs font-black uppercase rounded-xl transition-all ${activeTab === 'History' ? 'bg-[#f9bc01] text-black shadow-lg' : 'text-gray-500'}`}>My Bets</button>
        </div>

        {activeTab === 'History' ? (
          <div className="space-y-4">
            {userBets.length > 0 ? userBets.map((bet) => (
              <div key={bet.id} className="bg-[#222222] rounded-xl p-4 border border-gray-800 shadow-lg">
                <div className="flex justify-between items-start">
                  <div>
                    <div className="text-[10px] text-gray-500 font-bold uppercase">Period: {bet.period}</div>
                    <div className="flex items-center gap-2 mt-1">
                      <span className={`w-3 h-3 rounded-full ${getDotColor(bet.selection)}`}></span>
                      <span className="text-white font-black">₹{bet.amount.toFixed(2)}</span>
                    </div>
                  </div>
                  <div className="text-right">
                    {bet.status === 'Pending' ? <div className="text-yellow-500 text-xs font-black animate-pulse">Pending...</div> : (
                      <div className={`font-black text-sm ${bet.status === 'Win' ? 'text-green-500' : 'text-red-500'}`}>
                        {bet.status === 'Win' ? `+₹${bet.payout?.toFixed(2)}` : 'Loss'}
                      </div>
                    )}
                  </div>
                </div>
              </div>
            )) : <div className="text-center p-12 text-gray-600 font-black uppercase italic">No history found</div>}
          </div>
        ) : (
          <div className="bg-[#222222] rounded-2xl overflow-hidden border border-gray-800">
            <table className="w-full text-[11px] text-center">
              <thead className="bg-[#2b2b2b] text-white/50">
                <tr>
                  <th className="py-4 border-r border-gray-800">Period</th>
                  <th className="py-4 border-r border-gray-800">Number</th>
                  <th className="py-4 border-r border-gray-800">BS</th>
                  <th className="py-4">Color</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-800">
                {records.map((rec) => (
                  <tr key={rec.period} className="hover:bg-[#2b2b2b] transition-colors">
                    <td className="py-4 font-mono text-gray-400 border-r border-gray-800">{rec.period}</td>
                    <td className="py-4 border-r border-gray-800"><span className={`text-xl font-black ${rec.number % 2 === 0 ? 'text-red-500' : 'text-green-500'}`}>{rec.number}</span></td>
                    <td className="py-4 font-black text-gray-400 border-r border-gray-800">{rec.bigSmall}</td>
                    <td className="py-4 flex justify-center"><div className={`w-3 h-3 rounded-full ${getDotColor(rec.number)}`}></div></td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
};

export default WinGoGame;
