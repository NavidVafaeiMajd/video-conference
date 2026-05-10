"use client";
import { useEffect, useRef } from "react";
import MainMicBTN from "./mainMicBTN";

const VideoSec = () => {
  const localVideo = useRef<HTMLVideoElement | null>(null);
  const localStreamRef = useRef<MediaStream | null>(null);
  const initMedia = async () => {
    const stream = await navigator?.mediaDevices?.getUserMedia({
      video: true,
      audio: true,
    });

    localStreamRef.current = stream;

    if (localVideo.current) {
      localVideo.current.srcObject = stream;
    }
    console.log(stream);
  };

  useEffect(() => {
    initMedia();
  }, []);
 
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
