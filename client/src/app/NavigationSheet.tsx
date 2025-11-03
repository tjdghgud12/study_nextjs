"use client";

import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from "@/components/ui/accordion";
import { Sheet, SheetContent, SheetDescription, SheetTitle, SheetTrigger } from "@/components/ui/sheet";
import { useLoginUserInfo } from "@/store/useLoginUserInfo";
import { Menu } from "lucide-react";
import Link from "next/link";
import React, { useState } from "react";

const NavigationSheet = (): React.ReactElement => {
  const { id, role, name, setLoginUserInfo } = useLoginUserInfo((state) => state);
  const [open, setOpen] = useState(false);

  return (
    <div className="absolute right-0 lg:hidden">
      <Sheet open={open} onOpenChange={setOpen}>
        <SheetDescription />
        <SheetTrigger className="p-2">
          <Menu />
        </SheetTrigger>
        <SheetContent className="text-gray-600 gap-5">
          <SheetTitle>{name ? <p>{name}님</p> : <></>}</SheetTitle>
          {role === "admin" && (
            <Link href="/admin" className="w-[80%] border-b font-bold px-3">
              Admin
            </Link>
          )}

          {role && id ? (
            <>
              <Link href={`/userInfo?type=${role}&id=${id}`} className="w-[80%] border-b px-3 font-bold">
                마이페이지
              </Link>
              <Link
                href="/logout"
                className="w-[80%] border-b px-3 font-bold"
                onClick={() => {
                  const resUserInfo = { id: null, role: null, name: null };
                  setLoginUserInfo(resUserInfo);
                }}
              >
                로그아웃
              </Link>
            </>
          ) : (
            <>
              <Link href="/login" className="w-[80%] border-b px-3 font-bold">
                로그인
              </Link>

              <Accordion type="single" collapsible className="w-[80%]" defaultValue="signup">
                <AccordionItem value="signup">
                  <AccordionTrigger className="border-b px-3 font-bold text-right py-0 ml-auto">회원가입</AccordionTrigger>
                  <AccordionContent className="pt-3">
                    <nav aria-label="회원가입 하위 메뉴">
                      <ul className="flex flex-col gap-3">
                        <li className="w-[95%] border-b px-3 font-bold ml-auto">
                          <Link href="/signup?type=user">일반</Link>
                        </li>
                        <li className="w-[95%] border-b px-3 font-bold ml-auto">
                          <Link href="/signup?type=counselor">상담사</Link>
                        </li>
                      </ul>
                    </nav>
                  </AccordionContent>
                </AccordionItem>
              </Accordion>
            </>
          )}
        </SheetContent>
      </Sheet>
    </div>
  );
};

export default NavigationSheet;
