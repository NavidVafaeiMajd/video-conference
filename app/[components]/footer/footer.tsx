import Image from "next/image";
import CameraBTN from "./cameraBTN";
import MicBTN from "./micBTN";
import MonitorBTN from "./monitorBTN";
import ExitBTN from "./exitBTN";

const Footer = ({
  toggleVideo,
  isVideoOff,
  isMuted,
  toggleAudio,
  screenDisplay
}) => {
  return (
    <div className="flex items-center justify-center h-full gap-4">
      <span
        onClick={() => {
          toggleVideo();
        }}
        className="cursor-pointer
"
      >
        <CameraBTN isVideoOff={isVideoOff} />
      </span>
      <span
        onClick={() => {
          toggleAudio();
        }}
        className="cursor-pointer
"
      >
        <MicBTN isMuted={isMuted} />
      </span>
      <span
        onClick={() => {
          screenDisplay()
        }}
      >
        <MonitorBTN />
      </span>
      <ExitBTN />
    </div>
  );
};

export default Footer;
