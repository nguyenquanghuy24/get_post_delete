import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import ProfileClient from "./ProfileClient";
import { verifyAuthToken } from "@/lib/auth";

export const instant = false;

export default async function ProfilePage() {
  const cookieStore = await cookies();
  const accessToken = cookieStore.get("accessToken")?.value;
  const refreshToken = cookieStore.get("refreshToken")?.value;

  let hasValidSession = false;
  if (accessToken) {
    try {
      await verifyAuthToken(accessToken, "access");
      hasValidSession = true;
    } catch {
      hasValidSession = false;
    }
  }

  if (!hasValidSession && refreshToken) {
    try {
      await verifyAuthToken(refreshToken, "refresh");
      hasValidSession = true;
    } catch {
      hasValidSession = false;
    }
  }

  if (!hasValidSession) redirect("/login?next=/profile");
  return <ProfileClient />;
}
