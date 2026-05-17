"use client";

import { useCallback, useEffect, useState } from "react";

import {
  appendSessionEntry,
  clearSession,
  loadSession,
  sessionTotal,
} from "@/lib/session-storage";
import type { SessionData, SessionEntry } from "@/types/calculator-state";

export function useSession() {
  const [session, setSession] = useState<SessionData>({ entries: [] });

  useEffect(() => {
    setSession(loadSession());
  }, []);

  const addEntry = useCallback(
    (entry: Omit<SessionEntry, "id" | "createdAt">) => {
      const next = appendSessionEntry(entry);
      setSession(next);
    },
    [],
  );

  const reset = useCallback(() => {
    setSession(clearSession());
  }, []);

  const total = sessionTotal(session);

  return { session, total, addEntry, reset };
}
