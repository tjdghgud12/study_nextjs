import { NextResponse } from "next/server";

const GET = async (): Promise<NextResponse> => {
  const response = NextResponse.redirect(new URL("/login", process.env.NEXT_PUBLIC_YEOYU_URL));

  response.cookies.set("authToken", "", {
    httpOnly: true,
    secure: true,
    sameSite: "strict",
    path: "/",
    maxAge: 0,
  });

  return response;
};

export { GET };
