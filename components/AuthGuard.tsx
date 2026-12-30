"use client";

import { Suspense, useEffect, useState } from "react";
import { usePathname, useRouter } from "next/navigation";
import { supabase } from "@/lib/supabase";

// Senarai halaman yang DIBENARKAN diakses tanpa log masuk
const PUBLIC_ROUTES = ["/login", "/register", "/forgot-password"];

function AuthGuardInner({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const router = useRouter();
  const [authorized, setAuthorized] = useState(false);
  const [mounted, setMounted] = useState(false);

  const isPublicRoute = PUBLIC_ROUTES.some(
    (route) => pathname === route || pathname.startsWith(`${route}/`),
  );

  useEffect(() => {
    setMounted(true);
    let isMounted = true;

    async function verifySession() {
      // Kalau berada di halaman awam (contoh: /login), terus benarkan paparan
      if (isPublicRoute) {
        if (isMounted) setAuthorized(true);
        return;
      }

      const {
        data: { user },
      } = await supabase.auth.getUser();

      if (!user) {
        if (isMounted) setAuthorized(false);
        router.replace("/login");
      } else {
        if (isMounted) setAuthorized(true);
      }
    }

    verifySession();

    // Pantau jika pengguna log keluar atau sesi tamat tempoh
    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange((event, session) => {
      if ((event === "SIGNED_OUT" || !session) && !isPublicRoute) {
        setAuthorized(false);
        router.replace("/login");
      }
    });

    return () => {
      isMounted = false;
      subscription.unsubscribe();
    };
  }, [pathname, isPublicRoute, router]);

  // Sekat paparan seketika semasa menyemak sesi (dan pastikan server/client render sama)
  if (!mounted || (!authorized && !isPublicRoute)) {
    return (
      <div className="min-h-screen bg-[#050914] text-gray-400 flex items-center justify-center text-sm">
        Menyemak sesi log masuk...
      </div>
    );
  }

  return <>{children}</>;
}

export default function AuthGuard({ children }: { children: React.ReactNode }) {
  return (
    <Suspense
      fallback={
        <div className="min-h-screen bg-[#050914] text-gray-400 flex items-center justify-center text-sm">
          Menyemak sesi log masuk...
        </div>
      }
    >
      <AuthGuardInner>{children}</AuthGuardInner>
    </Suspense>
  );
}
