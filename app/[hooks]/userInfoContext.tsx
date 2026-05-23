"use client";

import {
  createContext,
  useContext,
  useState,
  type ReactNode,
  type Dispatch,
  type SetStateAction,
} from "react";

interface userInfoContextType {
  userInfo: {name:string};
  setUserInfo: Dispatch<SetStateAction<{name:string}>>;
}

const userInfoContext = createContext<userInfoContextType | undefined>(undefined);

interface UserInfoProviderProps {
  children: ReactNode;
}

const UserInfoProvider = ({ children }: UserInfoProviderProps) => {
  const [userInfo, setUserInfo] = useState<{name:string}>({name:""});

  return (
    <userInfoContext.Provider value={{ userInfo, setUserInfo }}>
      {children}
    </userInfoContext.Provider>
  );
};

export default UserInfoProvider;

export const useUserInfoContext = () => {
  const context = useContext(userInfoContext);

  if (!context) {
    throw new Error("userInfoContext must be used within JoinedProvider");
  }

  return context;
};
