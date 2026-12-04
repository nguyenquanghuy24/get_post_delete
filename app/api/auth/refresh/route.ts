import { cookies } from "next/headers";
import { NextResponse } from "next/server";
import { signAuthToken, toPublicUser, verifyAuthToken } from "@/lib/auth";

export async function POST() {
  const token = (await cookies()).get("refreshToken")?.value;
  if (!token) return NextResponse.json({ message: "Unauthenticated." }, { status: 401 });
  try {
    const user = toPublicUser(await verifyAuthToken(token, "refresh"));
    const response = NextResponse.json({ ok: true });
    response.cookies.set("accessToken", await signAuthToken(user, "access"), { httpOnly: true, sameSite: "lax", secure: process.env.NODE_ENV === "production", path: "/", maxAge: 15 * 60 });
    return response;
  } catch { return NextResponse.json({ message: "Invalid refresh token." }, { status: 401 }); }
}
