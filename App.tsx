
import React, { useState, useEffect } from 'react';
import { TabType, GameType, RegisteredUser } from './types';
import BottomNav from './components/BottomNav';
import WinGoGame from './components/WinGoGame';
import AviatorGame from './components/AviatorGame';
import Login from './components/Login';
import WalletTab from './components/WalletTab';
import WinningFeed from './components/WinningFeed';
import AdminPanel from './components/AdminPanel';
import { 
  Mail, 
  Download, 
  Volume2, 
  Trophy,
  Dices,
  Monitor,
  Castle,
  Zap,
  Gift,
  Disc,
  ChevronRight,
  User,
  ShieldCheck,
  HelpCircle,
  LogOut,
  Gamepad2,
  ShieldAlert,
  Plane
} from 'lucide-react';

const CategoryCard = ({ title, icon, onClick, active }: { title: string, icon: React.ReactNode, onClick?: () => void, active?: boolean }) => (
  <div 
    onClick={onClick}
    className={`rounded-xl p-2 flex flex-col items-center justify-center gap-1 cursor-pointer active:scale-95 transition-all shadow-sm h-24 ${active ? 'bg-[#f9bc01]' : 'bg-[#f2d8a7]'}`}
  >
    <div className="text-gray-800">
      {icon}
    </div>
    <span className="text-gray-900 font-bold text-[10px] uppercase tracking-tighter">{title}</span>
  </div>
);

const LotterySectionCard = ({ title, subtitle, desc, icon, onClick, color = 'from-[#f2d8a7] to-[#e6c17d]' }: { title: string, subtitle: string, desc: string, icon: React.ReactNode, onClick?: () => void, color?: string }) => (
  <div 
    onClick={onClick}
    className={`bg-gradient-to-r ${color} rounded-3xl p-5 mb-4 flex justify-between items-center cursor-pointer active:scale-[0.98] transition-all shadow-md relative overflow-hidden group`}
  >
    <div className="z-10">
      <h3 className="text-gray-900 font-black text-xl italic">{title}</h3>
      <p className="text-gray-800 text-[10px] font-bold mt-1 uppercase opacity-80">{subtitle}</p>
      <p className="text-gray-700 text-[10px] mt-0.5">{desc}</p>
    </div>
    <div className="z-10 group-hover:scale-110 transition-transform">
      {icon}
    </div>
    <div className="absolute -right-4 -bottom-4 w-24 h-24 bg-white/10 rounded-full"></div>
  </div>
);

const App: React.FC = () => {
  const [isLoggedIn, setIsLoggedIn] = useState(false);
  const [activeTab, setActiveTab] = useState<TabType>('Home');
  const [currentGame, setCurrentGame] = useState<GameType | null>(null);
  const [currentUser, setCurrentUser] = useState<RegisteredUser | null>(null);
  const [balance, setBalance] = useState(0);

  // Load balance on user change
  useEffect(() => {
    if (currentUser) {
      setBalance(currentUser.balance);
    }
  }, [currentUser]);

  // Sync balance to local storage for persistence
  useEffect(() => {
    if (currentUser) {
      const users: RegisteredUser[] = JSON.parse(localStorage.getItem('bdg_users') || '[]');
      const updated = users.map(u => u.phone === currentUser.phone ? { ...u, balance } : u);
      localStorage.setItem('bdg_users', JSON.stringify(updated));
    }
  }, [balance, currentUser]);

  const handleLogin = (user: RegisteredUser) => {
    setCurrentUser(user);
    setBalance(user.balance);
    setIsLoggedIn(true);
    setActiveTab('Home');
  };

  const handleLogout = () => {
    setIsLoggedIn(false);
    setCurrentUser(null);
    setCurrentGame(null);
    setActiveTab('Home');
  };

  const handleDeposit = (amount: number) => {
    setBalance(prev => prev + amount);
  };

  // MUST OPEN LOGIN PAGE IF NOT LOGGED IN
  if (!isLoggedIn) {
    return (
      <div className="max-w-md mx-auto min-h-screen bg-[#1a1a1a] shadow-2xl">
        <Login onLogin={handleLogin} />
      </div>
    );
  }

  const renderHome = () => (
    <div className="pb-24 bg-[#1a1a1a] relative">
      <div className="flex items-center justify-between p-4 bg-[#1a1a1a] sticky top-0 z-50">
        <div className="text-[#f9bc01] font-black text-xl tracking-tighter italic border-y border-[#f9bc01] px-2 leading-none py-1">
          BDG WIN
        </div>
        <div className="flex gap-4 text-[#f9bc01]">
          <Mail size={22} />
          <Download size={22} />
        </div>
      </div>

      <div className="px-4 mb-4">
        <div className="relative rounded-2xl overflow-hidden aspect-[16/7] shadow-lg bg-[#222]">
          <img 
            src="https://ossimg.bdg123456.com/BDGWin/banner/Banner_20241001133307tkvj.png" 
            alt="Promotion" 
            className="w-full h-full object-cover" 
          />
        </div>
      </div>

      <div className="px-4 mb-4">
        <div className="bg-[#222222] rounded-full py-2 px-4 flex items-center justify-between text-[#f9bc01]">
          <div className="flex items-center gap-3 flex-1 overflow-hidden">
            <Volume2 size={16} />
            <div className="text-[11px] font-medium whitespace-nowrap animate-marquee">
              Welcome to BDG WIN! Start your winning journey with AI predictions.
            </div>
          </div>
        </div>
      </div>

      <div className="px-4 mb-3 grid grid-cols-3 gap-3">
        <CategoryCard title="Win Go" icon={<Gamepad2 size={36} />} onClick={() => setCurrentGame(GameType.WINGO)} active={currentGame === GameType.WINGO} />
        <CategoryCard title="Aviator" icon={<Plane size={36} className="text-red-600 rotate-[-45deg]" />} onClick={() => setCurrentGame(GameType.AVIATOR)} />
        <CategoryCard title="Popular" icon={<Trophy size={36} />} />
        <CategoryCard title="Lottery" icon={<Monitor size={36} />} />
        <CategoryCard title="Casino" icon={<Castle size={36} />} />
        <CategoryCard title="Rummy" icon={<Disc size={36} />} />
      </div>

      <div className="px-4">
        <LotterySectionCard 
          title="Win Go" 
          subtitle="Prediction Game" 
          desc="Predict colors and numbers to win big." 
          onClick={() => setCurrentGame(GameType.WINGO)}
          icon={
            <div className="flex gap-1">
              <div className="w-8 h-8 rounded-full bg-red-500 border-2 border-white flex items-center justify-center text-white font-bold text-xs">8</div>
              <div className="w-8 h-8 rounded-full bg-green-500 border-2 border-white flex items-center justify-center text-white font-bold text-xs translate-y-2">3</div>
            </div>
          }
        />
        <WinningFeed />
      </div>
    </div>
  );

  const renderAccount = () => (
    <div className="p-4 pb-24 bg-[#1a1a1a] min-h-screen">
      <div className="bg-[#222222] rounded-2xl p-6 mb-6 border border-gray-800 text-center shadow-2xl">
        <img src={`https://api.dicebear.com/7.x/avataaars/svg?seed=${currentUser?.phone}`} alt="User" className="w-20 h-20 rounded-full mx-auto border-4 border-[#f9bc01] mb-3 shadow-lg" />
        <h2 className="text-xl font-bold">UID: {currentUser?.uid}</h2>
        <div className="text-xs text-gray-500 font-bold mb-4">{currentUser?.phone}</div>
        <div className="bg-[#f9bc01] text-black px-4 py-1.5 rounded-full font-black text-[10px] uppercase tracking-widest inline-block">
          VIP Level 1
        </div>
      </div>

      <div className="space-y-3">
        <div className="bg-[#222222] p-4 rounded-xl border border-gray-800 flex items-center justify-between text-gray-300">
           <div className="flex items-center gap-3"><User size={20}/> <span>Profile</span></div>
           <ChevronRight size={18} />
        </div>
        <div onClick={handleLogout} className="bg-[#222222] p-4 rounded-xl border border-gray-800 flex items-center justify-between text-red-500 cursor-pointer">
           <div className="flex items-center gap-3"><LogOut size={20}/> <span>Logout</span></div>
           <ChevronRight size={18} />
        </div>
      </div>
    </div>
  );

  const renderContent = () => {
    if (currentGame === GameType.WINGO) {
      return (
        <div className="bg-[#1a1a1a] min-h-screen">
          <div className="bg-[#222222] p-4 flex items-center justify-between sticky top-0 z-50 border-b border-gray-800">
            <button onClick={() => setCurrentGame(null)} className="text-gray-400 p-2"><ChevronRight size={24} className="rotate-180" /></button>
            <h1 className="text-lg font-black text-white italic tracking-tighter uppercase">Win Go</h1>
            <HelpCircle size={20} className="text-[#f9bc01]" />
          </div>
          <WinGoGame walletBalance={balance} setWalletBalance={setBalance} />
        </div>
      );
    }
    if (currentGame === GameType.AVIATOR) {
      return (
        <div className="bg-[#1a1a1a] min-h-screen">
          <div className="bg-[#222222] p-4 flex items-center justify-between sticky top-0 z-50 border-b border-gray-800">
            <button onClick={() => setCurrentGame(null)} className="text-gray-400 p-2"><ChevronRight size={24} className="rotate-180" /></button>
            <h1 className="text-lg font-black text-white italic tracking-tighter uppercase">Aviator</h1>
            <HelpCircle size={20} className="text-[#f9bc01]" />
          </div>
          <AviatorGame walletBalance={balance} setWalletBalance={setBalance} />
        </div>
      );
    }

    switch (activeTab) {
      case 'Home': return renderHome();
      case 'Wallet': return <WalletTab balance={balance} onDeposit={handleDeposit} />;
      case 'Account': return renderAccount();
      case 'Admin': return <AdminPanel />;
      default: return renderHome();
    }
  };

  return (
    <div className="max-w-md mx-auto min-h-screen bg-[#1a1a1a] shadow-2xl relative flex flex-col">
      <main className="flex-1 overflow-y-auto no-scrollbar">
        {renderContent()}
      </main>
      
      {!currentGame && (
        <BottomNav 
          activeTab={activeTab} 
          onTabChange={(tab) => setActiveTab(tab)} 
          isAdmin={currentUser?.role === 'admin'}
        />
      )}
    </div>
  );
};

export default App;
