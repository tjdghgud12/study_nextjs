import { IloginUserInfo } from "@/types/globalTypes";
import { create } from "zustand";

interface ILoginUserInfoStore extends IloginUserInfo {
  setLoginUserInfo: (newLoginUser: Partial<IloginUserInfo>) => void;
}

export const useLoginUserInfo = create<ILoginUserInfoStore>((set) => ({
  id: null,
  name: null,
  role: null,
  setLoginUserInfo: (newLoginUser): void => set((state) => ({ ...state, ...newLoginUser })),
}));
