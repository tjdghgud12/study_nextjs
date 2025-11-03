export const runtime = "nodejs"; // Node.js Runtime 사용

import api from "@/lib/axios";
import { AxiosError } from "axios";
import { SignJWT } from "jose";
import { NextResponse } from "next/server";

const POST = async (req: Request): Promise<NextResponse> => {
  try {
    const { id, password } = await req.json();
    const res = await api.post(
      `/login`,
      { id, password },
      {
        headers: {
          Referer: process.env.NEXT_PUBLIC_YEOYU_URL,
        },
      },
    );

    const token = await new SignJWT({ id: res.data.id, role: res.data.role })
      .setProtectedHeader({ alg: "HS256" })
      .setExpirationTime("1h")
      .sign(new TextEncoder().encode(process.env.NEXT_PUBLIC_JWT_SECRET!));

    const NextRes = NextResponse.json(res.data);
    NextRes.cookies.set("authToken", token, {
      httpOnly: true, // 클라이언트 JS 접근 불가
      secure: process.env.NODE_ENV === "production",
      path: "/", // 모든 경로에서 접근 가능
      maxAge: 1800, // 1시간
      sameSite: "lax", // CSRF 방지
    });

    return NextRes;
  } catch (err) {
    if (err instanceof AxiosError) {
      return NextResponse.json(
        {
          ok: false,
          message: err.response?.data?.message || "로그인 실패",
        },
        { status: err.response?.status || 500 },
      );
    } else return NextResponse.json({ ok: false, message: "알 수 없는 에러" }, { status: 500 });
  }
};

export { POST };
