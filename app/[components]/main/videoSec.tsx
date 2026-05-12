"use client";
import { useEffect, useRef } from "react";
import MainMicBTN from "./mainMicBTN";

const VideoSec = ({ localStream  }: { localStream?: any }) => {
  console.log("localStream in VideoSec:", localStream);
  const localVideo = useRef<HTMLVideoElement | null>(null);
useEffect(() => {
  if (localVideo.current && localStream) {
    localVideo.current.srcObject = localStream;
  }
}, [localStream]);

  return (
    <div className="relative max-w-[600] max-h-full! rounded-2xl flex-wrap  object-cover overflow-hidden">
      <div className="absolute z-10 bottom-0 right-0 flex w-full justify-between items-end p-5">
        <span className="bg-black/30 rounded-full px-5 py-3 font-bold">
          Navid Vafaei
        </span>
        <MainMicBTN />
      </div>

      <video
        ref={localVideo}
        className="bg-white w-full h-full! object-cover!"
        autoPlay
        playsInline
        preload="false"
        muted
      />
    </div>
  );
};

export default VideoSec;
