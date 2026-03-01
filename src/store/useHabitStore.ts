import { create } from 'zustand';
import { supabase } from '@/lib/supabase';
import { Habit, HabitLog } from '@/types';

interface HabitState {
  habits: Habit[];
  loading: boolean;
  error: string | null;
  fetchHabits: (userId: string) => Promise<void>;
  addHabit: (habit: Omit<Habit, 'id' | 'created_at' | 'updated_at'>) => Promise<void>;
  updateHabit: (id: string, updates: Partial<Habit>) => Promise<void>;
  deleteHabit: (id: string) => Promise<void>;
  logHabit: (log: Omit<HabitLog, 'id' | 'created_at'>) => Promise<void>;
}

export const useHabitStore = create<HabitState>((set, get) => ({
  habits: [],
  loading: false,
  error: null,
  fetchHabits: async (userId) => {
    set({ loading: true });
    const { data, error } = await supabase
      .from('habits')
      .select('*, habit_logs(*)')
      .eq('user_id', userId)
      .order('created_at', { ascending: false });

    if (error) set({ error: error.message, loading: false });
    else set({ habits: data as any, loading: false });
  },
  addHabit: async (habit) => {
    const { data, error } = await supabase.from('habits').insert(habit).select().single();
    if (error) set({ error: error.message });
    else set({ habits: [data as any, ...get().habits] });
  },
  updateHabit: async (id, updates) => {
    const { error } = await supabase.from('habits').update(updates).eq('id', id);
    if (error) set({ error: error.message });
    else {
      set({
        habits: get().habits.map((h) => (h.id === id ? { ...h, ...updates } : h)),
      });
    }
  },
  deleteHabit: async (id) => {
    const { error } = await supabase.from('habits').delete().eq('id', id);
    if (error) set({ error: error.message });
    else set({ habits: get().habits.filter((h) => h.id !== id) });
  },
  logHabit: async (log) => {
    const { error } = await supabase.from('habit_logs').upsert(log);
    if (error) set({ error: error.message });
    // Refetch habits to update logs or update local state
    const userId = log.user_id;
    if (userId) get().fetchHabits(userId);
  },
}));
