import { NextResponse } from "next/server";
import { z } from "zod";
import { createUser, findUserByEmail, findUserByUsername, toPublicUser } from "@/lib/auth";

const schema = z.object({ fullName: z.string().trim().min(1), username: z.string().trim().min(3), email: z.string().trim().email(), password: z.string().min(6) });

export async function POST(request: Request) {
  const parsed = schema.safeParse(await request.json());
  if (!parsed.success) return NextResponse.json({ message: "Invalid registration data." }, { status: 400 });
  if (await findUserByUsername(parsed.data.username) || await findUserByEmail(parsed.data.email)) return NextResponse.json({ message: "Username or email already exists." }, { status: 409 });
  const user = await createUser(parsed.data);
  return NextResponse.json({ user: toPublicUser(user) }, { status: 201 });
}
