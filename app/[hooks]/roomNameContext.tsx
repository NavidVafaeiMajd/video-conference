"use client";

import {
  createContext,
  useContext,
  useState,
  type ReactNode,
  type Dispatch,
  type SetStateAction,
} from "react";

interface RoomContextType {
  roomName: string;
  setRoomName: Dispatch<SetStateAction<string>>;
}

const RoomContext = createContext<RoomContextType | undefined>(undefined);

interface RoomProviderProps {
  children: ReactNode;
}

const RoomProvider = ({ children }: RoomProviderProps) => {
  const [roomName, setRoomName] = useState<string>("");

  return (
    <RoomContext.Provider value={{ roomName, setRoomName }}>
      {children}
    </RoomContext.Provider>
  );
};

export default RoomProvider;

export const useRoomContext = () => {
  const context = useContext(RoomContext);

  if (!context) {
    throw new Error("useRoomContext must be used within RoomProvider");
  }

  return context;
};
