export type HabitCategory = 'Health' | 'Productivity' | 'Learning' | 'Mindfulness' | 'Other';
export type HabitDifficulty = 'easy' | 'medium' | 'hard';
export type HabitPriority = 'low' | 'medium' | 'high';
export type HabitFrequency = 'daily' | 'weekly' | 'custom';

export interface Habit {
  id: string;
  user_id: string;
  title: string;
  description?: string;
  category: HabitCategory;
  frequency: HabitFrequency;
  custom_interval?: Record<string, any>;
  preferred_time?: string;
  estimated_duration?: number;
  difficulty: HabitDifficulty;
  priority: HabitPriority;
  reminder_enabled: boolean;
  start_date: string;
  end_date?: string;
  is_active: boolean;
  created_at: string;
  updated_at: string;
  habit_logs?: HabitLog[];
}

export interface HabitLog {
  id: string;
  habit_id: string;
  user_id: string;
  date: string;
  completed: boolean;
  completion_time?: string;
  mood?: string;
  notes?: string;
  delay_minutes?: number;
  created_at: string;
}

export interface Profile {
  id: string;
  email: string;
  full_name?: string;
  avatar_url?: string;
  consistency_score: number;
  last_calculation_date?: string;
  created_at: string;
  updated_at: string;
}

export interface AIReport {
  id: string;
  user_id: string;
  type: 'weekly' | 'monthly' | 'behavioral';
  content: any;
  created_at: string;
}

export interface ChatMessage {
  id: string;
  user_id: string;
  role: 'user' | 'assistant';
  content: string;
  context?: any;
  created_at: string;
}

export interface FocusSession {
  id: string;
  user_id: string;
  habit_id?: string;
  duration_minutes: number;
  started_at: string;
  ended_at?: string;
  status: 'completed' | 'interrupted';
  notes?: string;
  created_at: string;
}
