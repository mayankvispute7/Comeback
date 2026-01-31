'use client';
import React, { useState, useEffect } from 'react';
import { supabase } from '../../lib/supabase';
import { useAuth } from '../../hooks/useAuth';

interface HabitModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSuccess: () => void;
  habitToEdit?: { id: string; name: string } | null;
}

export default function HabitModal({ isOpen, onClose, onSuccess, habitToEdit }: HabitModalProps) {
  const { user } = useAuth();
  const [name, setName] = useState('');
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (habitToEdit) {
      setName(habitToEdit.name);
    } else {
      setName('');
    }
  }, [habitToEdit, isOpen]);

  if (!isOpen) return null;

  const handleSubmit = async () => {
    if (!name.trim()) return;
    setLoading(true);

    if (habitToEdit) {
      // Update existing habit
      let query = supabase
        .from('habits')
        .update({ name: name.trim() })
        .eq('id', habitToEdit.id);
      
      if (user) {
        query = query.eq('user_id', user.id);
      }
      
      const { error } = await query;

      if (!error) {
        setName('');
        onSuccess();
        onClose();
      }
    } else {
      // This shouldn't be used anymore (we have inline add), but keeping for compatibility
      const insertData: any = { name: name.trim(), completed_days: [] };
      if (user) {
        insertData.user_id = user.id;
      }
      
      const { error } = await supabase
        .from('habits')
        .insert([insertData]);

      if (!error) {
        setName('');
        onSuccess();
        onClose();
      }
    }
    setLoading(false);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm p-4">
      <div className="glass-card w-full max-w-md p-8 rounded-3xl border border-white/10">
        <h2 className="text-2xl font-bold mb-2 italic text-white">
          {habitToEdit ? 'EDIT DISCIPLINE' : 'ADD NEW DISCIPLINE'}
        </h2>
        <p className="text-slate-400 text-sm mb-6">
          {habitToEdit ? 'Update your habit name.' : 'Define a new non-negotiable for your protocol.'}
        </p>
        
        <input 
          type="text"
          placeholder="Habit Name (e.g., Morning Run)"
          className="w-full bg-white/5 border border-white/10 rounded-xl px-4 py-3 text-white mb-6 focus:outline-none focus:ring-2 focus:ring-indigo-500 transition-all"
          value={name}
          onChange={(e) => setName(e.target.value)}
        />

        <div className="flex gap-3">
          <button 
            onClick={onClose}
            className="flex-1 py-3 rounded-xl bg-white/5 hover:bg-white/10 transition-all font-semibold text-white"
          >
            Cancel
          </button>
          <button 
            onClick={handleSubmit}
            disabled={loading}
            className="flex-1 py-3 rounded-xl bg-indigo-600 hover:bg-indigo-500 transition-all font-bold shadow-lg shadow-indigo-600/20 text-white"
          >
            {loading ? (habitToEdit ? 'Updating...' : 'Adding...') : (habitToEdit ? 'Update' : 'Add Habit')}
          </button>
        </div>
      </div>
    </div>
  );
}