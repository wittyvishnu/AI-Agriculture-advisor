"use client";

import { useAuth } from "@/context/auth-context.jsx";
import { useRouter } from "next/navigation";
import { useEffect } from "react";
import { Leaf } from "lucide-react";

export default function AuthLayout({ children }) {
  const { token, isLoading } = useAuth();
  const router = useRouter();

  useEffect(() => {
    if (!isLoading && token) {
      router.push("/user/panel");
    }
  }, [token, isLoading, router]);

  if (isLoading) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-background">
        <div className="animate-pulse flex items-center gap-2 text-primary">
          <Leaf className="size-6" />
          <span className="text-lg font-semibold">Loading...</span>
        </div>
      </div>
    );
  }

  if (token) return null;

  return (
    <div className="flex min-h-screen">
      <div className="hidden lg:flex lg:w-1/2 bg-primary items-center justify-center relative overflow-hidden">
        <div className="absolute inset-0 bg-[url('data:image/svg+xml;base64,PHN2ZyB3aWR0aD0iNjAiIGhlaWdodD0iNjAiIHZpZXdCb3g9IjAgMCA2MCA2MCIgeG1sbnM9Imh0dHA6Ly93d3cudzMub3JnLzIwMDAvc3ZnIj48ZyBmaWxsPSJub25lIiBmaWxsLXJ1bGU9ImV2ZW5vZGQiPjxnIGZpbGw9InJnYmEoMjU1LDI1NSwyNTUsMC4wNSkiPjxwYXRoIGQ9Ik0zNiAxOGMtNi42MjcgMC0xMiA1LjM3My0xMiAxMnM1LjM3MyAxMiAxMiAxMiAxMi01LjM3MyAxMi0xMi01LjM3My0xMi0xMi0xMnoiLz48L2c+PC9nPjwvc3ZnPg==')] opacity-30" />
        <div className="relative z-10 flex flex-col items-center gap-6 px-8 text-center">
          <div className="flex items-center gap-3">
            <Leaf className="size-12 text-primary-foreground" />
            <h1 className="text-4xl font-bold tracking-tight text-primary-foreground">
              AgriAdvisor
            </h1>
          </div>
          <p className="max-w-md text-lg leading-relaxed text-primary-foreground/80">
            Smart agriculture management platform. Manage your crops, generate
            API keys, and get expert advisory insights.
          </p>
        </div>
      </div>
      <div className="flex flex-1 items-center justify-center px-6 py-12 bg-background">
        <div className="w-full max-w-md">{children}</div>
      </div>
    </div>
  );
}
