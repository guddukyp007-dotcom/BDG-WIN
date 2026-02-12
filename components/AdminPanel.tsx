
import React, { useState, useEffect } from 'react';
import { Users, TrendingUp, Settings, Search, Edit3, Trash2, CheckCircle, AlertCircle, ShieldAlert, Cpu } from 'lucide-react';
import { RegisteredUser } from '../types';

const AdminPanel: React.FC = () => {
  const [users, setUsers] = useState<RegisteredUser[]>([]);
  const [searchTerm, setSearchTerm] = useState('');
  const [nextResult, setNextResult] = useState<number | null>(null);
  const [editingUser, setEditingUser] = useState<RegisteredUser | null>(null);
  const [newBalance, setNewBalance] = useState<string>('');

  useEffect(() => {
    const stored = JSON.parse(localStorage.getItem('bdg_users') || '[]');
    setUsers(stored);
    
    const forced = localStorage.getItem('bdg_next_result');
    if (forced) setNextResult(parseInt(forced));
  }, []);

  const saveUsers = (updatedUsers: RegisteredUser[]) => {
    setUsers(updatedUsers);
    localStorage.setItem('bdg_users', JSON.stringify(updatedUsers));
  };

  const handleSetResult = (num: number) => {
    setNextResult(num);
    localStorage.setItem('bdg_next_result', num.toString());
  };

  const clearResult = () => {
    setNextResult(null);
    localStorage.removeItem('bdg_next_result');
  };

  const handleUpdateBalance = () => {
    if (!editingUser) return;
    const updated = users.map(u => 
      u.phone === editingUser.phone ? { ...u, balance: parseFloat(newBalance) } : u
    );
    saveUsers(updated);
    setEditingUser(null);
    setNewBalance('');
  };

  const filteredUsers = users.filter(u => u.phone.includes(searchTerm));

  return (
    <div className="bg-[#1a1a1a] min-h-screen p-4 pb-24 text-gray-200">
      <div className="flex items-center gap-3 mb-6">
        <ShieldAlert size={28} className="text-red-500" />
        <h1 className="text-2xl font-black italic uppercase tracking-tighter text-white">Admin Control Center</h1>
      </div>

      {/* Stats Overview */}
      <div className="grid grid-cols-2 gap-4 mb-6">
        <div className="bg-[#222222] p-4 rounded-2xl border border-gray-800">
          <Users size={20} className="text-blue-500 mb-2" />
          <div className="text-[10px] text-gray-500 font-bold uppercase">Total Registered</div>
          <div className="text-xl font-black">{users.length}</div>
        </div>
        <div className="bg-[#222222] p-4 rounded-2xl border border-gray-800">
          <TrendingUp size={20} className="text-green-500 mb-2" />
          <div className="text-[10px] text-gray-500 font-bold uppercase">Platform Fund</div>
          <div className="text-xl font-black">₹{users.reduce((acc, u) => acc + u.balance, 0).toFixed(0)}</div>
        </div>
      </div>

      {/* Game Manipulation */}
      <div className="bg-[#222222] rounded-2xl p-5 mb-6 border border-red-900/30 shadow-lg relative overflow-hidden">
        <div className="absolute top-0 right-0 p-4 opacity-10"><Cpu size={60} /></div>
        <h2 className="text-sm font-black text-red-500 uppercase tracking-widest mb-4 flex items-center gap-2">
          <Settings size={16} /> WinGo Result Controller
        </h2>
        
        <p className="text-xs text-gray-500 mb-4 font-medium italic">Select a number to force the next game outcome.</p>
        
        <div className="grid grid-cols-5 gap-2 mb-4">
          {[0, 1, 2, 3, 4, 5, 6, 7, 8, 9].map(num => (
            <button
              key={num}
              onClick={() => handleSetResult(num)}
              className={`h-10 rounded-lg font-bold transition-all border ${
                nextResult === num 
                ? 'bg-red-500 border-white text-white shadow-[0_0_15px_rgba(239,68,68,0.5)]' 
                : 'bg-[#1a1a1a] border-gray-800 text-gray-400'
              }`}
            >
              {num}
            </button>
          ))}
        </div>
        
        {nextResult !== null && (
          <button 
            onClick={clearResult}
            className="w-full py-2 bg-gray-800 rounded-xl text-[10px] font-black uppercase tracking-widest text-gray-400 hover:text-white transition-colors"
          >
            Reset to Random
          </button>
        )}
      </div>

      {/* User Management */}
      <div className="bg-[#222222] rounded-2xl border border-gray-800 shadow-xl overflow-hidden">
        <div className="p-4 border-b border-gray-800 bg-[#2b2b2b] flex items-center justify-between">
          <span className="text-xs font-black uppercase tracking-widest text-[#f9bc01]">User Records</span>
          <div className="relative">
            <Search className="absolute left-2 top-1/2 -translate-y-1/2 text-gray-600" size={12} />
            <input 
              type="text" 
              placeholder="Search Phone..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="bg-[#1a1a1a] border border-gray-800 rounded-full py-1 pl-7 pr-3 text-[10px] outline-none focus:border-[#f9bc01] transition-all"
            />
          </div>
        </div>
        
        <div className="divide-y divide-gray-800">
          {filteredUsers.length > 0 ? filteredUsers.map(user => (
            <div key={user.phone} className="p-4 flex items-center justify-between group hover:bg-gray-800/20">
              <div>
                <div className="text-sm font-bold text-gray-200">{user.phone}</div>
                <div className="text-[10px] text-gray-600 font-mono">UID: {user.uid} • {user.role.toUpperCase()}</div>
              </div>
              <div className="text-right flex items-center gap-4">
                <div>
                  <div className="text-sm font-black text-[#f9bc01]">₹{user.balance.toFixed(2)}</div>
                  <div className="text-[8px] text-gray-500 uppercase font-bold">Balance</div>
                </div>
                <button 
                  onClick={() => {
                    setEditingUser(user);
                    setNewBalance(user.balance.toString());
                  }}
                  className="p-2 bg-blue-500/10 text-blue-500 rounded-lg hover:bg-blue-500 hover:text-white transition-all"
                >
                  <Edit3 size={16} />
                </button>
              </div>
            </div>
          )) : (
            <div className="p-10 text-center text-gray-600 italic text-sm">No users found...</div>
          )}
        </div>
      </div>

      {/* Edit Balance Modal */}
      {editingUser && (
        <div className="fixed inset-0 z-[110] flex items-center justify-center bg-black/90 p-6 backdrop-blur-md">
          <div className="bg-[#222222] w-full rounded-3xl border border-gray-800 p-6">
            <h3 className="text-lg font-black italic text-white mb-2 uppercase">Adjust Balance</h3>
            <p className="text-xs text-gray-500 mb-6">Updating account for {editingUser.phone}</p>
            
            <input 
              type="number" 
              value={newBalance}
              onChange={(e) => setNewBalance(e.target.value)}
              className="w-full bg-[#1a1a1a] border border-gray-800 rounded-xl p-4 text-xl font-black text-[#f9bc01] outline-none focus:border-[#f9bc01] mb-6"
            />
            
            <div className="flex gap-4">
              <button 
                onClick={() => setEditingUser(null)}
                className="flex-1 py-3 rounded-xl bg-gray-800 text-gray-400 font-bold text-sm"
              >
                Cancel
              </button>
              <button 
                onClick={handleUpdateBalance}
                className="flex-1 py-3 rounded-xl bg-[#f9bc01] text-black font-black text-sm uppercase"
              >
                Save Changes
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default AdminPanel;
