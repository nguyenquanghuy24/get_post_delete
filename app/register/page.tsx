"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { zodResolver } from "@hookform/resolvers/zod";
import { useForm } from "react-hook-form";
import { z } from "zod";
import { ApiError, apiRequest } from "@/services/api";
import { useAuthStore } from "@/stores/auth-store";

const schema = z.object({ fullName: z.string().trim().min(1, "Vui lòng nhập họ tên."), username: z.string().trim().min(3, "Username cần ít nhất 3 ký tự."), email: z.string().trim().email("Email không hợp lệ."), password: z.string().min(6, "Mật khẩu cần ít nhất 6 ký tự."), confirmPassword: z.string().min(1, "Vui lòng nhập lại mật khẩu.") }).refine((values) => values.password === values.confirmPassword, { path: ["confirmPassword"], message: "Mật khẩu nhập lại không khớp." });
type RegisterValues = z.infer<typeof schema>;

export default function RegisterPage() {
  const router = useRouter();
  const user = useAuthStore((state) => state.user);
  const [serverError, setServerError] = useState("");
  const { register, handleSubmit, formState: { errors, isSubmitting } } = useForm<RegisterValues>({ resolver: zodResolver(schema) });
  useEffect(() => { if (user) router.replace("/profile"); }, [router, user]);

  async function onSubmit(values: RegisterValues) {
    setServerError("");
    try {
      await apiRequest("/api/auth/register", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ fullName: values.fullName, username: values.username, email: values.email, password: values.password }) });
      router.replace("/login");
    } catch (error) {
      setServerError(error instanceof ApiError && error.status === 409 ? "Username đã tồn tại." : "Không thể đăng ký. Vui lòng thử lại.");
    }
  }

  return <main className="flex min-h-screen items-center justify-center bg-gray-100 px-4 py-10 text-gray-800"><section className="w-full max-w-md rounded-lg bg-white p-6 shadow"><h1 className="mb-6 text-2xl font-bold">Đăng ký</h1><form onSubmit={handleSubmit(onSubmit)} className="space-y-3" noValidate>
    {(["fullName", "username", "email", "password", "confirmPassword"] as const).map((field) => <div key={field}><label htmlFor={field} className="mb-1 block text-sm font-medium">{field === "fullName" ? "Họ tên" : field === "confirmPassword" ? "Nhập lại mật khẩu" : field === "password" ? "Mật khẩu" : field === "username" ? "Username" : "Email"}</label><input id={field} type={field.includes("password") ? "password" : field === "email" ? "email" : "text"} {...register(field)} className="w-full rounded border border-gray-300 px-3 py-2" />{errors[field] && <p className="mt-1 text-sm text-red-600">{errors[field]?.message}</p>}</div>)}
    {serverError && <p role="alert" className="text-sm text-red-600">{serverError}</p>}<button type="submit" disabled={isSubmitting} className="w-full rounded bg-blue-600 py-2 text-white disabled:cursor-not-allowed disabled:opacity-50">{isSubmitting ? "Đang đăng ký..." : "Đăng ký"}</button></form><p className="mt-4 text-sm">Đã có tài khoản? <Link href="/login" className="text-blue-600 hover:underline">Đăng nhập</Link></p></section></main>;
}
