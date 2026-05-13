"use client";

import { io } from "socket.io-client";
import Footer from "../[components]/footer/footer";
import VideoSec from "../[components]/main/videoSec";
import { useEffect, useRef, useState } from "react";
import * as mediasoupClient from "mediasoup-client";

const socket = io("http://localhost:9000", {
  autoConnect: false,
  transports: ["websocket"],
});

const Page = () => {
  const deviceRef = useRef<mediasoupClient.Device | null>(null);
  const [localStream, setLocalStream] = useState<MediaStream | null>(null);
  const [remoteStream, setRemoteStream] = useState<MediaStream | null>(null);
  let producerTransport = useRef<mediasoupClient.types.Transport | null>(null);
  let consumerTransport = useRef<mediasoupClient.types.Transport | null>(null);
  const paramsRef = useRef<any>({
    // mediasoup params
    encodings: [
      {
        rid: "r0",
        maxBitrate: 100000,
        scalabilityMode: "S1T3",
      },
      {
        rid: "r1",
        maxBitrate: 300000,
        scalabilityMode: "S1T3",
      },
      {
        rid: "r2",
        maxBitrate: 900000,
        scalabilityMode: "S1T3",
      },
    ],
    codecOptions: {
      videoGoogleStartBitrate: 1000,
    },
  });

  const streamSuccess = (stream) => {
    const track = stream.getVideoTracks()[0];

    if (!track) {
      throw new Error("No video track found");
    }
    paramsRef.current = {
      track,
      ...paramsRef.current,
    };
    setLocalStream(stream);
  };

  const getLocalStream = async () => {
    try {
      const stream = await navigator.mediaDevices.getUserMedia({
        audio: false,
        video: {
          width: {
            min: 640,
            max: 1920,
          },
          height: {
            min: 400,
            max: 1080,
          },
        },
      });

      await streamSuccess(stream);
    } catch (error: any) {
      console.log(error.message);
    }
  };
  const createDevice = async () => {
    try {
      const routerRtpCapabilities = await new Promise((resolve) => {
        socket.emit("getRouterRtpCapabilities", (data: any) => {
          resolve(data);
        });
      });

      console.log("Received router RTP capabilities:", routerRtpCapabilities);

      const device = new mediasoupClient.Device();
      await device.load({
        routerRtpCapabilities:
          routerRtpCapabilities as mediasoupClient.types.RtpCapabilities,
      });
      deviceRef.current = device;

      console.log("Device loaded");
    } catch (error) {
      console.error("Error creating device:", error);
    }
  };

  const createSendTransport = async () => {
    const transportOptions = await new Promise((resolve) => {
      socket.emit("createWebRtcTransport", { sender: true }, ({ params }) => {
        resolve(params);
      });
    });

    console.log("Received transport options:", transportOptions);

    producerTransport.current =
      deviceRef.current?.createSendTransport(
        transportOptions as mediasoupClient.types.TransportOptions,
      ) || null;

    producerTransport.current?.on(
      "connect",
      async ({ dtlsParameters }, callback, errBack) => {
        try {
          socket.emit("transport-connect", {
            dtlsParameters,
          });

          console.log("Transport connected");
          callback();
        } catch (err) {
          errBack(err);
        }
      },
    );
    producerTransport.current?.on(
      "produce",
      async (parameters, callback, errback) => {
        try {
          socket.emit(
            "transport-produce",
            {
              kind: parameters.kind,
              rtpParameters: parameters.rtpParameters,
              appData: parameters.appData,
            },
            ({ id }) => {
              callback({ id });
            },
          );
        } catch (err) {
          errback(err);
        }
      },
    );
  };

  const connectSendTransport = async () => {
    const producer = await producerTransport.current?.produce(
      paramsRef.current,
    );

    producer?.on("trackended", () => {
      console.log("track ended");
    });
    producer?.on("transportclose", () => {
      console.log("transport closed");
    });
  };

  const createRecvTransport = async () => {
    const transportOptions = await new Promise((resolve) => {
      socket.emit("createWebRtcTransport", { sender: false }, ({ params }) => {
        resolve(params);
      });
    });

    console.log("Received recv transport options:", transportOptions);

    consumerTransport.current = deviceRef.current?.createRecvTransport(
      transportOptions as mediasoupClient.types.TransportOptions,
    );
    consumerTransport.current?.on(
      "connect",
      async ({ dtlsParameters }, callback, errBack) => {
        try {
          socket.emit("transport-recv-connect", {
            dtlsParameters,
          });

          console.log("Recv transport connected");
          callback();
        } catch (err) {
          errBack(err);
        }
      },
    );
  };

  const connectRecvTransport = async () => {
    socket.emit(
      "consume",
      { rtpCapabilities: deviceRef.current!.rtpCapabilities },
      async ({ params }) => {
        if (params.error) {
          console.error("Cannot consume:", params.error);
          return;
        }

        console.log("Received consumer parameters:", params);

        const consumer = await consumerTransport?.current?.consume({
          id: params.id,
          producerId: params.producerId,
          kind: params.kind,
          rtpParameters: params.rtpParameters,
        });

        console.log("Consumer created:", consumer);

        const { track } = consumer || {};

        if (track) {
          setRemoteStream( new MediaStream([track]));
          // Handle the remote stream (e.g., display it in a video element)
          console.log("Remote stream created:", remoteStream);
        }
            socket.emit("consumer-resume");

      },
    );
  };

  useEffect(() => {
    socket.connect();

    socket.on("connect", async () => {
      console.log("connected:", socket.id);

      await getLocalStream();

      await createDevice();

      await createSendTransport();

      await connectSendTransport();

      await createRecvTransport();

      await connectRecvTransport()
      
    });
    return () => {
      socket.off("connect");
      socket.disconnect();
    };
  }, []);

  return (
    <div className="bg-mainBack! h-full! grow grid grid-cols-1 grid-rows-12 min-w-full! ">
      <div className="row-span-10 w-full! p-3 flex flex-col gap-5">
        <div className="gap-5 h-auto flex items-center justify-center overflow-auto">
          <VideoSec localStream={localStream} />
        </div>

        <VideoSec localStream={remoteStream} />
        <div className="gap-5 h-auto flex items-center justify-center overflow-auto"></div>
      </div>

      <div className="bg-background row-span-2">
        <Footer />
      </div>
    </div>
  );
};

export default Page;
