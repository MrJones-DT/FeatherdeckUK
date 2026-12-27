import React from 'react';

export const CloudBackground: React.FC = () => {
  return (
    <div
      className="pointer-events-none fixed inset-0 overflow-hidden"
      aria-hidden="true"
    >
      <svg
        className="h-full w-full opacity-[0.11]"
        xmlns="http://www.w3.org/2000/svg"
        width="100%"
        height="100%"
      >
        <defs>
          <pattern
            id="featherdeck-clouds"
            width="360"
            height="240"
            patternUnits="userSpaceOnUse"
          >
            {/* Upper stylized woodblock cloud */}
            <path
              d="M36 74h132c9 0 16-6 16-14s-7-14-16-14h-4c-2-13-14-22-28-22-10 0-19 5-24 13-5-4-11-6-18-6-15 0-27 11-29 25H36c-7 0-12 4-12 9s5 9 12 9Z"
              fill="#b7e1e6"
            />
            <path
              d="M52 84h88"
              stroke="#b7e1e6"
              strokeWidth="2"
              strokeLinecap="round"
              opacity="0.65"
            />
            {/* Secondary small wisp */}
            <path
              d="M240 52h74c6 0 10-4 10-9s-4-9-10-9h-3c-2-8-9-14-18-14-8 0-15 5-17 12-3-2-6-3-10-3-9 0-16 6-18 14h-8c-4 0-7 2-7 5s3 4 7 4Z"
              fill="#d2eef0"
              opacity="0.7"
            />
            {/* Lower drifting cloud */}
            <path
              d="M150 186h156c10 0 18-7 18-16s-8-16-18-16h-6c-3-15-16-26-32-26-11 0-21 5-27 14-6-4-13-7-21-7-17 0-31 12-33 28h-37c-8 0-14 5-14 11s6 12 14 12Z"
              fill="#9fd2d9"
            />
            <path
              d="M180 198h102"
              stroke="#9fd2d9"
              strokeWidth="2"
              strokeLinecap="round"
              opacity="0.6"
            />
            {/* Left edge trailing cloud */}
            <path
              d="M-24 166h96c7 0 13-5 13-11s-6-11-13-11h-4c-2-10-11-17-22-17-8 0-16 4-20 11-4-3-9-5-15-5-12 0-21 8-23 19h-12c-5 0-9 3-9 7s4 7 9 7Z"
              fill="#c4e6ea"
              opacity="0.75"
            />
            {/* Tiny distant curl accents */}
            <path
              d="M110 120c10-6 22-6 32 0"
              fill="none"
              stroke="#d2eef0"
              strokeWidth="1.5"
              strokeLinecap="round"
              opacity="0.45"
            />
            <path
              d="M300 108c8-5 18-5 26 0"
              fill="none"
              stroke="#d2eef0"
              strokeWidth="1.5"
              strokeLinecap="round"
              opacity="0.45"
            />
          </pattern>
        </defs>
        <rect width="100%" height="100%" fill="url(#featherdeck-clouds)" />
      </svg>
    </div>
  );
};
