import { create } from "zustand";

export const useAppStore = create((set: any) => ({
  loading: false,

  setLoading: (v: boolean) => set({ loading: v })
}));
