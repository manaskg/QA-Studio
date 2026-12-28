import { supabase } from '../lib/supabase';
import type { PanRecord } from '../types/qa';

function requireClient() {
  if (!supabase) {
    throw new Error('Service is not configured.');
  }
  return supabase;
}

export async function fetchMyPanHistory(): Promise<PanRecord[]> {
  const client = requireClient();
  const { data, error } = await client
    .from('generated_pans')
    .select('*')
    .eq('is_archived', false)
    .order('created_at', { ascending: false });

  if (error) {
    throw new Error('Unable to load history.');
  }

  return (data ?? []) as PanRecord[];
}

export async function generateAndReservePan(
  fifthChar?: string,
  note = ''
): Promise<PanRecord> {
  const client = requireClient();
  const normalizedFifth = fifthChar?.trim().toUpperCase() || null;

  const { data, error } = await client.rpc('generate_unique_pan', {
    p_fifth_char: normalizedFifth,
    p_note: note.trim(),
  });

  if (error || !data) {
    throw new Error('Unable to generate PAN.');
  }

  return data as PanRecord;
}

export async function updatePanNote(id: string, note: string): Promise<PanRecord> {
  const client = requireClient();
  const { data, error } = await client
    .from('generated_pans')
    .update({ note })
    .eq('id', id)
    .select()
    .single();

  if (error || !data) {
    throw new Error('Unable to save note.');
  }

  return data as PanRecord;
}

export async function archivePanRecord(id: string): Promise<void> {
  const client = requireClient();
  const { error } = await client
    .from('generated_pans')
    .update({ is_archived: true })
    .eq('id', id);

  if (error) {
    throw new Error('Unable to archive item.');
  }
}
