import { cookies } from "next/headers";
import { NextResponse } from "next/server";
import { toPublicUser, verifyAuthToken } from "@/lib/auth";

export async function GET() {
  const token = (await cookies()).get("accessToken")?.value;
  if (!token) return NextResponse.json({ message: "Unauthenticated." }, { status: 401 });
  try { return NextResponse.json(toPublicUser(await verifyAuthToken(token, "access"))); }
  catch { return NextResponse.json({ message: "Unauthenticated." }, { status: 401 }); }
}
