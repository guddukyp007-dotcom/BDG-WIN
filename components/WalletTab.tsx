
import React, { useState } from 'react';
import { Wallet, ArrowDownCircle, ArrowUpCircle, History, CreditCard, Landmark, QrCode, ChevronRight } from 'lucide-react';

interface Transaction {
  id: string;
  type: 'Deposit' | 'Withdraw' | 'Game Win' | 'Game Bet';
  amount: number;
  status: 'Success' | 'Pending' | 'Failed';
  time: string;
}

interface WalletTabProps {
  balance: number;
  onDeposit: (amount: number) => void;
}

const WalletTab: React.FC<WalletTabProps> = ({ balance, onDeposit }) => {
  const [activeSubTab, setActiveSubTab] = useState<'Main' | 'History'>('Main');
  const [history] = useState<Transaction[]>([
    { id: 'T92831', type: 'Game Win', amount: 540.00, status: 'Success', time: '14:20:05' },
    { id: 'T92830', type: 'Game Bet', amount: -200.00, status: 'Success', time: '14:18:10' },
    { id: 'T92829', type: 'Deposit', amount: 1000.00, status: 'Success', time: '12:05:22' },
  ]);

  return (
    <div className="bg-[#1a1a1a] min-h-screen pb-24">
      {/* Wallet Header */}
      <div className="bg-gradient-to-b from-[#f9bc01] to-[#c69400] p-6 rounded-b-[40px] shadow-2xl relative overflow-hidden">
        <div className="relative z-10 flex flex-col items-center">
          <div className="text-black/60 font-black text-xs uppercase tracking-widest mb-1">Total Balance</div>
          <div className="text-black font-black text-4xl mb-6">₹{balance.toFixed(2)}</div>
          
          <div className="flex w-full gap-4">
            <button 
              onClick={() => onDeposit(500)}
              className="flex-1 bg-black text-[#f9bc01] font-black py-3 rounded-2xl flex items-center justify-center gap-2 active:scale-95 transition-transform"
            >
              <ArrowDownCircle size={20} /> Deposit
            </button>
            <button className="flex-1 bg-white text-black font-black py-3 rounded-2xl flex items-center justify-center gap-2 active:scale-95 transition-transform">
              <ArrowUpCircle size={20} /> Withdraw
            </button>
          </div>
        </div>
        {/* Decorative background pattern */}
        <div className="absolute top-0 right-0 w-32 h-32 bg-white/10 rounded-full -mr-16 -mt-16"></div>
      </div>

      <div className="p-4">
        {/* Navigation */}
        <div className="flex gap-4 mb-6">
          <button 
            onClick={() => setActiveSubTab('Main')}
            className={`flex-1 py-3 rounded-xl font-bold text-sm transition-all ${activeSubTab === 'Main' ? 'bg-[#2b2b2b] text-[#f9bc01] border border-[#f9bc01]/30' : 'text-gray-500'}`}
          >
            Wallet Stats
          </button>
          <button 
            onClick={() => setActiveSubTab('History')}
            className={`flex-1 py-3 rounded-xl font-bold text-sm transition-all ${activeSubTab === 'History' ? 'bg-[#2b2b2b] text-[#f9bc01] border border-[#f9bc01]/30' : 'text-gray-500'}`}
          >
            Transaction
          </button>
        </div>

        {activeSubTab === 'Main' ? (
          <div className="space-y-4">
            <div className="grid grid-cols-2 gap-4">
              <div className="bg-[#222222] p-4 rounded-2xl border border-gray-800">
                <CreditCard className="text-blue-500 mb-2" size={24} />
                <div className="text-xs text-gray-500 font-bold uppercase">Main Wallet</div>
                <div className="text-lg font-black text-white">₹{balance.toFixed(2)}</div>
              </div>
              <div className="bg-[#222222] p-4 rounded-2xl border border-gray-800">
                <Landmark className="text-green-500 mb-2" size={24} />
                <div className="text-xs text-gray-500 font-bold uppercase">Commission</div>
                <div className="text-lg font-black text-white">₹0.00</div>
              </div>
            </div>

            <div className="bg-[#222222] rounded-2xl overflow-hidden border border-gray-800">
              <div className="p-4 border-b border-gray-800 flex items-center justify-between">
                <span className="font-bold">Payment Methods</span>
                <span className="text-[10px] text-[#f9bc01] font-bold">Add New +</span>
              </div>
              <div className="divide-y divide-gray-800">
                <div className="p-4 flex items-center justify-between group cursor-pointer">
                  <div className="flex items-center gap-3">
                    <div className="p-2 bg-blue-500/10 rounded-lg text-blue-500"><Landmark size={20} /></div>
                    <span className="text-sm font-medium text-gray-300">Bank Card</span>
                  </div>
                  <ChevronRight size={16} className="text-gray-600 group-hover:text-white" />
                </div>
                <div className="p-4 flex items-center justify-between group cursor-pointer">
                  <div className="flex items-center gap-3">
                    <div className="p-2 bg-green-500/10 rounded-lg text-green-500"><QrCode size={20} /></div>
                    <span className="text-sm font-medium text-gray-300">UPI / QR</span>
                  </div>
                  <ChevronRight size={16} className="text-gray-600 group-hover:text-white" />
                </div>
              </div>
            </div>
          </div>
        ) : (
          <div className="space-y-3">
            {history.map((tx) => (
              <div key={tx.id} className="bg-[#222222] p-4 rounded-xl border border-gray-800 flex justify-between items-center">
                <div className="flex gap-3 items-center">
                  <div className={`p-2 rounded-full ${tx.amount > 0 ? 'bg-green-500/10 text-green-500' : 'bg-red-500/10 text-red-500'}`}>
                    {tx.amount > 0 ? <ArrowDownCircle size={20} /> : <ArrowUpCircle size={20} />}
                  </div>
                  <div>
                    <div className="text-sm font-bold text-white">{tx.type}</div>
                    <div className="text-[10px] text-gray-500 uppercase">{tx.time} • {tx.id}</div>
                  </div>
                </div>
                <div className="text-right">
                  <div className={`text-sm font-black ${tx.amount > 0 ? 'text-green-500' : 'text-white'}`}>
                    {tx.amount > 0 ? '+' : ''}₹{Math.abs(tx.amount).toFixed(2)}
                  </div>
                  <div className="text-[9px] text-green-500 font-bold uppercase">{tx.status}</div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};

export default WalletTab;
