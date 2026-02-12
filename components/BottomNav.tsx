
import React from 'react';
import { Home, LayoutGrid, Gift, User, ShieldAlert, Wallet } from 'lucide-react';
import { TabType } from '../types';

interface BottomNavProps {
  activeTab: TabType;
  onTabChange: (tab: TabType) => void;
  isAdmin?: boolean;
}

const BottomNav: React.FC<BottomNavProps> = ({ activeTab, onTabChange, isAdmin }) => {
  return (
    <div className="fixed bottom-0 left-0 right-0 max-w-md mx-auto bg-[#2b2b2b] h-20 flex items-center justify-around z-50 px-1 shadow-[0_-5px_20px_rgba(0,0,0,0.6)] border-t border-gray-800/50">
      <button onClick={() => onTabChange('Home')} className={`flex flex-col items-center flex-1 py-1 transition-all ${activeTab === 'Home' ? 'text-[#f9bc01]' : 'text-gray-500'}`}>
        <Home size={20} className={activeTab === 'Home' ? 'scale-110' : ''} />
        <span className="text-[9px] font-bold mt-1 uppercase tracking-tighter">Home</span>
      </button>
      
      <button onClick={() => onTabChange('Activity')} className={`flex flex-col items-center flex-1 py-1 transition-all ${activeTab === 'Activity' ? 'text-[#f9bc01]' : 'text-gray-500'}`}>
        <LayoutGrid size={20} className={activeTab === 'Activity' ? 'scale-110' : ''} />
        <span className="text-[9px] font-bold mt-1 uppercase tracking-tighter">Activity</span>
      </button>

      {/* Center Circle Button */}
      <div className="relative -top-4 flex flex-col items-center group cursor-pointer w-16" onClick={() => onTabChange('Promotion')}>
        <div className="w-14 h-14 bg-gradient-to-b from-[#f9bc01] to-[#c69400] rounded-full flex items-center justify-center border-[4px] border-[#2b2b2b] shadow-2xl group-active:scale-90 transition-transform">
          <Gift size={24} className="text-white" />
        </div>
      </div>

      <button onClick={() => onTabChange('Wallet')} className={`flex flex-col items-center flex-1 py-1 transition-all ${activeTab === 'Wallet' ? 'text-[#f9bc01]' : 'text-gray-500'}`}>
        <Wallet size={20} className={activeTab === 'Wallet' ? 'scale-110' : ''} />
        <span className="text-[9px] font-bold mt-1 uppercase tracking-tighter">Wallet</span>
      </button>

      {isAdmin ? (
        <button onClick={() => onTabChange('Admin')} className={`flex flex-col items-center flex-1 py-1 transition-all ${activeTab === 'Admin' ? 'text-red-500' : 'text-gray-500'}`}>
          <ShieldAlert size={20} className={activeTab === 'Admin' ? 'scale-110' : ''} />
          <span className="text-[9px] font-bold mt-1 uppercase tracking-tighter">Admin</span>
        </button>
      ) : (
        <button onClick={() => onTabChange('Account')} className={`flex flex-col items-center flex-1 py-1 transition-all ${activeTab === 'Account' ? 'text-[#f9bc01]' : 'text-gray-500'}`}>
          <User size={20} className={activeTab === 'Account' ? 'scale-110' : ''} />
          <span className="text-[9px] font-bold mt-1 uppercase tracking-tighter">Account</span>
        </button>
      )}
    </div>
  );
};

export default BottomNav;
