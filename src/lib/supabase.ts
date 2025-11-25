import { createClient } from '@supabase/supabase-js';

const supabaseUrl = import.meta.env.VITE_SUPABASE_URL;
const supabaseAnonKey = import.meta.env.VITE_SUPABASE_ANON_KEY;

export const supabase = createClient(supabaseUrl, supabaseAnonKey);

export interface Simulation {
  id: string;
  user_id: string;
  name: string;
  type: 'paging' | 'segmentation' | 'virtual_memory';
  configuration: Record<string, unknown>;
  created_at: string;
}

export interface SimulationStep {
  id: string;
  simulation_id: string;
  step_number: number;
  action: string;
  memory_state: Record<string, unknown>;
  details: Record<string, unknown>;
  created_at: string;
}

export interface PageReplacementLog {
  id: string;
  simulation_id: string;
  algorithm: 'FIFO' | 'LRU';
  page_faults: number;
  page_hits: number;
  total_references: number;
  sequence: number[];
  created_at: string;
}
