"use client";

import AvartarCard from "@/app/globalComponents/Avatar";
import { Button } from "@/components/ui/button";
import { parsePhoneNumberFromString } from "libphonenumber-js";
import { Plus } from "lucide-react";
import Link from "next/link";

const AvatarSlide = ({
  counselor,
}: {
  counselor: {
    name: string;
    phone: string;
    email: string;
    avatarUrl: string;
  }[];
}): React.ReactElement => {
  return (
    <div className="w-full flex border rounded-lg items-center px-3 ">
      <div className="w-[95%] flex items-center overflow-hidden min-w-0 relative">
        <div className="w-[8%] pointer-events-none absolute inset-y-0 left-0 z-20 bg-gradient-to-r from-white to-white/0" />
        <div className="w-[8%] pointer-events-none absolute inset-y-0 right-0 z-20 bg-gradient-to-l from-white to-white/0" />
        <div className="flex items-center gap-3 animate-marquee py-2 px-3">
          {counselor.concat(counselor).map((c, i) => {
            const phone = parsePhoneNumberFromString(c.phone, "KR")?.formatInternational();
            return (
              <div key={`first-${c.email}-${i}`} className="flex-shrink-0">
                <AvartarCard name={c.name} phone={phone ? phone : ""} email={c.email} avatarUrl={c.avatarUrl} />
              </div>
            );
          })}
        </div>
      </div>
      <Button size="icon" className="mx-3 size-10 rounded-full flex-shrink-0 z-10">
        <Link href="/counselor">
          <Plus className="h-4 w-4" />
        </Link>
      </Button>
    </div>
  );
};

export default AvatarSlide;
