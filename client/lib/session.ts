"use client";

import { useSyncExternalStore } from "react";
import type { AuthUser } from "@/lib/types";

const SESSION_EVENT = "careflow-session-change";
let cachedRaw: string | null | undefined;
let cachedUser: AuthUser | null = null;

function subscribe(callback: () => void) {
  window.addEventListener("storage", callback);
  window.addEventListener(SESSION_EVENT, callback);
  return () => {
    window.removeEventListener("storage", callback);
    window.removeEventListener(SESSION_EVENT, callback);
  };
}

function getSnapshot(): AuthUser | null {
  const storedUser = window.localStorage.getItem("user");
  if (storedUser === cachedRaw) return cachedUser;

  cachedRaw = storedUser;
  if (!storedUser) {
    cachedUser = null;
    return cachedUser;
  }

  try {
    cachedUser = JSON.parse(storedUser) as AuthUser;
  } catch {
    cachedUser = null;
  }
  return cachedUser;
}

export function useStoredUser() {
  return useSyncExternalStore(subscribe, getSnapshot, () => null);
}

export function notifySessionChanged() {
  window.dispatchEvent(new Event(SESSION_EVENT));
}
