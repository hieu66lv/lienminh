"use client";
import { useEffect } from "react";
import { useSession } from "next-auth/react";
import { useRouter } from "next/navigation";

export default function AuthCallbackPage() {
  const { data: session, status } = useSession();
  const router = useRouter();

  useEffect(() => {
    if (status === "authenticated" && session?.user?.email) {
      // Get custom JWT token from our API
      fetch(`/api/auth/google-token?email=${encodeURIComponent(session.user.email)}`)
        .then((r) => r.json())
        .then((data) => {
          if (data.token) {
            localStorage.setItem("token", data.token);
            localStorage.setItem("user", JSON.stringify(data.user));
            router.push(data.user.role === "ADMIN" ? "/admin" : "/");
          } else {
            router.push("/login?error=google");
          }
        })
        .catch(() => router.push("/login?error=google"));
    } else if (status === "unauthenticated") {
      router.push("/login");
    }
  }, [status, session]);

  return (
    <div className="min-h-[80vh] flex items-center justify-center">
      <div className="text-center">
        <div className="animate-spin w-8 h-8 border-2 border-[#c8aa6e] border-t-transparent rounded-full mx-auto mb-4"></div>
        <p className="text-gray-400 text-sm">Đang đăng nhập...</p>
      </div>
    </div>
  );
}
