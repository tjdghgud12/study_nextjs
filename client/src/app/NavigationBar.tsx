"use client";

import { NavigationMenu, NavigationMenuContent, NavigationMenuItem, NavigationMenuLink, NavigationMenuList, NavigationMenuTrigger } from "@/components/ui/navigation-menu";
import { useLoginUserInfo } from "@/store/useLoginUserInfo";
import Link from "next/link";
import { usePathname } from "next/navigation";

const NavigationBar = (): React.ReactElement => {
  const pathName = usePathname();
  const { id, role, setLoginUserInfo } = useLoginUserInfo((state) => state);

  if (pathName.includes("login") || pathName.includes("signup")) return <></>;

  return (
    <NavigationMenu viewport={false} className="hidden ml-auto lg:flex">
      <NavigationMenuList className="w-full">
        <div className="flex gap-2">
          {role === "admin" ? (
            <NavigationMenuItem className="flex h-fit">
              <NavigationMenuLink asChild className="text-lg">
                <Link href="/admin">Admin</Link>
              </NavigationMenuLink>
            </NavigationMenuItem>
          ) : (
            <></>
          )}

          <NavigationMenuItem className="flex h-fit">
            <NavigationMenuLink asChild className="text-lg">
              <Link href={`/notice`}>공지사항</Link>
            </NavigationMenuLink>
          </NavigationMenuItem>

          {role && id ? (
            <>
              <NavigationMenuItem className="flex h-fit">
                <NavigationMenuLink asChild className="text-lg">
                  <Link href={`/userInfo?type=${role}&id=${id}`}>마이페이지</Link>
                </NavigationMenuLink>
              </NavigationMenuItem>
              <NavigationMenuItem
                className="flex h-fit"
                onClick={() => {
                  const resUserInfo = { id: null, role: null, name: null };
                  setLoginUserInfo(resUserInfo);
                }}
              >
                <NavigationMenuLink asChild className="text-lg">
                  <Link href="/logout">로그아웃</Link>
                </NavigationMenuLink>
              </NavigationMenuItem>
            </>
          ) : (
            <>
              <NavigationMenuItem className="flex h-fit">
                <NavigationMenuLink asChild className="text-lg">
                  <Link href="/login">로그인</Link>
                </NavigationMenuLink>
              </NavigationMenuItem>
              <NavigationMenuItem className="flex h-fit">
                <NavigationMenuTrigger className="h-auto text-lg">회원가입</NavigationMenuTrigger>
                <NavigationMenuContent>
                  <ul className="grid gap-4">
                    <li>
                      <NavigationMenuLink asChild className="text-lg">
                        <Link href="/signup?type=counselor">상담사</Link>
                      </NavigationMenuLink>
                      <NavigationMenuLink asChild className="text-lg">
                        <Link href="/signup?type=user">일반</Link>
                      </NavigationMenuLink>
                    </li>
                  </ul>
                </NavigationMenuContent>
              </NavigationMenuItem>
            </>
          )}
        </div>
      </NavigationMenuList>
    </NavigationMenu>
  );
};

export default NavigationBar;
