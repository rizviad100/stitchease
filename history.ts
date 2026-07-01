import type { MeasurementResult } from '../types/measurement';

const HISTORY_KEY = 'stitchease:history';
const MAX_ENTRIES = 25;

export interface HistoryEntry extends MeasurementResult {
  id: string;
}

function generateId(): string {
  if (typeof crypto !== 'undefined' && 'randomUUID' in crypto) {
    return crypto.randomUUID();
  }
  return `m_${Date.now()}_${Math.random().toString(36).slice(2, 9)}`;
}

export function getHistory(): HistoryEntry[] {
  try {
    const raw = localStorage.getItem(HISTORY_KEY);
    if (!raw) return [];
    return JSON.parse(raw) as HistoryEntry[];
  } catch (err) {
    console.warn('Failed to read measurement history', err);
    return [];
  }
}

export function saveToHistory(result: MeasurementResult): HistoryEntry {
  const entry: HistoryEntry = { ...result, id: generateId() };
  const history = [entry, ...getHistory()].slice(0, MAX_ENTRIES);
  try {
    localStorage.setItem(HISTORY_KEY, JSON.stringify(history));
  } catch (err) {
    console.warn('Failed to persist measurement history', err);
  }
  return entry;
}

export function getHistoryEntry(id: string): HistoryEntry | null {
  return getHistory().find((e) => e.id === id) ?? null;
}

export function deleteFromHistory(id: string): void {
  const remaining = getHistory().filter((e) => e.id !== id);
  localStorage.setItem(HISTORY_KEY, JSON.stringify(remaining));
}
