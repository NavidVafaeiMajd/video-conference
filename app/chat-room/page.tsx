import Footer from "../[components]/footer/footer";

const Page = () => {
  return (
    <div className="bg-mainBack! h-full! grow grid grid-cols-1 grid-rows-12 min-w-full!">
      <div className="row-span-10">chat room</div>
      <div className="bg-background row-span-2">
        <Footer />
      </div>
    </div>
  );
};

export default Page;
