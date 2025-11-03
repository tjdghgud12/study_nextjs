import { jwtVerify } from "jose";
import type { NextRequest } from "next/server";
import { NextResponse } from "next/server";

export async function middleware(req: NextRequest) {
  const { pathname } = req.nextUrl;
  const requestHeaders = new Headers(req.headers);

  // 1. 로그인 여부 체크 (예시: 쿠키에 토큰이 있는지)
  const token = req.cookies.get("authToken")?.value;

  // 2. 특정 페이지 접근 제어
  if (pathname.startsWith("/admin")) {
    if (!token) {
      return NextResponse.redirect(new URL("/login", req.url));
    }

    try {
      // 토큰 검증 및 payload 디코딩
      const { payload } = await jwtVerify(token, new TextEncoder().encode(process.env.NEXT_PUBLIC_JWT_SECRET!));

      // role이 admin이 아닌 경우 차단
      if (payload.role !== "admin") {
        requestHeaders.set("x-is-404", "true");
        return NextResponse.rewrite(new URL("/404", req.url), { request: { headers: requestHeaders } });
      }
    } catch (err) {
      requestHeaders.set("x-is-404", "true");
      console.error("JWT 검증 실패:", err);
      return NextResponse.rewrite(new URL("/404", req.url), { request: { headers: requestHeaders } });
    }
  }

  if (pathname.startsWith("/userInfo")) {
    if (!token) return NextResponse.redirect(new URL("/login", req.url));
  }

  if (pathname.startsWith("/signup") || pathname.startsWith("/login")) {
    if (token) {
      return NextResponse.redirect(new URL("/", req.url));
    }
  }

  // 통과
  return NextResponse.next();
}

export const config = {
  matcher: ["/admin/:path*", "/signup/:path*", "/login/:path*", "/userInfo/:path*"],
};
