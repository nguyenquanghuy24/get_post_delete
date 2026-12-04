import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import ProfileClient from "./ProfileClient";
import { verifyAuthToken } from "@/lib/auth";

export const instant = false;

export default async function ProfilePage() {
  const token = (await cookies()).get("accessToken")?.value;
  if (!token) redirect("/login?next=/profile");
  try { await verifyAuthToken(token, "access"); } catch { redirect("/login?next=/profile"); }
  return <ProfileClient />;
}
