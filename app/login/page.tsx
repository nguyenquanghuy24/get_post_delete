"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { zodResolver } from "@hookform/resolvers/zod";
import { useForm } from "react-hook-form";
import { z } from "zod";
import { ApiError, apiRequest } from "@/services/api";
import { useAuthStore, type AuthUser } from "@/stores/auth-store";
import { useCartStore } from "@/stores/cart-store";

const schema = z.object({ username: z.string().trim().min(1, "Vui lòng nhập tên đăng nhập."), password: z.string().min(1, "Vui lòng nhập mật khẩu.") });
type LoginValues = z.infer<typeof schema>;

function safeNext() {
  const value = new URLSearchParams(window.location.search).get("next");
  return value && value.startsWith("/") && !value.startsWith("//") ? value : "/profile";
}

export default function LoginPage() {
  const router = useRouter();
  const user = useAuthStore((state) => state.user);
  const setUser = useAuthStore((state) => state.setUser);
  const hydrateForUser = useCartStore((state) => state.hydrateForUser);
  const [serverError, setServerError] = useState("");
  const { register, handleSubmit, formState: { errors, isSubmitting } } = useForm<LoginValues>({ resolver: zodResolver(schema) });

  useEffect(() => { if (user) router.replace(safeNext()); }, [router, user]);

  async function onSubmit(values: LoginValues) {
    setServerError("");
    try {
      const data = await apiRequest<{ user: AuthUser }>("/api/auth/login", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(values) });
      setUser(data.user);
      hydrateForUser(data.user.id);
      router.replace(safeNext());
    } catch (error) {
      if (error instanceof ApiError && error.status === 401) setServerError("Tên đăng nhập hoặc mật khẩu không đúng.");
      else setServerError("Máy chủ hoặc mạng đang gặp lỗi. Vui lòng thử lại.");
    }
  }

  return (
    <main className="flex min-h-screen items-center justify-center bg-gray-100 px-4 py-10 text-gray-800">
      <section className="w-full max-w-md rounded-lg bg-white p-6 shadow">
        <h1 className="mb-2 text-2xl font-bold">Đăng nhập</h1>
        <p className="mb-6 text-sm text-gray-600">Đăng nhập để xem trang cá nhân.</p>
        <form onSubmit={handleSubmit(onSubmit)} className="space-y-4" noValidate>
          <div><label htmlFor="username" className="mb-1 block text-sm font-medium">Tên đăng nhập</label><input id="username" autoComplete="username" {...register("username")} className="w-full rounded border border-gray-300 px-3 py-2" />{errors.username && <p className="mt-1 text-sm text-red-600">{errors.username.message}</p>}</div>
          <div><label htmlFor="password" className="mb-1 block text-sm font-medium">Mật khẩu</label><input id="password" type="password" autoComplete="current-password" {...register("password")} className="w-full rounded border border-gray-300 px-3 py-2" />{errors.password && <p className="mt-1 text-sm text-red-600">{errors.password.message}</p>}</div>
          {serverError && <p role="alert" className="text-sm text-red-600">{serverError}</p>}
          <button type="submit" disabled={isSubmitting} className="w-full rounded bg-blue-600 py-2 text-white disabled:cursor-not-allowed disabled:opacity-50">{isSubmitting ? "Đang đăng nhập..." : "Đăng nhập"}</button>
        </form>
        <p className="mt-4 text-sm">Chưa có tài khoản? <Link href="/register" className="text-blue-600 hover:underline">Đăng ký</Link></p>
      </section>
    </main>
  );
}
