const useTransport = ({
  producerTransport,
  paramsRef,
  socket,
  deviceRef,
  rtpCapabilitiesRef,
  mediasoupClient,
  getProducers,
}) => {

    /////////////////////this section for transport ans producer
    //////////////////////////////////////////////////
    ////////////////////////////////////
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
  return { createDevice, createSendTransport };
};
 
export default useTransport;