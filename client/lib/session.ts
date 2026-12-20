"use client";

import { useSyncExternalStore } from "react";
import type { AuthUser } from "@/lib/types";

function subscribe(callback: () => void) {
  window.addEventListener("storage", callback);
  return () => window.removeEventListener("storage", callback);
}

function getSnapshot(): AuthUser | null {
  const storedUser = window.localStorage.getItem("user");
  if (!storedUser) return null;
  try { return JSON.parse(storedUser) as AuthUser; } catch { return null; }
}

export function useStoredUser() {
  return useSyncExternalStore(subscribe, getSnapshot, () => null);
}
