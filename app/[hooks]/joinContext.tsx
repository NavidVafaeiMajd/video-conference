'use client'
import {
  createContext,
  useContext,
  useState,
  type ReactNode,
  type Dispatch,
  type SetStateAction,
} from "react";

interface JoinedContextType {
  joined: boolean;
  setJoined: Dispatch<SetStateAction<boolean>>;
}

const JoinedContext = createContext<JoinedContextType | undefined>(undefined);

interface JoinedProviderProps {
  children: ReactNode;
}

const JoinedProvider = ({ children }: JoinedProviderProps) => {
  const [joined, setJoined] = useState<boolean>(false);

  return (
    <JoinedContext.Provider value={{ joined, setJoined }}>
      {children}
    </JoinedContext.Provider>
  );
};

export default JoinedProvider;

export const useJoinedContext = () => {
  const context = useContext(JoinedContext);

  if (!context) {
    throw new Error("useJoinedContext must be used within JoinedProvider");
  }

  return context;
};
