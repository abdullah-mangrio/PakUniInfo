import { createLocalStorageListStore } from "./createLocalStorageListStore";

const compareStore = createLocalStorageListStore("pakuniinfo_compare");

export function getCompareList() {
  return compareStore.getList();
}

export function isInCompareList(id) {
  const list = compareStore.getList();
  return list.some((u) => u._id === id);
}

export function addToCompare(university) {
  const list = compareStore.getList();
  if (!university || !university._id) return list;

  const exists = list.some((u) => u._id === university._id);
  if (exists) return list;

  const limited = list.slice(0, 3); // just in case
  if (limited.length >= 3) return limited;

  const safeUni = {
    _id: university._id,
    name: university.name,
    location: university.location,
    city: university.city,
    province: university.province,
    ranking: university.ranking,
    programs: university.programs,
    website: university.website,
  };

  const updated = [...limited, safeUni];
  return compareStore.setList(updated);
}

export function removeFromCompare(id) {
  const list = compareStore.getList();
  const updated = list.filter((u) => u._id !== id);
  return compareStore.setList(updated);
}

export function clearCompare() {
  return compareStore.setList([]);
}

export const useCompareList = compareStore.useList;
