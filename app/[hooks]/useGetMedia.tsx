const useGetMedia = ({ paramsRef, setLocalStream , joinRoom }) => {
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

  return { getLocalStream, screenDisplay };
};
 
export default useGetMedia;