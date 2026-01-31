'use client';
import React, { useState, useEffect } from 'react';
import { supabase } from '../../lib/supabase';
import { useAuth } from '../../hooks/useAuth';
import { X, Save } from 'lucide-react';

interface EditGoalModalProps {
  isOpen: boolean;
  onClose: () => void;
  currentTitle: string;
  currentIntent: string;
  onSuccess: () => void;
}

export default function EditGoalModal({ isOpen, onClose, currentTitle, currentIntent, onSuccess }: EditGoalModalProps) {
  const { user } = useAuth();
  const [title, setTitle] = useState(currentTitle);
  const [intent, setIntent] = useState(currentIntent);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    setTitle(currentTitle);
    setIntent(currentIntent);
  }, [currentTitle, currentIntent, isOpen]);

  if (!isOpen) return null;

  const handleUpdate = async () => {
    setLoading(true);

    // For testing without auth, just update local state
    if (!user) {
      onSuccess();
      onClose();
      setLoading(false);
      return;
    }

    // Upsert settings for the user
    const { error } = await supabase
      .from('settings')
      .upsert({ 
        user_id: user.id,
        goal_title: title, 
        intention: intent 
      }, {
        onConflict: 'user_id'
      });

    if (!error) {
      onSuccess();
      onClose();
    } else {
      console.error('Error updating settings:', error);
    }
    setLoading(false);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-md p-4 fade-in">
      <div className="glass-card w-full max-w-md p-8 space-y-6">
        <div className="flex items-center justify-between">
          <h2 className="text-2xl font-bold text-white">Edit Goal</h2>
          <button onClick={onClose} className="text-slate-500 hover:text-white transition-colors">
            <X size={24} />
          </button>
        </div>
        <div className="space-y-4">
          <div>
            <label className="block text-xs font-bold text-slate-500 uppercase mb-2 tracking-widest">Goal Title</label>
            <input 
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              className="w-full bg-white/5 border border-white/10 rounded-xl px-4 py-3 focus:outline-none focus:ring-2 focus:ring-indigo-500 text-white transition-all"
            />
          </div>
          <div>
            <label className="block text-xs font-bold text-slate-500 uppercase mb-2 tracking-widest">Primary Intention</label>
            <textarea 
              value={intent}
              onChange={(e) => setIntent(e.target.value)}
              className="w-full bg-white/5 border border-white/10 rounded-xl px-4 py-3 focus:outline-none focus:ring-2 focus:ring-indigo-500 text-white min-h-[100px] transition-all"
            />
          </div>
        </div>
        <button 
          onClick={handleUpdate}
          disabled={loading}
          className="w-full py-4 bg-indigo-600 hover:bg-indigo-500 text-white rounded-xl font-bold transition-all flex items-center justify-center gap-2 shadow-lg shadow-indigo-600/20 disabled:opacity-50 disabled:cursor-not-allowed"
        >
          {loading ? 'Updating...' : 'Update Goal'} <Save size={20} />
        </button>
      </div>
    </div>
  );
}