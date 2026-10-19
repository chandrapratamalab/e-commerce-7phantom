"use client";

import { useSyncExternalStore } from "react";
import { DEMO_ROLE_KEY } from "./auth";

export type DemoRole = "customer" | "admin";

const listeners = new Set<() => void>();

function emit() {
  listeners.forEach((listener) => listener());
}

function subscribe(callback: () => void) {
  listeners.add(callback);
  window.addEventListener("storage", callback);

  return () => {
    listeners.delete(callback);
    window.removeEventListener("storage", callback);
  };
}

function parse(value: string | null): DemoRole | null {
  return value === "customer" || value === "admin" ? value : null;
}

function getSnapshot(): DemoRole | null {
  try {
    return parse(window.localStorage.getItem(DEMO_ROLE_KEY));
  } catch {
    return null;
  }
}

function getServerSnapshot(): DemoRole | null {
  return null;
}

export function setDemoRole(role: DemoRole) {
  try {
    window.localStorage.setItem(DEMO_ROLE_KEY, role);
  } catch {
    // Storage can be blocked; the in-tab listeners still update the UI.
  }
  emit();
}

export function clearDemoRole() {
  try {
    window.localStorage.removeItem(DEMO_ROLE_KEY);
  } catch {
    // Ignore blocked storage.
  }
  emit();
}

export function useDemoRole(): DemoRole | null {
  return useSyncExternalStore(subscribe, getSnapshot, getServerSnapshot);
}
