"use client";

const MainMicBTN = () => {
  const active = false;

  if (active) {
    return (
      <div>
        <svg
          width="25"
          height="25"
          viewBox="0 0 25 25"
          fill="none"
          className="bg-blueText w-[40px] h-[40px] rounded-full p-2 "
          xmlns="http://www.w3.org/2000/svg"
        >
          <path
            d="M12.0191 15.5249C14.2327 15.5249 16.0256 13.732 16.0256 11.5185V6.00963C16.0256 3.79608 14.2327 2.0032 12.0191 2.0032C9.80557 2.0032 8.0127 3.79608 8.0127 6.00963V11.5185C8.0127 13.732 9.80557 15.5249 12.0191 15.5249Z"
            stroke="white"
            stroke-width="1.66129"
            stroke-linecap="round"
            stroke-linejoin="round"
          />
          <path
            d="M4.35693 9.6655V11.3682C4.35693 15.595 7.79245 19.0305 12.0192 19.0305C16.246 19.0305 19.6815 15.595 19.6815 11.3682V9.6655"
            stroke="white"
            stroke-width="1.66129"
            stroke-linecap="round"
            stroke-linejoin="round"
          />
          <path
            d="M10.627 6.44034C11.5284 6.10981 12.51 6.10981 13.4114 6.44034"
            stroke="white"
            stroke-width="1.66129"
            stroke-linecap="round"
            stroke-linejoin="round"
          />
          <path
            d="M11.2178 8.56376C11.7486 8.42353 12.2995 8.42353 12.8304 8.56376"
            stroke="white"
            stroke-width="1.66129"
            stroke-linecap="round"
            stroke-linejoin="round"
          />
          <path
            d="M12.0195 19.0305V22.0354"
            stroke="white"
            stroke-width="1.66129"
            stroke-linecap="round"
            stroke-linejoin="round"
          />
        </svg>
      </div>
    );
  } else {
    return (
      <>
        <svg
          width="25"
          height="25"
          viewBox="0 0 25 25"
          fill="none"
          className="bg-[#FF3236] w-[40px] h-[40px] rounded-full p-2 "
          xmlns="http://www.w3.org/2000/svg"
        >
          <path
            d="M16.0256 6.31012V6.00963C16.0256 3.79608 14.2327 2.0032 12.0191 2.0032C9.80557 2.0032 8.0127 3.79608 8.0127 6.00963V11.0177"
            stroke="white"
            stroke-width="1.66129"
            stroke-linecap="round"
            stroke-linejoin="round"
          />
          <path
            d="M9.05469 14.2128C9.78586 15.0241 10.8476 15.5249 12.0194 15.5249C14.233 15.5249 16.0259 13.732 16.0259 11.5185V11.0177"
            stroke="white"
            stroke-width="1.66129"
            stroke-linecap="round"
            stroke-linejoin="round"
          />
          <path
            d="M6.79102 16.9772C8.16322 18.2493 9.99616 19.0305 12.0194 19.0305C16.2462 19.0305 19.6817 15.595 19.6817 11.3682V9.6655"
            stroke="white"
            stroke-width="1.66129"
            stroke-linecap="round"
            stroke-linejoin="round"
          />
          <path
            d="M4.35693 9.6655V11.3682C4.35693 12.4299 4.56727 13.4315 4.9579 14.353"
            stroke="white"
            stroke-width="1.66129"
            stroke-linecap="round"
            stroke-linejoin="round"
          />
          <path
            d="M20.1025 2.84457L3.93652 19.0205"
            stroke="white"
            stroke-width="1.66129"
            stroke-linecap="round"
            stroke-linejoin="round"
          />
          <path
            d="M11.0176 3.00482V6.00964"
            stroke="white"
            stroke-width="1.66129"
            stroke-linecap="round"
            stroke-linejoin="round"
          />
          <path
            d="M12.0195 19.0305V22.0354"
            stroke="white"
            stroke-width="1.66129"
            stroke-linecap="round"
            stroke-linejoin="round"
          />
        </svg>
      </>
    );
  }
};

export default MainMicBTN;
