"use client";
import { useEffect, useRef } from "react";
import MainMicBTN from "./mainMicBTN";
import Image from "next/image";

const VideoSec = ({
  localStream,
  isYou = false,
  muted = false,
  isVideoOff,
  userName="No Name",
}: {
  localStream?: any;
  isYou?: boolean;
  muted?: boolean;
  isVideoOff?:boolean
  userName?:string
}) => {
  console.log("localStream in VideoSec:", localStream);
  const localVideo = useRef<HTMLVideoElement | null>(null);
  useEffect(() => {
    const video = localVideo.current;
    if (!video || !localStream) return;

    const current = video.srcObject as MediaStream | null;

    if (current?.id === localStream.id) return;

    video.srcObject = localStream;

    const play = async () => {
      try {
        await video.play();
      } catch (e: any) {
        if (e.name !== "AbortError") {
          console.error(e);
        }
      }
    };

    play();
  }, [localStream]);
  console.log("isVideoOff", isVideoOff);
  return (
    <div className="relative max-w-[600] max-h-full! rounded-2xl flex-wrap  object-cover overflow-hidden">
      <div className="absolute z-10 bottom-0 right-0 flex w-full justify-between items-end p-5">
        <span className="bg-black/30 rounded-full px-5 py-3 font-bold">
          {userName}
        </span>
        {!muted ? <MainMicBTN /> : <>aloow</>}
      </div>
      {isYou && (
        <span className="right-0 bg-green-400/60 text-green-100 font-bold absolute px-3 py-4 m-2 rounded-full">
          YOU
        </span>
      )}

      <video
        ref={localVideo}
        className="bg-white w-full h-full! object-cover! "
        autoPlay
        playsInline
        muted={muted ? true : false}
        preload="false"
      />
      {!isVideoOff && (
        <div className="bg-white absolute top-0 h-full w-full flex justify-center items-center">
          <Image
            src="/user.png"
            className="rounded-full mask-cover border-background  "
            alt="User"
            width={80}
            height={80}
          />
        </div>
      )}
    </div>
  );
};

export default VideoSec;
