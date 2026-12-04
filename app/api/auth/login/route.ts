import { NextResponse } from "next/server";
import { findUserByUsername, signAuthToken, toPublicUser, verifyPassword, dummyUserToPublicUser, type StoredUser } from "@/lib/auth";

const API_BASE_URL = process.env.NEXT_PUBLIC_API_URL;

export async function POST(request: Request) {
  const body = await request.json();
  let user = await findUserByUsername(String(body.username ?? ""));

  if (user) {
    if (!(await verifyPassword(String(body.password ?? ""), user))) return NextResponse.json({ message: "Invalid credentials." }, { status: 401 });
  } else {
    if (!API_BASE_URL) return NextResponse.json({ message: "API is not configured." }, { status: 500 });
    const response = await fetch(`${API_BASE_URL}/auth/login`, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ username: body.username, password: body.password, expiresInMins: 15 }) });
    if (!response.ok) return NextResponse.json({ message: "Invalid credentials." }, { status: 401 });
    const data = await response.json();
    user = { ...dummyUserToPublicUser(data), passwordHash: "", passwordSalt: "" } satisfies StoredUser;
  }

  const publicUser = toPublicUser(user);
  const result = NextResponse.json({ user: publicUser });
  result.cookies.set("accessToken", await signAuthToken(publicUser, "access"), { httpOnly: true, sameSite: "lax", secure: process.env.NODE_ENV === "production", path: "/", maxAge: 15 * 60 });
  result.cookies.set("refreshToken", await signAuthToken(publicUser, "refresh"), { httpOnly: true, sameSite: "lax", secure: process.env.NODE_ENV === "production", path: "/", maxAge: 7 * 24 * 60 * 60 });
  return result;
}
