import * as mediasoupClient from "mediasoup-client";

const useConsume = ({ socket, recvTransportRef, deviceRef, setPeersMedia }) => {
    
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
    return { signalNewConsumerTransport };
};
 
export default useConsume;