'use client';
import React, { useEffect, useState } from 'react';
import { supabase } from '../../lib/supabase';
import { useAuth } from '../../hooks/useAuth';
import { Trash2, Clock } from 'lucide-react';

export default function ProtocolList() {
  const { user } = useAuth();
  const [protocols, setProtocols] = useState<any[]>([]);

  const fetchProtocols = async () => {
    let query = supabase
      .from('protocols')
      .select('*')
      .order('start_time', { ascending: true });
    
    if (user) {
      query = query.eq('user_id', user.id);
    }
    
    const { data, error } = await query;
    
    if (error) {
      console.error('Error fetching protocols:', error);
    } else {
      setProtocols(data || []);
    }
  };

  useEffect(() => {
    fetchProtocols();
  }, [user]);

  const deleteSlot = async (id: string) => {
    let query = supabase
      .from('protocols')
      .delete()
      .eq('id', id);
    
    if (user) {
      query = query.eq('user_id', user.id);
    }
    
    const { error } = await query;
    
    if (!error) {
      fetchProtocols();
    } else {
      console.error('Error deleting protocol:', error);
    }
  };

  return (
    <div className="space-y-4">
      {protocols.length === 0 ? (
        <div className="p-12 text-center text-slate-500">
          <Clock size={48} className="mx-auto mb-4 opacity-20" />
          <p>No daily protocol set yet.</p>
        </div>
      ) : (
        protocols.map(slot => (
          <div key={slot.id} className="flex items-center justify-between glass-card p-4 rounded-xl group hover:bg-white/5 transition-all">
            <div className="flex gap-4 items-center">
              <span className="bg-indigo-500/10 text-indigo-400 px-3 py-1 rounded-lg text-xs font-bold font-mono">
                {slot.start_time} — {slot.end_time}
              </span>
              <span className="text-slate-200 font-medium">{slot.activity}</span>
            </div>
            <button onClick={() => deleteSlot(slot.id)} className="opacity-0 group-hover:opacity-100 p-2 text-slate-600 hover:text-red-500 transition-all">
              <Trash2 size={16} />
            </button>
          </div>
        ))
      )}
    </div>
  );
}