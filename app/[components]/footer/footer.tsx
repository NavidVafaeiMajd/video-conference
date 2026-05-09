import Image from "next/image";
import CameraBTN from "./cameraBTN";
import MicBTN from "./micBTN";
import MonitorBTN from "./monitorBTN";
import ExitBTN from "./exitBTN";

const Footer = () => {
    return (
        <div className="flex items-center justify-center h-full gap-4">
            <CameraBTN />
            <MicBTN/>
            <MonitorBTN />
            <ExitBTN/>
      </div>
    );
}
 
export default Footer;