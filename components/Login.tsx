
import React, { useState } from 'react';
import { ChevronLeft, Phone, Lock, Eye, EyeOff, MessageSquare, ShieldCheck, Globe, UserPlus, LogIn, AlertCircle, ShieldAlert } from 'lucide-react';
import { RegisteredUser } from '../types';

interface LoginProps {
  onLogin: (user: RegisteredUser) => void;
}

const Login: React.FC<LoginProps> = ({ onLogin }) => {
  const [mode, setMode] = useState<'login' | 'register'>('login');
  const [showPassword, setShowPassword] = useState(false);
  
  const [phone, setPhone] = useState('');
  const [password, setPassword] = useState('');
  const [inviteCode, setInviteCode] = useState('');
  const [error, setError] = useState('');

  const handleAuth = () => {
    setError('');
    const users: RegisteredUser[] = JSON.parse(localStorage.getItem('bdg_users') || '[]');

    // Special check for Admin Login via credentials
    // Admin Phone: 9999999999, Admin Password: 756050056
    if (phone === '9999999999' && password === '756050056') {
      let admin = users.find(u => u.phone === '9999999999');
      if (!admin) {
        admin = {
          phone: '9999999999',
          password: '756050056',
          balance: 10000.00,
          uid: 'ADMIN-001',
          role: 'admin',
          createdAt: new Date().toISOString()
        };
        localStorage.setItem('bdg_users', JSON.stringify([...users, admin]));
      }
      onLogin(admin);
      return;
    }

    if (mode === 'register') {
      if (phone.length < 10) return setError('Enter valid 10-digit mobile number');
      if (password.length < 6) return setError('Password must be at least 6 characters');
      
      const exists = users.find(u => u.phone === phone);
      if (exists) return setError('User already exists');

      const newUser: RegisteredUser = {
        phone,
        password,
        balance: 100.00,
        uid: Math.floor(Math.random() * 9000000 + 1000000).toString(),
        role: (phone === '9999999999') ? 'admin' : 'user',
        createdAt: new Date().toISOString()
      };

      const updatedUsers = [...users, newUser];
      localStorage.setItem('bdg_users', JSON.stringify(updatedUsers));
      onLogin(newUser);
    } else {
      const user = users.find(u => u.phone === phone && u.password === password);
      if (!user) return setError('Invalid phone number or password');
      onLogin(user);
    }
  };

  const handleAdminQuickLogin = () => {
    const users: RegisteredUser[] = JSON.parse(localStorage.getItem('bdg_users') || '[]');
    let admin = users.find(u => u.phone === '9999999999');
    
    if (!admin) {
      admin = {
        phone: '9999999999',
        password: '756050056',
        balance: 10000.00,
        uid: 'ADMIN-001',
        role: 'admin',
        createdAt: new Date().toISOString()
      };
      localStorage.setItem('bdg_users', JSON.stringify([...users, admin]));
    } else {
      // Ensure password matches the latest requested one
      admin.password = '756050056';
      localStorage.setItem('bdg_users', JSON.stringify(users.map(u => u.phone === '9999999999' ? admin! : u)));
    }
    
    onLogin(admin);
  };

  return (
    <div className="flex flex-col min-h-screen bg-[#1a1a1a] text-white">
      <div className="flex items-center justify-between p-4 bg-[#222222] sticky top-0 z-50">
        <button className="text-gray-300">
          <ChevronLeft size={24} />
        </button>
        <div className="flex flex-col items-center">
          <div className="text-[#f9bc01] font-black text-2xl tracking-tighter italic border-y border-[#f9bc01] px-2">
            BDG WIN
          </div>
        </div>
        <div className="flex items-center gap-1 text-xs text-[#f9bc01]">
          <Globe size={14} />
          <span className="font-bold">EN</span>
        </div>
      </div>

      <div className="p-6 flex-1">
        <h1 className="text-2xl font-bold mb-2 uppercase italic tracking-tighter">
          {mode === 'login' ? 'Log in' : 'Register'}
        </h1>
        <p className="text-gray-400 text-[10px] mb-8 leading-tight font-bold uppercase tracking-widest opacity-70">
          Access your account with your mobile number
        </p>

        <div className="flex mb-8 bg-[#222222] p-1 rounded-2xl">
          <button
            onClick={() => setMode('login')}
            className={`flex-1 py-3 rounded-xl text-sm font-black uppercase transition-all flex items-center justify-center gap-2 ${
              mode === 'login' ? 'bg-[#f9bc01] text-black shadow-lg' : 'text-gray-500'
            }`}
          >
            <LogIn size={16} /> Login
          </button>
          <button
            onClick={() => setMode('register')}
            className={`flex-1 py-3 rounded-xl text-sm font-black uppercase transition-all flex items-center justify-center gap-2 ${
              mode === 'register' ? 'bg-[#f9bc01] text-black shadow-lg' : 'text-gray-500'
            }`}
          >
            <UserPlus size={16} /> Register
          </button>
        </div>

        {error && (
          <div className="mb-6 p-4 bg-red-500/10 border border-red-500/30 rounded-xl flex items-center gap-3 text-red-500 text-xs font-bold animate-in fade-in slide-in-from-top-1">
            <AlertCircle size={16} /> {error}
          </div>
        )}

        <div className="space-y-6">
          <div>
            <div className="flex items-center gap-2 text-[10px] font-black uppercase tracking-widest mb-3 text-gray-500">
              <Phone size={14} className="text-[#f9bc01]" />
              <span>Real Mobile Number</span>
            </div>
            <div className="flex gap-2">
              <div className="flex items-center gap-1 bg-[#222222] px-4 py-4 rounded-2xl text-sm border border-gray-800">
                <span className="font-bold text-gray-300">+91</span>
              </div>
              <input
                type="tel"
                maxLength={10}
                value={phone}
                onChange={(e) => setPhone(e.target.value.replace(/\D/g, ''))}
                placeholder="Enter mobile number"
                className="flex-1 bg-[#222222] p-4 rounded-2xl text-sm font-bold outline-none border border-gray-800 focus:border-[#f9bc01] placeholder:text-gray-600 transition-all"
              />
            </div>
          </div>

          <div>
            <div className="flex items-center gap-2 text-[10px] font-black uppercase tracking-widest mb-3 text-gray-500">
              <Lock size={14} className="text-[#f9bc01]" />
              <span>Password</span>
            </div>
            <div className="relative">
              <input
                type={showPassword ? 'text' : 'password'}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="Password"
                className="w-full bg-[#222222] p-4 rounded-2xl text-sm font-bold outline-none border border-gray-800 focus:border-[#f9bc01] placeholder:text-gray-600 pr-12 transition-all"
              />
              <button
                onClick={() => setShowPassword(!showPassword)}
                className="absolute right-4 top-1/2 -translate-y-1/2 text-gray-500"
              >
                {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
              </button>
            </div>
          </div>

          <div className="space-y-4 pt-4">
            <button
              onClick={handleAuth}
              className="w-full bg-gradient-to-r from-[#f9bc01] to-[#c69400] text-black py-4 rounded-full font-black text-lg shadow-xl active:scale-95 transition-all uppercase tracking-tighter italic"
            >
              {mode === 'login' ? 'Confirm Log in' : 'Register Now'}
            </button>
            
            <button
              onClick={handleAdminQuickLogin}
              className="w-full bg-[#222222] border border-red-500/30 text-red-500 py-3 rounded-full font-black text-xs shadow-lg active:scale-95 transition-all uppercase tracking-widest flex items-center justify-center gap-2"
            >
              <ShieldAlert size={16} /> Admin Panel Access
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Login;
