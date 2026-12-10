"use client";

export const dynamic = "force-dynamic";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { supabase } from "@/lib/supabase";
import { useSettings } from "@/app/SettingsContext";

export default function LogoutPage() {
  const router = useRouter();
  const { language } = useSettings();
  const [status, setStatus] = useState<"signing_out" | "signed_out">(
    "signing_out",
  );
  const [countdown, setCountdown] = useState(5);

  const t = {
    ms: {
      signingOutTitle: "Sedang Log Keluar...",
      signingOutDesc: "Sila tunggu sebentar sementara sesi anda ditamatkan.",
      signedOutTitle: "Anda Telah Berjaya Log Keluar",
      signedOutDesc:
        "Terima kasih kerana menggunakan StudyShare. Sesi akaun anda telah ditamatkan dengan selamat.",
      redirectNotice: "Mengalihkan ke halaman log masuk dalam",
      seconds: "saat...",
      loginAgainBtn: "Log Masuk Semula",
      homeBtn: "Kembali ke Halaman Utama",
    },
    en: {
      signingOutTitle: "Signing Out...",
      signingOutDesc: "Please wait a moment while we end your session.",
      signedOutTitle: "You Have Been Logged Out",
      signedOutDesc:
        "Thank you for using StudyShare. Your account session has been securely ended.",
      redirectNotice: "Redirecting to login page in",
      seconds: "seconds...",
      loginAgainBtn: "Log In Again",
      homeBtn: "Back to Home",
    },
  }[language];

  // 1. Tamatkan sesi Supabase sebaik sahaja halaman dibuka
  useEffect(() => {
    const performLogout = async () => {
      await supabase.auth.signOut();
      setStatus("signed_out");
    };
    performLogout();
  }, []);

  // 2. Kiraan detik automatik ke halaman /login
  useEffect(() => {
    if (status !== "signed_out") return;

    const timer = setInterval(() => {
      setCountdown((prev) => {
        if (prev <= 1) {
          clearInterval(timer);
          router.push("/login");
          return 0;
        }
        return prev - 1;
      });
    }, 1000);

    return () => clearInterval(timer);
  }, [status, router]);

  return (
    <div className="min-h-screen bg-[#090e1a] text-white flex items-center justify-center p-4">
      <div className="w-full max-w-md bg-[#0f1626] border border-slate-800 rounded-3xl p-8 text-center shadow-2xl">
        {/* Ikon Status */}
        <div className="w-16 h-16 mx-auto mb-5 rounded-2xl bg-cyan-500/10 border border-cyan-500/30 flex items-center justify-center text-cyan-400">
          {status === "signing_out" ? (
            <svg
              className="w-8 h-8 animate-spin"
              fill="none"
              viewBox="0 0 24 24"
            >
              <circle
                className="opacity-25"
                cx="12"
                cy="12"
                r="10"
                stroke="currentColor"
                strokeWidth="4"
              />
              <path
                className="opacity-75"
                fill="currentColor"
                d="M4 12a8 8 0 018-8v8H4z"
              />
            </svg>
          ) : (
            <svg
              className="w-8 h-8"
              fill="none"
              stroke="currentColor"
              viewBox="0 0 24 24"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth="2"
                d="M17 16l4-4m0 0l-4-4m4 4H7m6 4v1a3 3 0 01-3 3H6a3 3 0 01-3-3V7a3 3 0 013-3h4a3 3 0 013 3v1"
              />
            </svg>
          )}
        </div>

        {/* Tajuk & Penerangan */}
        <h1 className="text-2xl font-extrabold text-white mb-2">
          {status === "signing_out" ? t.signingOutTitle : t.signedOutTitle}
        </h1>
        <p className="text-sm text-slate-400 leading-relaxed mb-6">
          {status === "signing_out" ? t.signingOutDesc : t.signedOutDesc}
        </p>

        {/* Butang Tindakan & Kiraan Masa */}
        {status === "signed_out" && (
          <>
            <p className="text-xs text-cyan-400 mb-6">
              {t.redirectNotice} <span className="font-bold">{countdown}</span>{" "}
              {t.seconds}
            </p>

            <div className="space-y-3">
              <Link
                href="/login"
                className="block w-full py-3 rounded-xl bg-gradient-to-r from-cyan-500 to-blue-600 hover:from-cyan-400 hover:to-blue-500 text-slate-950 font-bold text-sm transition shadow-lg shadow-cyan-500/20"
              >
                {t.loginAgainBtn}
              </Link>

              <Link
                href="/"
                className="block w-full py-2.5 rounded-xl bg-slate-800/80 hover:bg-slate-800 border border-slate-700 text-slate-300 hover:text-white font-semibold text-xs transition"
              >
                {t.homeBtn}
              </Link>
            </div>
          </>
        )}
      </div>
    </div>
  );
}
