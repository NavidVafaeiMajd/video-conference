"use client";

import { io } from "socket.io-client";
import Footer from "../[components]/footer/footer";
import VideoSec from "../[components]/main/videoSec";
import { useEffect, useRef, useState } from "react";
import * as mediasoupClient from "mediasoup-client";
import { useSearchParams } from "next/navigation";
import { create } from "domain";

const socket = io("http://localhost:9000", {
  autoConnect: false,
  transports: ["websocket"],
});

const Page = () => {
  const deviceRef = useRef<mediasoupClient.Device | null>(null);
  const [localStream, setLocalStream] = useState<MediaStream | null>(null);
  let producerTransport = useRef<mediasoupClient.types.Transport | null>(null);
  let consumerTransport = [];
  const rtpCapabilitiesRef =
    useRef<mediasoupClient.types.RtpCapabilities | null>(null);
  const [items, setItems] = useState([]);

  const searchParams = useSearchParams();

  const roomName = searchParams.get("roomName");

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

  ///////////////////////////////////////
  // start stream video local camera/audio
  /////////////////////////////////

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

    joinRoom();
  };

  const joinRoom = () => {
    socket.emit("joinRoom", { roomName }, async (data) => {
      console.log("Joined room:", data);
      rtpCapabilitiesRef.current = data.rtpCapabilities;

      await createDevice();
    });
  };
  const getLocalStream = async () => {
    try {
      const stream = await navigator.mediaDevices.getUserMedia({
        audio: true,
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

  //////////////////////////////
  ///connect transport
  ////////////////////////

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

  //////////////////////////////
  ///create transport
  ////////////////////////
  const createSendTransport = async () => {
    const transportOptions = await new Promise((resolve) => {
      socket.emit(
        "createWebRtcTransport",
        { consumer: false },
        ({ params }) => {
          resolve(params);
        },
      );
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
            ({ id, producersExist }) => {
              callback({ id });
              //////get here in line 237
              if (producersExist) getProducers();
            },
          );
        } catch (err) {
          errback(err);
        }
      },
    );
    connectSendTransport();
  };

  const createDevice = async () => {
    try {
      console.log(
        "Received router RTP capabilities:",
        rtpCapabilitiesRef.current,
      );

      const device = new mediasoupClient.Device();
      await device.load({
        routerRtpCapabilities: rtpCapabilitiesRef.current,
      });
      deviceRef.current = device;

      createSendTransport();

      console.log("Device loaded");
    } catch (error) {
      console.error("Error creating device:", error);
    }
  };

  const signalNewConsumerTransport = async (producerId: string) => {
    const transportOptions = await new Promise((resolve) => {
      socket.emit("createWebRtcTransport", { consumer: true }, ({ params }) => {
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
            serverConsumerTransportId: transportOptions.id,
          });

          console.log("Recv transport connected");
          callback();
        } catch (err) {
          errBack(err);
        }
      },
    );
    connectRecvTransport(consumerTransport, producerId, transportOptions.id);
  };

  socket.on("new-producer", ({ producersId }) => {
    console.log("New producer detected, fetching producers...");
    signalNewConsumerTransport(producersId);
  });

  const getProducers = () => {
    socket.emit("getProducers", (producersId) => {
      producersId.forEach((id) => {
        /////////////////////
        //////here we consume for each producer each 
        //////////////////
        signalNewConsumerTransport(id);
      });
    });
  };

  /////////////
  ///connect consumer transport
  /////////////////////
  
  const connectRecvTransport = async (
    consumerTransport,
    producerId,
    serverConsumerTransportId,
  ) => {
    socket.emit(
      "consume",
      {
        rtpCapabilities: deviceRef.current!.rtpCapabilities,
        remoteProducerId: producerId,
        serverConsumerTransportId,
      },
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

        consumerTransport = [
          ...consumerTransport,
          {
            consumerTransport,
            serverConsumerTransportId: params.id,
            producerId: params.producerId,
            consumer,
          },
        ];

        console.log("Consumer created:", consumer);
        const { track } = consumer || {};

        setItems([
          ...items,
          { id: producerId, srcObject: new MediaStream([track]) },
        ]);

        socket.emit("consumer-resume", {
          serverConsumerId: params.serverConsumerId,
        });
      },
    );
  };

  socket.on("producer-closed", ({ remoteProducerId }) => {
    const producerToClose = consumerTransport.find(
      (transportData) => transportData.producerId === remoteProducerId,
    );
    producerToClose.consumerTransport.close();
    producerToClose.consumer.close();

    consumerTransport = consumerTransport.filter(
      (transportData) => transportData.producerId !== remoteProducerId,
    );
  });

  useEffect(() => {
    socket.connect();

    socket.on("connect", async () => {
      console.log("connected:", socket.id);

      await getLocalStream();
    });
    return () => {
      socket.off("connect");
      socket.disconnect();
    };
  }, []);

  console.log("items:", items);

  return (
    <div className="bg-mainBack! h-full! grow grid grid-cols-1 grid-rows-12 min-w-full! ">
      <div className="row-span-10 w-full! p-3 flex flex-col gap-5">
        <div
          className="gap-5 h-auto flex items-center justify-center overflow-auto"
          id="firstVideoSec"
        >
          <VideoSec localStream={localStream} isYou muted />

          {items.map((item, index) => (
            <VideoSec key={index} muted={true} localStream={item.srcObject} />
          ))}
        </div>

        <div className="gap-5 h-auto flex items-center justify-center overflow-auto"></div>
      </div>

      <div className="bg-background row-span-2">
        <Footer />
      </div>
    </div>
  );
};

export default Page;
