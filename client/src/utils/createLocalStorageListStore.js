import { useSyncExternalStore } from "react";

const EMPTY_LIST = [];

export function createLocalStorageListStore(storageKey) {
  let cachedList = EMPTY_LIST;
  let cachedRaw = null;
  let initialized = false;
  const listeners = new Set();

  const parseList = (raw) => {
    if (!raw) return EMPTY_LIST;

    try {
      const parsed = JSON.parse(raw);
      return Array.isArray(parsed) ? parsed : EMPTY_LIST;
    } catch {
      return EMPTY_LIST;
    }
  };

  const readRawValue = () => {
    if (typeof window === "undefined") return null;

    try {
      return localStorage.getItem(storageKey);
    } catch {
      return null;
    }
  };

  const syncCachedValue = (raw) => {
    if (initialized && raw === cachedRaw) return false;

    cachedRaw = raw;
    cachedList = parseList(raw);
    initialized = true;
    return true;
  };

  const getSnapshot = () => {
    if (!initialized) syncCachedValue(readRawValue());
    return cachedList;
  };

  const emitChange = () => {
    listeners.forEach((listener) => listener());
  };

  const setList = (list) => {
    const nextList = Array.isArray(list) ? list : EMPTY_LIST;
    let serialized = null;

    try {
      serialized = JSON.stringify(nextList);
      if (typeof window !== "undefined") {
        localStorage.setItem(storageKey, serialized);
      }
    } catch {
      // Keep the in-memory state usable if browser storage is unavailable.
    }

    cachedRaw = serialized;
    cachedList = nextList;
    initialized = true;
    emitChange();
    return cachedList;
  };

  const subscribe = (listener) => {
    listeners.add(listener);
    return () => listeners.delete(listener);
  };

  const handleStorage = (event) => {
    if (event.key !== storageKey && event.key !== null) return;

    const raw = event.key === storageKey ? event.newValue : readRawValue();
    if (syncCachedValue(raw)) emitChange();
  };

  if (typeof window !== "undefined") {
    window.addEventListener("storage", handleStorage);
  }

  const useList = () =>
    useSyncExternalStore(subscribe, getSnapshot, () => EMPTY_LIST);

  return { getList: getSnapshot, setList, useList };
}
