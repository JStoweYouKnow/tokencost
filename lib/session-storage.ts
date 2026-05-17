import type { SessionData, SessionEntry } from "@/types/calculator-state";

const SESSION_KEY = "tokencost:session";
const BUDGET_KEY = "tokencost:monthly-budget";

function canUseStorage(): boolean {
  return typeof window !== "undefined" && !!window.localStorage;
}

export function loadSession(): SessionData {
  if (!canUseStorage()) return { entries: [] };
  try {
    const raw = window.localStorage.getItem(SESSION_KEY);
    if (!raw) return { entries: [] };
    const parsed = JSON.parse(raw) as SessionData;
    if (!Array.isArray(parsed.entries)) return { entries: [] };
    return parsed;
  } catch {
    return { entries: [] };
  }
}

export function saveSession(data: SessionData): void {
  if (!canUseStorage()) return;
  window.localStorage.setItem(SESSION_KEY, JSON.stringify(data));
}

export function appendSessionEntry(entry: Omit<SessionEntry, "id" | "createdAt">): SessionData {
  const current = loadSession();
  const next: SessionData = {
    entries: [
      {
        ...entry,
        id: crypto.randomUUID(),
        createdAt: new Date().toISOString(),
      },
      ...current.entries,
    ].slice(0, 200),
  };
  saveSession(next);
  return next;
}

export function clearSession(): SessionData {
  const empty = { entries: [] };
  saveSession(empty);
  return empty;
}

export function sessionTotal(data: SessionData): number {
  return data.entries.reduce((sum, e) => sum + e.cost, 0);
}

export function loadMonthlyBudget(): number | null {
  if (!canUseStorage()) return null;
  const raw = window.localStorage.getItem(BUDGET_KEY);
  if (!raw) return null;
  const n = Number.parseFloat(raw);
  return Number.isFinite(n) && n > 0 ? n : null;
}

export function saveMonthlyBudget(value: number | null): void {
  if (!canUseStorage()) return;
  if (value === null || value <= 0) {
    window.localStorage.removeItem(BUDGET_KEY);
    return;
  }
  window.localStorage.setItem(BUDGET_KEY, String(value));
}
