import { jwtVerify } from "jose";
import { NextRequest, NextResponse } from "next/server";

const GET = async (req: NextRequest): Promise<NextResponse> => {
  const token = req.cookies.get("authToken")?.value;
  const payload = token ? (await jwtVerify(token, new TextEncoder().encode(process.env.NEXT_PUBLIC_JWT_SECRET!))).payload : null;

  return NextResponse.json(payload);
};

export { GET };
