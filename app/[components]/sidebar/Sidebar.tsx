import Image from "next/image";
import Participants from "./participants";
import Chats from "./chats";

const Sidebar = ({ peers }) => {
  return (
    <>
      <div className=" h-full! row-span-10">
        <div className="h-1/2 max-h-1/2! flex flex-col  ">
          <div className="p-5 border-b-1 border-[#101010] font-bold">
            <h2>Participants</h2>
          </div>
          <div className="bg-thirdBack grow max-h-full  p-5 overflow-auto ">
            <div className=" max-h-full overflow-auto flex flex-col gap-3  pr-2!">
              {peers.map((peerInfo) => {
                              return <Participants peerInfo={peerInfo} />;

              })}
            </div>
          </div>
        </div>
        <div className="h-1/2  max-h-1/2! flex flex-col  ">
          <div className="p-5 border-b-1 border-[#101010] font-bold">
            <h2>Chats</h2>
          </div>
          <div className="bg-thirdBack grow max-h-full  p-5 overflow-auto">
            <div className=" max-h-full overflow-auto flex flex-col gap-3 pr-2!">
              <Chats />
              <Chats />
              <Chats />
            </div>
          </div>
        </div>
      </div>

      <div className="row-span-2 p-5 flex justify-center items-center">
        <input
          type="text"
          placeholder="Type Something..."
          className="bg-thirdBack w-full! rounded-full p-5"
        />
      </div>
    </>
  );
};

export default Sidebar;
