
import React, { useEffect, useState } from 'react';

interface Win {
  id: string;
  user: string;
  amount: number;
}

const WinningFeed: React.FC = () => {
  const [wins, setWins] = useState<Win[]>([]);

  useEffect(() => {
    const generateWin = () => ({
      id: Math.random().toString(),
      user: `839****${Math.floor(Math.random() * 900 + 100)}`,
      amount: Math.floor(Math.random() * 5000 + 100),
    });

    setWins(Array.from({ length: 6 }, generateWin));

    const interval = setInterval(() => {
      setWins(prev => [generateWin(), ...prev.slice(0, 5)]);
    }, 3000);

    return () => clearInterval(interval);
  }, []);

  return (
    <div className="bg-[#222222] rounded-2xl overflow-hidden border border-gray-800 mb-6 shadow-xl">
      <div className="p-4 border-b border-gray-800 bg-[#2b2b2b] flex items-center justify-between">
         <span className="text-xs font-black text-[#f9bc01] uppercase tracking-widest italic">Live Winning Feed</span>
         <div className="flex gap-1">
            <div className="w-1 h-1 bg-red-500 rounded-full animate-pulse"></div>
            <div className="w-1 h-1 bg-red-500 rounded-full animate-pulse delay-75"></div>
         </div>
      </div>
      <div className="divide-y divide-gray-800">
        {wins.map((win, idx) => (
          <div 
            key={win.id} 
            className={`p-3 flex items-center justify-between animate-in slide-in-from-top-4 duration-500`}
            style={{ animationDelay: `${idx * 100}ms` }}
          >
            <div className="flex items-center gap-3">
              <div className="w-8 h-8 rounded-full bg-gradient-to-tr from-gray-700 to-gray-800 flex items-center justify-center border border-gray-600">
                <img src={`https://api.dicebear.com/7.x/avataaars/svg?seed=${win.user}`} className="w-6 h-6 rounded-full" alt="avatar" />
              </div>
              <div className="text-xs font-bold text-gray-300">User {win.user}</div>
            </div>
            <div className="flex items-center gap-2">
               <span className="text-[10px] text-gray-500 font-bold uppercase">Won</span>
               <span className="text-sm font-black text-green-500">₹{win.amount.toFixed(2)}</span>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};

export default WinningFeed;
