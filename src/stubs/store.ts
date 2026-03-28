/**
 * Store Stub — minimal Zustand store for public demo.
 * In production, this is backed by live data.
 * Empty state — no sample tasks or data included.
 */
import { create } from 'zustand';

export const useStore = create<any>(() => ({
  tasks: [],
  memoryEntries: [],
  councilEntries: [],
  dataSource: 'mock',
}));
