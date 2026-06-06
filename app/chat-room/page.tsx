"use client";

import { useState } from "react";
import Room from "../[components]/room/room";
import { redirect, useSearchParams } from "next/navigation";
import { useJoinedContext } from "../[hooks]/joinContext";
import { useUserInfoContext } from "../[hooks]/userInfoContext";

export default function Page() {

    const { userInfo, setUserInfo } = useUserInfoContext();

  const { joined, setJoined } = useJoinedContext();

  const searchParams = useSearchParams();

  const roomName = searchParams.get("roomName");

  if (!roomName) redirect("/");

  const handleJoin = () => {
    if (!userInfo.name.trim()) return;
    setJoined(true);
  };

  return (
    <div className="flex justify-center items-center h-screen">
      {!joined ? (
        <div className="bg-thirdBack p-10 rounded-2xl flex flex-col gap-5">
          <h1 className="font-bold text-3xl">Welcome to VideoChat App</h1>
          <p className="flex justify-center text-secondary mb-5">
            You can complete the field to create a room.
          </p>
          <form
            onSubmit={(e) => {
              e.preventDefault();
              handleJoin();
            }}
            className="flex flex-col gap-4"
          >
            <input
              type="text"
              className="p-3 bg-secondaryBack rounded-2xl"
              placeholder="Your Name"
              value={userInfo.name}
              onChange={(e) => {
                setUserInfo({
                  name: e.target.value,
                });
              }}
            />

            <button
              type="submit"
              className="p-3 bg-blueText text-background font-bold rounded-2xl"
            >
              Join Chat Room
            </button>
          </form>
        </div>
      ) : (
        <Room userInfo={userInfo} />
      )}
    </div>
  );
}
