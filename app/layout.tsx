import type { Metadata } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import "./globals.css";
import JoinedProvider from "./[hooks]/joinContext";
import UserInfoProvider from "./[hooks]/userInfoContext";
import RoomProvider from "./[hooks]/roomNameContext";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: "Create Room",
  description: "Generated Video Chat Room",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="en"
      className={`${geistSans.variable} ${geistMono.variable} h-full antialiased`}
    >
      <JoinedProvider>
        <UserInfoProvider>
          <RoomProvider>
            <body className="min-h-screen! container m-auto">{children}</body>
          </RoomProvider>
        </UserInfoProvider>
      </JoinedProvider>
    </html>
  );
}
