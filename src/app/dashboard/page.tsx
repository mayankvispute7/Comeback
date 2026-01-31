'use client';
import { useState } from 'react';
import HabitGrid from "../../components/dashboard/HabitGrid";
import ProtocolList from "../../components/dashboard/ProtocolList";
import HabitModal from "../../components/modals/HabitModal";
import EditGoalModal from "../../components/modals/EditGoalModal";
import ProtocolModal from "../../components/modals/ProtocolModal"; 
import { Calendar, Target, Sparkles, Trophy, Settings2 } from 'lucide-react';

export default function DashboardPage() {
  const [activeTab, setActiveTab] = useState('tracking');
  
  // Modal States
  const [isHabitModalOpen, setIsHabitModalOpen] = useState(false);
  const [isEditModalOpen, setIsEditModalOpen] = useState(false);
  const [isProtocolModalOpen, setIsProtocolModalOpen] = useState(false);
  
  // Edit State
  const [habitToEdit, setHabitToEdit] = useState<{ id: string; name: string } | null>(null);

  // Data States - using default values for anonymous users
  const [stats, setStats] = useState({ score: 0, habitCount: 0 });
  const [settings, setSettings] = useState({ title: 'JANUARY 2026 COMEBACK', intent: 'Reclaim your discipline.' });
  const [refreshTrigger, setRefreshTrigger] = useState(0);

  const today = new Date();
  const currentDay = today.getDate();
  const daysInMonth = new Date(today.getFullYear(), today.getMonth() + 1, 0).getDate();

  const strokeDashoffset = 175.9 - (175.9 * stats.score) / 100;

  return (
    <main className="max-w-6xl mx-auto px-4 py-8 md:py-12 fade-in">
      {/* --- HEADER SECTION --- */}
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-8">
        <div className="relative group">
          <span className="bg-indigo-500/20 text-indigo-400 px-3 py-1 rounded-full text-xs font-bold tracking-wider uppercase mb-3 inline-block">
            {new Date().toLocaleString('default', { month: 'long' })} {new Date().getFullYear()}
          </span>
          <div className="flex items-center gap-3">
            <h1 className="text-4xl font-extrabold text-white uppercase italic tracking-tighter">
              {settings.title}
            </h1>
            <button 
              onClick={() => setIsEditModalOpen(true)}
              className="p-2 glass-card hover:bg-white/10 text-slate-400 hover:text-white transition-all rounded-lg"
            >
              <Settings2 size={20} />
            </button>
          </div>
          <p className="text-slate-400 italic mt-2 text-lg">"{settings.intent}"</p>
        </div>
        
        {/* Progress Circle Card */}
        <div className="flex items-center gap-5 glass-card p-5 rounded-3xl">
          <div className="text-right">
            <p className="text-[10px] font-bold text-slate-500 uppercase tracking-widest">Discipline Score</p>
            <p className="text-3xl font-black text-white">{stats.score}%</p>
          </div>
          <div className="relative w-16 h-16">
            <svg className="w-16 h-16 transform -rotate-90">
              <circle cx="32" cy="32" r="28" stroke="rgba(255,255,255,0.05)" strokeWidth="6" fill="transparent" />
              <circle 
                cx="32" cy="32" r="28" stroke="#6366f1" strokeWidth="6" fill="transparent" 
                strokeDasharray="175.9" 
                strokeDashoffset={strokeDashoffset} 
                className="transition-all duration-1000 ease-out" 
              />
            </svg>
            <Trophy className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 text-indigo-400 w-5 h-5" />
          </div>
        </div>
      </div>

      {/* --- STATS GRID --- */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-8">
        <div className="glass-card p-4 flex items-center gap-4">
          <div className="w-10 h-10 rounded-xl bg-cyan-500/10 flex items-center justify-center text-cyan-400"><Calendar size={20} /></div>
          <div><p className="text-[10px] font-bold text-slate-500 uppercase tracking-widest">Current Day</p><p className="text-xl font-bold text-white">{currentDay} / {daysInMonth}</p></div>
        </div>
        <div className="glass-card p-4 flex items-center gap-4">
          <div className="w-10 h-10 rounded-xl bg-indigo-500/10 flex items-center justify-center text-indigo-400"><Target size={20} /></div>
          <div><p className="text-[10px] font-bold text-slate-500 uppercase tracking-widest">Habits Tracked</p><p className="text-xl font-bold text-white">{stats.habitCount}</p></div>
        </div>
        <div className="glass-card p-4 flex items-center gap-4">
          <div className="w-10 h-10 rounded-xl bg-amber-500/10 flex items-center justify-center text-amber-400"><Sparkles size={20} /></div>
          <div><p className="text-[10px] font-bold text-slate-500 uppercase tracking-widest">Status</p><p className="text-xl font-bold text-white">Active</p></div>
        </div>
      </div>

      {/* --- TABS --- */}
      <div className="flex gap-4 border-b border-white/5 pb-2 mb-6">
        <button 
          onClick={() => setActiveTab('tracking')}
          className={`px-4 py-2 font-bold transition-all ${activeTab === 'tracking' ? 'text-indigo-400 border-b-2 border-indigo-500' : 'text-slate-500 hover:text-white'}`}
        >
          Tracking Grid
        </button>
        <button 
          onClick={() => setActiveTab('timetable')}
          className={`px-4 py-2 font-bold transition-all ${activeTab === 'timetable' ? 'text-indigo-400 border-b-2 border-indigo-500' : 'text-slate-500 hover:text-white'}`}
        >
          Daily Protocol
        </button>
      </div>

      {/* --- CONTENT AREA --- */}
      <div className="glass-card rounded-2xl overflow-hidden min-h-[400px]">
        {activeTab === 'tracking' ? (
          <div className="p-4">
            {/* Pass the onEdit handler to open the modal with data */}
            <HabitGrid 
              onEdit={(habit) => {
                setHabitToEdit(habit);
                setIsHabitModalOpen(true);
              }}
              refreshTrigger={refreshTrigger}
            />
          </div>
        ) : (
          <div className="p-4">
            <ProtocolList />
            <div className="mt-4 pt-4 border-t border-white/5">
              <button 
                onClick={() => setIsProtocolModalOpen(true)} 
                className="text-indigo-400 font-bold text-xs uppercase tracking-widest hover:text-indigo-300 transition-colors"
              >
                + Define Protocol Slot
              </button>
            </div>
          </div>
        )}
      </div>

      {/* --- MODALS --- */}
      <HabitModal 
        isOpen={isHabitModalOpen} 
        onClose={() => {
          setIsHabitModalOpen(false);
          setHabitToEdit(null); // Clear edit state on close
        }} 
        onSuccess={() => {
          // Refresh data without full page reload
          setRefreshTrigger(prev => prev + 1);
        }}
        habitToEdit={habitToEdit} // Pass the habit to edit
      />
      
      <EditGoalModal 
        isOpen={isEditModalOpen} 
        onClose={() => setIsEditModalOpen(false)}
        currentTitle={settings.title}
        currentIntent={settings.intent}
        onSuccess={() => {
          // Settings updated - refresh if needed
        }}
      />
      
      <ProtocolModal 
        isOpen={isProtocolModalOpen} 
        onClose={() => setIsProtocolModalOpen(false)} 
        onSuccess={() => {
          // Protocol list will refresh automatically via its own useEffect
        }} 
      />
    </main>
  );
}