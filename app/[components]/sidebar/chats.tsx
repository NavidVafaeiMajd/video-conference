import Image from "next/image";

const Chats = () => {
  return (
    <>
      <div className="grid grid-cols-6 gap-2 max-w-full ">
        <div className="flex items-center gap-1 col-span-1">
          {" "}
          <Image
            src="/user.png"
            className="rounded-full mask-cover border-background  "
            alt="User"
            width={55}
            height={55}
          />
        </div>
        <div className="bg-background p-5 rounded-4xl col-span-5">
          <p className="text-sm text-secondary">Jack hgfhfghfgh</p>
          <p className="text-base ">some mesage fdghgfhfghsfdjghd hgjkfhk hgjghfjkjkhd6u jkfcuyikt hgjhgj</p>
          <p className="text-sm text-secondary flex justify-end">11:30</p>
        </div>

      </div>
    </>
  );
};

export default Chats;
