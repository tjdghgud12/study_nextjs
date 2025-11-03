"use client";

import { useLoginUserInfo } from "@/store/useLoginUserInfo";
import { IloginUserInfo } from "@/types/globalTypes";
import { Fragment, ReactElement, ReactNode, useEffect } from "react";

interface StoreProps {
  children: ReactNode;
  loginUserInfo: IloginUserInfo | null;
}

const Store = ({ children, loginUserInfo, ..._props }: StoreProps): ReactElement => {
  const { setLoginUserInfo } = useLoginUserInfo((state) => state);

  useEffect(() => {
    if (loginUserInfo) setLoginUserInfo(loginUserInfo);
  }, [loginUserInfo, setLoginUserInfo]);

  return <Fragment>{children}</Fragment>;
};

export default Store;
