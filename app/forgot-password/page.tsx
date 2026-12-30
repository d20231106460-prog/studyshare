"use client";

import { useState } from "react";
import { supabase } from "@/lib/supabase";
import { useSettings } from "@/app/SettingsContext";
import Link from "next/link";

export default function ForgotPasswordPage() {
  const { language } = useSettings();

  const [email, setEmail] = useState("");
  const [loading, setLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState("");
  const [successMsg, setSuccessMsg] = useState("");

  // Kamus Bahasa (Localization Dictionary)
  const t = {
    ms: {
      badge: "PLATFORM PERKONGSIAN NOTA PEMBELAJARAN",
      leftTitle: "Pusat Rujukan & Perkongsian Ilmu Akademik Terlengkap",
      leftDesc:
        "Keselamatan akaun anda keutamaan kami. Pulihkan kata laluan anda dengan mudah dalam beberapa langkah sahaja.",
      copyright: "© 2026 StudyShare Inc. Hak Cipta Terpelihara.",
      title: "Lupa Kata Laluan?",
      subtitle:
        "Masukkan e-mel yang berdaftar dengan akaun StudyShare anda. Kami akan menghantar pautan untuk menetapkan semula kata laluan anda.",
      successMessage:
        "Pautan penetapan semula kata laluan telah dihantar ke e-mel anda. Sila semak peti masuk (inbox) atau folder spam anda.",
      emailLabel: "E-MEL BERDAFTAR",
      emailPlaceholder: "Masukkan e-mel anda",
      submitBtn: "Hantar Pautan Penetapan Semula",
      submitting: "Menghantar Pautan...",
      backToLogin: "Kembali ke Log Masuk",
    },
    en: {
      badge: "LEARNING NOTES SHARING PLATFORM",
      leftTitle: "Your All-in-One Academic Reference & Notes Hub",
      leftDesc:
        "Your account security is our priority. Recover your password easily in just a few steps.",
      copyright: "© 2026 StudyShare Inc. All Rights Reserved.",
      title: "Forgot Password?",
      subtitle:
        "Enter the email registered with your StudyShare account. We will send you a link to reset your password.",
      successMessage:
        "A password reset link has been sent to your email. Please check your inbox or spam folder.",
      emailLabel: "REGISTERED EMAIL",
      emailPlaceholder: "Enter your email",
      submitBtn: "Send Reset Link",
      submitting: "Sending Link...",
      backToLogin: "Back to Sign In",
    },
  }[language];

  const handleResetPassword = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setErrorMsg("");
    setSuccessMsg("");

    // Hantar e-mel penetapan semula kata laluan melalui Supabase
    const { error } = await supabase.auth.resetPasswordForEmail(email, {
      redirectTo: `${window.location.origin}/reset-password`,
    });

    if (error) {
      setErrorMsg(error.message);
    } else {
      setSuccessMsg(t.successMessage);
      setEmail("");
    }
    setLoading(false);
  };

  return (
    <div className="min-h-screen flex items-center justify-center p-4 relative overflow-x-hidden bg-[#050914] text-gray-100 font-sans">
      {/* Ambient Background Glow Effects */}
      <div className="absolute w-[500px] h-[500px] bg-[radial-gradient(circle,rgba(0,242,254,0.12)_0%,rgba(5,9,20,0)_70%)] -top-[150px] -left-[150px] rounded-full pointer-events-none"></div>
      <div className="absolute w-[550px] h-[550px] bg-[radial-gradient(circle,rgba(79,172,254,0.1)_0%,rgba(5,9,20,0)_70%)] -bottom-[200px] -right-[150px] rounded-full pointer-events-none"></div>

      {/* Main Container Card */}
      <div className="w-full max-w-5xl bg-[#0c1427]/85 backdrop-blur-xl border border-white/10 rounded-3xl overflow-hidden grid grid-cols-1 lg:grid-cols-12 min-h-[580px] relative z-10 my-6 shadow-[0_25px_60px_-15px_rgba(0,0,0,0.7)]">
        {/* ================= LEFT PANEL: BRANDING & LOGO ================= */}
        <div className="lg:col-span-6 p-8 sm:p-12 flex flex-col justify-between border-b lg:border-b-0 lg:border-r border-slate-800/80 bg-gradient-to-b from-[#080d1a]/90 via-[#050914]/95 to-[#050914] relative">
          <div>
            <span className="inline-block px-3.5 py-1.5 rounded-full text-[10px] sm:text-xs font-bold tracking-wider text-cyan-400 bg-cyan-950/60 border border-cyan-500/30 uppercase">
              {t.badge}
            </span>
          </div>

          <div className="my-8 flex flex-col items-center justify-center text-center">
            <div className="relative group cursor-pointer mb-3">
              <div className="absolute -inset-2 bg-gradient-to-r from-cyan-400 to-blue-600 rounded-3xl blur-md opacity-20 group-hover:opacity-40 transition duration-500"></div>
              <div className="relative p-2 flex items-center justify-center">
                <img
                  src="/logo.jpg"
                  alt="StudyShare Logo"
                  className="w-48 sm:w-56 h-auto object-contain drop-shadow-[0_0_20px_rgba(0,242,254,0.3)]"
                />
              </div>
            </div>

            <div className="mt-6 pt-6 border-t border-slate-800/80 max-w-sm text-center">
              <h3 className="text-gray-200 font-semibold text-base sm:text-lg">
                {t.leftTitle}
              </h3>
              <p className="text-xs sm:text-sm text-gray-400 mt-2 leading-relaxed">
                {t.leftDesc}
              </p>
            </div>
          </div>

          <div className="text-xs text-gray-500 text-center lg:text-left">
            {t.copyright}
          </div>
        </div>

        {/* ================= RIGHT PANEL: FORGOT PASSWORD FORM ================= */}
        <div className="lg:col-span-6 p-8 sm:p-12 flex flex-col justify-center bg-[#080d1a]/40">
          <div className="max-w-md w-full mx-auto space-y-6">
            {/* Header */}
            <div>
              <h2 className="text-2xl sm:text-3xl font-bold text-white tracking-tight">
                {t.title}
              </h2>
              <p className="text-sm text-gray-400 mt-2 leading-relaxed">
                {t.subtitle}
              </p>
            </div>

            {/* Popup / Alert Notifikasi Berjaya */}
            {successMsg && (
              <div className="p-4 bg-emerald-500/10 border border-emerald-500/30 rounded-2xl text-emerald-400 text-xs sm:text-sm flex items-start gap-3 shadow-lg animate-fade-in">
                <svg
                  className="w-5 h-5 shrink-0 fill-current mt-0.5"
                  viewBox="0 0 20 20"
                >
                  <path
                    fillRule="evenodd"
                    d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z"
                    clipRule="evenodd"
                  />
                </svg>
                <span>{successMsg}</span>
              </div>
            )}

            {/* Alert Notifikasi Ralat */}
            {errorMsg && (
              <div className="p-3.5 bg-red-500/10 border border-red-500/30 rounded-xl text-red-400 text-xs sm:text-sm flex items-center gap-2.5">
                <svg
                  className="w-4 h-4 shrink-0 fill-current"
                  viewBox="0 0 20 20"
                >
                  <path
                    fillRule="evenodd"
                    d="M18 10a8 8 0 11-16 0 8 8 0 0116 0zm-7 4a1 1 0 11-2 0 1 1 0 012 0zm-1-9a1 1 0 00-1 1v4a1 1 0 102 0V6a1 1 0 00-1-1z"
                    clipRule="evenodd"
                  />
                </svg>
                <span>{errorMsg}</span>
              </div>
            )}

            {/* Form */}
            <form onSubmit={handleResetPassword} className="space-y-5">
              {/* E-Mel Input */}
              <div className="space-y-2">
                <label className="block text-xs font-bold text-gray-300 uppercase tracking-wider">
                  {t.emailLabel}
                </label>
                <div className="flex items-center rounded-2xl px-4 py-3.5 bg-[#050914] border border-slate-700/60 focus-within:border-cyan-400 focus-within:ring-1 focus-within:ring-cyan-400/50 transition-all">
                  <svg
                    className="w-5 h-5 text-gray-400 mr-3 shrink-0"
                    fill="none"
                    stroke="currentColor"
                    viewBox="0 0 24 24"
                  >
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      strokeWidth="1.8"
                      d="M3 8l7.89 5.26a2 2 0 002.22 0L21 8M5 19h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z"
                    />
                  </svg>
                  <input
                    type="email"
                    required
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder={t.emailPlaceholder}
                    className="bg-transparent w-full text-white text-sm placeholder-gray-500 focus:outline-none border-none p-0 focus:ring-0"
                  />
                </div>
              </div>

              {/* Submit Button */}
              <button
                type="submit"
                disabled={loading}
                className="w-full py-3.5 px-4 rounded-xl text-slate-950 font-bold text-base bg-gradient-to-r from-cyan-400 to-blue-500 hover:opacity-95 hover:shadow-[0_0_25px_rgba(0,242,254,0.45)] hover:-translate-y-0.5 active:translate-y-0 transition-all duration-300 disabled:opacity-50 disabled:cursor-not-allowed cursor-pointer shadow-lg mt-2 flex items-center justify-center gap-2"
              >
                {loading ? (
                  <>
                    <svg
                      className="animate-spin h-5 w-5 text-slate-950"
                      viewBox="0 0 24 24"
                      fill="none"
                    >
                      <circle
                        className="opacity-25"
                        cx="12"
                        cy="12"
                        r="10"
                        stroke="currentColor"
                        strokeWidth="4"
                      ></circle>
                      <path
                        className="opacity-75"
                        fill="currentColor"
                        d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"
                      ></path>
                    </svg>
                    <span>{t.submitting}</span>
                  </>
                ) : (
                  <span>{t.submitBtn}</span>
                )}
              </button>
            </form>

            {/* Back to Login Link */}
            <div className="text-center pt-3 border-t border-slate-800">
              <Link
                href="/login"
                className="text-sm text-cyan-400 hover:text-cyan-300 font-semibold hover:underline transition-colors inline-flex items-center gap-1.5"
              >
                <svg
                  className="w-4 h-4"
                  fill="none"
                  stroke="currentColor"
                  viewBox="0 0 24 24"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth="2"
                    d="M10 19l-7-7m0 0l7-7m-7 7h18"
                  />
                </svg>
                {t.backToLogin}
              </Link>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
