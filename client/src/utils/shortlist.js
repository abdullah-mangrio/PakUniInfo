import { createLocalStorageListStore } from "./createLocalStorageListStore";

const shortlistStore = createLocalStorageListStore("pakuniinfo_shortlist");

export function getShortlist() {
  return shortlistStore.getList();
}

export function isInShortlist(id) {
  const list = shortlistStore.getList();
  return list.some((u) => u._id === id);
}

export function addToShortlist(university) {
  const list = shortlistStore.getList();
  if (!university || !university._id) return list;

  const exists = list.some((u) => u._id === university._id);
  if (exists) return list;

  const updated = [...list, university];
  return shortlistStore.setList(updated);
}

export function removeFromShortlist(id) {
  const list = shortlistStore.getList();
  const updated = list.filter((u) => u._id !== id);
  return shortlistStore.setList(updated);
}

export function clearShortlist() {
  return shortlistStore.setList([]);
}

export const useShortlist = shortlistStore.useList;
