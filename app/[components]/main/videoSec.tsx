"use client";
import { useEffect, useRef } from "react";
import MainMicBTN from "./mainMicBTN";

const VideoSec = ({
  localStream,
  isYou = false,
  muted=false,
}: {
  localStream?: any;
  isYou?: boolean;
  muted?:boolean
}) => {
  console.log("localStream in VideoSec:", localStream);
  const localVideo = useRef<HTMLVideoElement | null>(null);
  useEffect(() => {
    if (localVideo.current && localStream) {
      localVideo.current.srcObject = localStream;
    }
  }, [localStream]);

  console.log(muted);
  return (
    <div className="relative max-w-[600] max-h-full! rounded-2xl flex-wrap  object-cover overflow-hidden">
      <div className="absolute z-10 bottom-0 right-0 flex w-full justify-between items-end p-5">
        <span className="bg-black/30 rounded-full px-5 py-3 font-bold">
          Navid Vafaei
        </span>
        <MainMicBTN />
      </div>
      {isYou && (
        <span className="right-0 bg-green-400/60 text-green-100 font-bold absolute px-3 py-4 m-2 rounded-full">
          YOU
        </span>
      )}

      <video
        ref={localVideo}
        className="bg-white w-full h-full! object-cover!"
        autoPlay
        playsInline
        preload="false"
        muted={muted}
      />
    </div>
  );
};

export default VideoSec;
