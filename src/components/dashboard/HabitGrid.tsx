'use client';
import React, { useEffect, useState } from 'react';
import { supabase } from '../../lib/supabase';
import { useAuth } from '../../hooks/useAuth';
import confetti from 'canvas-confetti';
import { Check, Edit3, Trash2, Plus } from 'lucide-react';

interface HabitGridProps {
  onEdit?: (habit: { id: string; name: string }) => void;
  refreshTrigger?: number; // Optional trigger to refresh habits
}

export default function HabitGrid({ onEdit, refreshTrigger }: HabitGridProps) {
  const { user } = useAuth();
  const [habits, setHabits] = useState<any[]>([]);
  const [newHabitName, setNewHabitName] = useState('');
  const [isAdding, setIsAdding] = useState(false);
  
  const today = new Date();
  const todayDate = today.getDate();
  const daysInMonth = new Date(today.getFullYear(), today.getMonth() + 1, 0).getDate();

  const fetchHabits = async () => {
    // For testing without auth - fetch all habits or none
    let query = supabase
      .from('habits')
      .select('*')
      .order('created_at', { ascending: true });
    
    if (user) {
      query = query.eq('user_id', user.id);
    }
    
    const { data, error } = await query;
    
    if (error) {
      console.error('Error fetching habits:', error);
    } else {
      setHabits(data || []);
    }
  };

  useEffect(() => {
    fetchHabits();
  }, [refreshTrigger]);

  const toggleDay = async (habitId: string, day: number, currentDays: number[]) => {
    if (day !== todayDate) {
      alert("Integrity Rule: Only today's habits can be ticked.");
      return;
    }

    const isDone = (currentDays || []).includes(day);
    const newDays = isDone 
      ? currentDays.filter(d => d !== day) 
      : [...(currentDays || []), day];

    // Optimistic update
    setHabits(habits.map(h => 
      h.id === habitId ? { ...h, completed_days: newDays } : h
    ));

    // Trigger confetti immediately if checking
    if (!isDone) {
      confetti({ 
        particleCount: 60, 
        spread: 70, 
        origin: { y: 0.8 }, 
        colors: ['#6366f1', '#22d3ee'] 
      });
    }

    // Update in database
    let query = supabase
      .from('habits')
      .update({ completed_days: newDays })
      .eq('id', habitId);
    
    if (user) {
      query = query.eq('user_id', user.id);
    }
    
    const { error } = await query;

    // Revert on error
    if (error) {
      console.error('Error updating habit:', error);
      setHabits(habits.map(h => 
        h.id === habitId ? { ...h, completed_days: currentDays } : h
      ));
    }
  };

  const addHabit = async () => {
    if (!newHabitName.trim() || isAdding) return;
    
    setIsAdding(true);
    const tempId = `temp-${Date.now()}`;
    const newHabit = {
      id: tempId,
      name: newHabitName.trim(),
      completed_days: [],
      user_id: user?.id || null,
      created_at: new Date().toISOString(),
    };

    // Optimistic update
    setHabits([...habits, newHabit]);
    setNewHabitName('');

    // Insert in database
    const insertData: any = { 
      name: newHabitName.trim(), 
      completed_days: []
    };
    
    if (user) {
      insertData.user_id = user.id;
    }
    
    const { data, error } = await supabase
      .from('habits')
      .insert([insertData])
      .select()
      .single();

    if (error) {
      console.error('Error adding habit:', error);
      // Revert optimistic update
      setHabits(habits);
      setIsAdding(false);
    } else {
      // Replace temp habit with real one
      setHabits(habits.map(h => h.id === tempId ? data : h));
      setIsAdding(false);
    }
  };

  const deleteHabit = async (id: string) => {
    if (!confirm('Are you sure you want to delete this habit? All progress will be lost.')) return;
    
    // Optimistic update
    const previousHabits = habits;
    setHabits(habits.filter(h => h.id !== id));
    
    let query = supabase
      .from('habits')
      .delete()
      .eq('id', id);
    
    if (user) {
      query = query.eq('user_id', user.id);
    }
    
    const { error } = await query;

    if (error) {
      console.error('Error deleting habit:', error);
      // Revert on error
      setHabits(previousHabits);
    }
  };

  return (
    <div className="relative">
      <div className="overflow-x-auto custom-scrollbar">
        <div className="inline-block min-w-full">
          <table className="w-full border-collapse">
            <thead>
              <tr className="border-b border-white/5 bg-white/5">
                <th className="sticky left-0 z-10 p-4 min-w-[220px] text-xs font-bold text-slate-500 uppercase tracking-widest text-left bg-[#020617] border-r border-white/5 backdrop-blur-xl">
                  The Habits
                </th>
                {Array.from({ length: daysInMonth }, (_, i) => i + 1).map(i => (
                  <th 
                    key={i} 
                    className={`p-2 text-center text-[10px] font-black min-w-[36px] ${
                      i === todayDate 
                        ? 'text-indigo-400 bg-indigo-500/10' 
                        : 'text-slate-500'
                    }`}
                  >
                    {i}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {habits.map(task => (
                <tr 
                  key={task.id} 
                  className="border-b border-white/5 hover:bg-white/5 transition-colors group"
                >
                  <td className="sticky left-0 z-10 p-4 font-medium text-slate-200 text-sm bg-[#020617] border-r border-white/5 backdrop-blur-xl">
                    <div className="flex items-center justify-between">
                      <span className="truncate pr-2">{task.name}</span>
                      <div className="flex items-center gap-1 opacity-0 group-hover:opacity-100 transition-opacity flex-shrink-0">
                        <button 
                          onClick={() => onEdit?.({ id: task.id, name: task.name })}
                          className="p-1.5 hover:text-indigo-400 text-slate-400 hover:bg-white/5 rounded transition-colors"
                          title="Edit habit"
                        >
                          <Edit3 size={14} />
                        </button>
                        <button 
                          onClick={() => deleteHabit(task.id)}
                          className="p-1.5 hover:text-red-400 text-slate-400 hover:bg-white/5 rounded transition-colors"
                          title="Delete habit"
                        >
                          <Trash2 size={14} />
                        </button>
                      </div>
                    </div>
                  </td>
                  {Array.from({ length: daysInMonth }, (_, i) => i + 1).map(i => {
                    const isDone = (task.completed_days || []).includes(i);
                    const isToday = i === todayDate;
                    return (
                      <td key={i} className="p-1 text-center">
                        <button
                          onClick={() => toggleDay(task.id, i, task.completed_days)}
                          className={`w-7 h-7 rounded-lg mx-auto flex items-center justify-center transition-all ${
                            isDone 
                              ? 'bg-indigo-500 text-white shadow-lg shadow-indigo-600/30' 
                              : 'bg-white/5 hover:bg-white/10'
                          } ${
                            isToday 
                              ? 'ring-2 ring-indigo-500/40 ring-offset-2 ring-offset-[#020617]' 
                              : 'opacity-40 hover:opacity-100'
                          }`}
                        >
                          {isDone && <Check size={12} strokeWidth={4} />}
                        </button>
                      </td>
                    );
                  })}
                </tr>
              ))}
              {/* Inline Add Habit Row */}
              <tr className="border-t border-white/10 bg-white/5">
                <td className="sticky left-0 z-10 p-4 bg-[#020617] border-r border-white/5 backdrop-blur-xl">
                  <form
                    onSubmit={(e) => {
                      e.preventDefault();
                      addHabit();
                    }}
                    className="flex items-center gap-2"
                  >
                    <input
                      type="text"
                      value={newHabitName}
                      onChange={(e) => setNewHabitName(e.target.value)}
                      placeholder="Add new habit..."
                      className="flex-1 bg-white/5 border border-white/10 rounded-lg px-3 py-2 text-sm text-white placeholder-slate-500 focus:outline-none focus:ring-2 focus:ring-indigo-500 transition-all"
                      disabled={isAdding}
                    />
                    <button
                      type="submit"
                      disabled={!newHabitName.trim() || isAdding}
                      className="p-2 bg-indigo-600 hover:bg-indigo-500 text-white rounded-lg transition-all disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center"
                      title="Add habit"
                    >
                      <Plus size={16} />
                    </button>
                  </form>
                </td>
                <td colSpan={daysInMonth} className="p-4"></td>
              </tr>
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
