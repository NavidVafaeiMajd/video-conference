
export default function Home() {
  return (
    <div className="flex flex-col h-screen flex-1 items-center justify-center bg-back">
      <div className="bg-thirdBack p-10 rounded-2xl flex flex-col gap-5">
        <h1 className="font-bold text-3xl">Wellcome to VideoChat App</h1>
        <p className="flex justify-center text-secondary mb-5">You can complete filed to create room.</p>
        <input
          type="text"
          name=""
          className="p-3 bg-secondaryBack rounded-2xl"
          placeholder="Video Chat Title"
          id=""
        />
        <input
          type="text"
          name=""
          className="p-3 bg-secondaryBack rounded-2xl"
          placeholder="Your Full Name"
          id=""
        />
        <button
          type="button"
          name=""
          className="p-3 bg-blueText text-background font-bold rounded-2xl"
          id=""
        >Create Chat Room</button>
      </div>
    </div>
  );
}
