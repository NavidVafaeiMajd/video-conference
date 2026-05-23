import Image from "next/image";

const Participants = ({ peerInfo }) => {
  return (
    <>
      <div className="flex justify-between bg-background p-3 rounded-full">
        <div className="flex items-center gap-4">
          {" "}
          <Image
            src="/user.png"
            className="rounded-full mask-cover border-background  "
            alt="User"
            width={55}
            height={55}
          />
          <h2>{peerInfo.name}</h2>
        </div>
        <div className="flex gap-3">
          {peerInfo.mic && (          <Image
            src="/Mic=On.svg"
            className="rounded-full mask-cover border-background  "
            alt="User"
            width={24}
            height={24}
          />)}

          {peerInfo.camera && (
            <>
              {" "}
              <Image
                src="/Video=On.svg"
                className="rounded-full mask-cover border-background  "
                alt="User"
                width={24}
                height={24}
              />
            </>
          )}
        </div>
      </div>
    </>
  );
};

export default Participants;
