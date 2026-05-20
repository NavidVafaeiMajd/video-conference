"use client";

import { useState } from "react";
import Room from "../[components]/room/room";

export default function Page() {
  const [userInfo, setUserInfo] = useState({
    name: "",
  });


  return <Room userInfo={userInfo} />;
}
