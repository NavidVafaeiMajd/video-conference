"use client";

import { io } from "socket.io-client";
import Footer from "../footer/footer";
import VideoSec from "../main/videoSec";
import { useEffect, useRef, useState } from "react";
import * as mediasoupClient from "mediasoup-client";
import { useSearchParams } from "next/navigation";
import { create } from "domain";
import Sidebar from "../sidebar/Sidebar";
import Header from "../Header";

const socket = io("https://172.30.20.71:9000", {
  autoConnect: false,
  secure: true,
  transports: ["websocket"],
});

const Room = ({ userInfo }) => {
  const deviceRef = useRef<mediasoupClient.Device | null>(null);
  const [localStream, setLocalStream] = useState<MediaStream | null>(null);
  let producerTransport = useRef<mediasoupClient.types.Transport | null>(null);
  const consumerTransports = useRef<any[]>([]);
  const recvTransportRef = useRef<mediasoupClient.types.Transport | null>(null);

  const [isVoice, setIsVoice] = useState(true);
  const [isVideo, setIsVideo] = useState(true);
  const rtpCapabilitiesRef =
    useRef<mediasoupClient.types.RtpCapabilities | null>(null);
  type RemotePeer = {
    producerId: string;
    socketId: string;
    name: string;
    mic: boolean;
    camera: boolean;
    isAdmin: boolean;
    srcObject: MediaStream;
  };

const toggleVideo = () => {
  const track = paramsRef.current.videoTrack;
  if (!track) return;

  const newEnabled = !track.enabled;
  track.enabled = newEnabled;

  setIsVideo(newEnabled);

  socket.emit("update-user-data", {
    name: userInfo.name,
    mic: isVoice,
    camera: newEnabled,
  });
};
  
const toggleAudio = () => {
  const track = paramsRef.current.audioTrack;
  if (!track) return;

  const newEnabled = !track.enabled;
  track.enabled = newEnabled;

  setIsVoice(newEnabled);

  socket.emit("update-user-data", {
    name: userInfo.name,
    mic: newEnabled,
    camera: isVideo,
  });
};
  const [peersMedia, setPeersMedia] = useState({});

  const [peers, setPeers] = useState([]);
  const searchParams = useSearchParams();

  const roomName = searchParams.get("roomName");

  const [isDisplay, setDisplay] = useState(false);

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
    const videoTrack = stream.getVideoTracks()[0];
    const audioTrack = stream.getAudioTracks()[0];

    if (!videoTrack) {
      throw new Error("No video track found");
    }
    if (!audioTrack) {
      throw new Error("No audio track found");
    }
    paramsRef.current = {
      videoTrack,
      audioTrack,
      ...paramsRef.current,
    };
    setLocalStream(stream);

    joinRoom();
  };

  const joinRoom = () => {
    socket.emit(
      "joinRoom",
      { roomName, name: userInfo.name, mic: isVoice, camera: isVideo },
      async (data) => {
        console.log("Joined room:", data);
        rtpCapabilitiesRef.current = data.rtpCapabilities;

        await createDevice();
        socket.emit("getRoomPeers", (data) => {
          setPeers(data);
        });
      },
    );
  };
  const screenDisplay = async () => {
    const stream = await navigator.mediaDevices.getDisplayMedia({
      audio: false,
      video: true,
    });
    const displayTrack = stream.getVideoTracks()[0];
    paramsRef.current = {
      displayTrack,
      ...paramsRef.current,
    };

    await producerTransport.current?.produce({
      track: displayTrack,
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
    const producer = await producerTransport.current?.produce({
      track: paramsRef.current.videoTrack,
    });

    await producerTransport.current?.produce({
      track: paramsRef.current.audioTrack,
    });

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

    recvTransportRef.current = deviceRef.current?.createRecvTransport(
      transportOptions as mediasoupClient.types.TransportOptions,
    );
    recvTransportRef.current?.on(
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
    connectRecvTransport(
      recvTransportRef.current,
      producerId,
      transportOptions.id,
    );
  };

  // NOTE: avoid attaching listeners that access refs during render —
  // listeners are set up inside useEffect below.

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
    recvTransport,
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
        if (params.error) return;

        const consumer = await recvTransport.consume({
          id: params.id,
          producerId: params.producerId,
          kind: params.kind,
          rtpParameters: params.rtpParameters,
        });

        const track = consumer.track;
        const socketId = params.peer.socketId;

        setPeersMedia((prev) => {
          const prevPeer = prev[socketId] || {
            name: params.peer.name,
            mic: params.peer.mic,
            camera: params.peer.camera,
            videoStream: new MediaStream(),
            audioStream: new MediaStream(),
          };

          console.log("kind:", params.kind);
          if (params.kind === "video") {
            prevPeer.videoStream.addTrack(track);
          }

          if (params.kind === "audio") {
            prevPeer.audioStream.addTrack(track);
          }

          return {
            ...prev,
            [socketId]: prevPeer,
          };
        });

        socket.emit("consumer-resume", {
          serverConsumerId: params.serverConsumerId,
        });
      },
    );
  };

  useEffect(() => {
    socket.connect();

    socket.on("connect", async () => {
      console.log("connected:", socket.id);

      await getLocalStream();

      socket.on("new-producer", ({ producerId }) => {
        console.log("new producer:", producerId);
        signalNewConsumerTransport(producerId);
      });

      socket.on("room-peers", (data) => {
        console.log("room peers:", data);

        setPeers(data);

        setPeersMedia((prev) => {
          const updated = { ...prev };

          data.forEach((peer) => {
            console.log("peeeeer", peer);
            console.log("update", updated);
            const socketId = peer.id;

            if (updated[socketId]) {
              updated[socketId] = {
                ...updated[socketId],
                name: peer.name,
                mic: peer.mic,
                camera: peer.camera,
              };
            }
          });

          return updated;
        });
      });

      socket.on("producer-closed", ({ remoteProducerId }) => {
        console.log("producer closed:", remoteProducerId);

        const producerToClose = consumerTransports.current.find(
          (t) => t.producerId === remoteProducerId,
        );

        if (!producerToClose) return;

        try {
          producerToClose.consumer?.close();
          producerToClose.consumerTransport?.close();
        } catch (e) {
          console.error("error closing consumer:", e);
        }

        // remove from ref
        consumerTransports.current = consumerTransports.current.filter(
          (t) => t.producerId !== remoteProducerId,
        );

        // remove from UI
        setItems((prev) => prev.filter((item) => item.id !== remoteProducerId));
      });
    });
    return () => {
      socket.off("connect");
      socket.off("producer-closed");
      socket.disconnect();
    };
  }, []);

  return (
    <div className="w-full max-h-screen! min-h-screen! flex flex-col ">
      <Header userInfo={userInfo} />
      <div
        className={`min-h-full!  w-full antialiased grow grid grid-cols-12 `}
      >
        <div className="max-h-full min-h-full! col-span-9">
          {" "}
          <div className="bg-mainBack! h-full! grow grid grid-cols-1 grid-rows-12 min-w-full! ">
            <div className="row-span-10 w-full! p-3 flex flex-col items-center justify-center gap-5">
              <div
                className="gap-5 h-auto flex items-center justify-center overflow-auto"
                id="firstVideoSec"
              >
                <VideoSec
                  localStream={localStream}
                  userName={userInfo.name}
                  isYou
                  isVideoOff={isVideo}
                  muted={isVoice}
                />

                {Object.entries(peersMedia).map(([socketId, peer]) => (
                  <div key={socketId}>
                    <VideoSec
                      localStream={peer.videoStream}
                      userName={peer.name}
                      isVideoOff={peer.camera}
                      muted={peer.mic}
                    />

                    <audio
                      autoPlay
                      ref={(el) => {
                        if (el) el.srcObject = peer.audioStream;
                      }}
                    />
                  </div>
                ))}
              </div>

              <div className="gap-5 h-auto flex items-center justify-center overflow-auto"></div>
            </div>

            <div className="bg-background row-span-2">
              <Footer
                toggleVideo={toggleVideo}
                toggleAudio={toggleAudio}
                isVideoOff={isVideo}
                isMuted={isVoice}
                screenDisplay={screenDisplay}
              />
            </div>
          </div>
        </div>
        <div className="vc-sidebar col-span-3 max-h-full min-h-full! h-full! shadow-sm shadow-shadow grid grid-rows-12 ">
          <Sidebar peers={peers} />
        </div>
      </div>
    </div>
  );
};

export default Room;
