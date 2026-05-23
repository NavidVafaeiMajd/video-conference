import Image from "next/image";
import { useRoomContext } from "../[hooks]/roomNameContext";
import { useEffect, useState } from "react";
import { usePathname } from "next/navigation";

const Header = ({ userInfo }) => {
  const { roomName } = useRoomContext();
  const [copied, setCopied] = useState(false);
  const pathname = usePathname();
  const fullUrl =typeof window !== "undefined" ? window.location.origin + pathname : "";
  const copyLink = async () => {
    await navigator.clipboard.writeText(window.location.href);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };
  const [now, setNow] = useState(new Date());

  useEffect(() => {
    const interval = setInterval(() => {
      setNow(new Date());
    }, 1000); // update every minute

    return () => clearInterval(interval);
  }, []);

  const formattedDate = now.toLocaleDateString("en-US", {
    month: "long",
    day: "numeric",
    year: "numeric",
  });

  const formattedTime = now.toLocaleTimeString("en-US", {
    hour: "2-digit",
    minute: "2-digit",
  });
  return (
    <div className="vc-header shadow-sm shadow-shadow p-5 flex justify-between items-center h-[140px] row-span-2">
      <div className="flex gap-5 justify-center items-center">
        <span className="">
          <Image
            src="/mask-group.svg"
            alt="Video Chat"
            width={65}
            height={65}
          />
        </span>
        <div className="">
          <h2 className="text-2xl font-bold">{roomName} </h2>
          <span className="text-base text-secondary">
            {formattedDate} | {formattedTime}
          </span>
        </div>
      </div>

      <div className="flex gap-5 items-center">
        <div>
          <span className="flex">
            {" "}
            <Image
              src="/user.png"
              className="rounded-full bg-cover border-background  border-4 "
              alt="User"
              width={55}
              height={55}
            />
            <Image
              src="/user.png"
              className="rounded-full bg-cover border-background border-4 -ml-6"
              alt="User"
              width={55}
              height={55}
            />
            <Image
              src="/user.png"
              className="rounded-full bg-cover border-background border-4 -ml-6"
              alt="User"
              width={55}
              height={55}
            />
            <Image
              src="/user.png"
              className="rounded-full bg-cover border-background border-4 -ml-6"
              alt="User"
              width={55}
              height={55}
            />
            <span className="bg-secondaryBack text-blueText flex justify-center items-center w-[55px] h-[55px] -ml-6 rounded-full border-background border-4 ">
              +9
            </span>
          </span>
        </div>
        <div
          className="text-blueText bg-secondaryBack max-w-[211px] max-h-[55px] rounded-full flex p-6 justify-center items-center overflow-hidden cursor-pointer"
          onClick={copyLink}
        >
          <Image
            src="/link.svg"
            alt="User"
            width={34}
            height={34}
            className="w-20!"
          />
          <h2 className="w-1! h-5! bg-blueText! mx-2" />
          <span className="overflow-x-hidden overflow-y-hidden!">
            {fullUrl}
          </span>
        </div>
        {copied && <>Copied</>}
      </div>
      <div className="bg-thirdBack flex justify-between items-center gap-5 w-[366px] rounded-full px-8 h-[80px]">
        <div className="flex gap-5">
          <Image
            src="/user.png"
            className="rounded-full mask-cover border-background  "
            alt="User"
            width={55}
            height={55}
          />
          <div>
            <h3>{userInfo.name}</h3>
            <p className="text-secondary">Moderator</p>
          </div>
        </div>
        <Image src="/option.svg" alt="User" width={5} height={20} />
      </div>
    </div>
  );
};

export default Header;
