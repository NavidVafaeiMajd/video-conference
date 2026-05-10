import Footer from "../[components]/footer/footer";
import VideoSec from "../[components]/main/videoSec";

const Page = () => {
  return (
    <div className="bg-mainBack! h-full! grow grid grid-cols-1 grid-rows-12 min-w-full! ">
      <div className="row-span-10 w-full!  p-3 flex flex-col gap-5">
        <div className=" gap-5  h-auto flex items-center justify-center overflow-auto ">
          <VideoSec />
          <VideoSec />
        </div>
        <div className=" gap-5  h-auto flex items-center justify-center overflow-auto ">
          <VideoSec />
          <VideoSec />
          <VideoSec />
        </div>
      </div>

      <div className="bg-background row-span-2">
        <Footer />
      </div>
    </div>
  );
};

export default Page;
