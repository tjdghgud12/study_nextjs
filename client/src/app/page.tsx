import Image from "next/image";
import api from "../lib/axios";
import AvatarSlide from "./globalComponents/AvatarSlide";

const Home = async (): Promise<React.ReactElement> => {
  const counselor = (
    await api.get("/counselors", {
      headers: {
        Referer: process.env.NEXT_PUBLIC_YEOYU_URL,
      },
    })
  ).data;
  const dumyCounselor: {
    name: string;
    phone: string;
    email: string;
    avatarUrl: string;
  }[] = [
    { name: "이름1", phone: "+821012345678", email: "1@qweasd.com", avatarUrl: "/globe.svg" },
    { name: "이름2", phone: "+821012345678", email: "2@qweasd.com", avatarUrl: "/globe.svg" },
    { name: "이름3", phone: "+821012345678", email: "3@qweasd.com", avatarUrl: "/globe.svg" },
    { name: "이름4", phone: "+821012345678", email: "4@qweasd.com", avatarUrl: "/globe.svg" },
    { name: "이름5", phone: "+821012345678", email: "5@qweasd.com", avatarUrl: "/globe.svg" },
  ];

  return (
    <main className="w-full font-sans grid grid-rows-[auto] items-center justify-items-center gap-3 my-auto">
      <div className="flex mx-auto">
        <div className="w-[100px] h-[100px] lg:size-[150px] relative">
          <Image src="/yeoyuy-logo.jpg" alt="yeoyuy logo" fill priority sizes="(max-width: 768px) 100px, 150px" />
        </div>
        <div className="my-auto">
          <h1 className="text-lg lg:text-4xl">당신의 지금 이 순간을 여유가 함께합니다.</h1>
        </div>
      </div>

      <div className="w-[90%] aspect-video mx-auto lg:w-[50%]">
        <video className="w-full h-full rounded-lg shadow-lg" src="/videos/dummy-video-cat.mp4" controls muted autoPlay={false} loop />
      </div>
      <div className="w-[90%] overflow-hidden mx-auto">
        <AvatarSlide counselor={[...dumyCounselor, ...counselor]} />
      </div>
    </main>
  );
};

export default Home;
