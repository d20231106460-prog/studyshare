"use client";

import { useState } from "react";
import { supabase } from "@/lib/supabase";
import { useSettings } from "@/app/SettingsContext";
import Link from "next/link";

export default function RegisterPage() {
  const { language } = useSettings();

  const [fullName, setFullName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [role, setRole] = useState("Pelajar");
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState("");

  // Kamus Bahasa (Localization Dictionary)
  const t = {
    ms: {
      badge: "PLATFORM PERKONGSIAN NOTA PEMBELAJARAN",
      leftTitle: "Pusat Rujukan & Perkongsian Ilmu Akademik Terlengkap",
      leftDesc:
        "Daftar akaun percuma untuk akses nota, bincang tugasan dan mudahkan urusan study harian anda.",
      copyright: "© 2026 StudyShare Inc. Hak Cipta Terpelihara.",
      title: "Daftar Akaun",
      subtitle: "Daftar akaun sistem StudyShare yang baharu.",
      fullNameLabel: "NAMA PENUH",
      fullNamePlaceholder: "Masukkan nama penuh anda",
      emailLabel: "E-MEL",
      emailPlaceholder: "contoh@email.com",
      passwordLabel: "KATA LALUAN",
      passwordPlaceholder: "Masukkan kata laluan",
      showPassTitle: "Lihat kata laluan",
      hidePassTitle: "Sembunyi kata laluan",
      roleLabel: "PERANAN (ROLE)",
      roleStudent: "Pelajar",
      roleLecturer: "Pensyarah / Guru",
      registerBtn: "Daftar Akaun",
      registering: "Mendaftar...",
      orDivider: "atau daftar dengan",
      hasAccount: "Sudah ada akaun?",
      loginLink: "Log Masuk",
    },
    en: {
      badge: "LEARNING NOTES SHARING PLATFORM",
      leftTitle: "Your All-in-One Academic Reference & Notes Hub",
      leftDesc:
        "Create a free account to access notes, discuss assignments, and make daily studying easier.",
      copyright: "© 2026 StudyShare Inc. All Rights Reserved.",
      title: "Create Account",
      subtitle: "Register a new StudyShare account.",
      fullNameLabel: "FULL NAME",
      fullNamePlaceholder: "Enter your full name",
      emailLabel: "EMAIL",
      emailPlaceholder: "example@email.com",
      passwordLabel: "PASSWORD",
      passwordPlaceholder: "Enter your password",
      showPassTitle: "Show password",
      hidePassTitle: "Hide password",
      roleLabel: "ROLE",
      roleStudent: "Student",
      roleLecturer: "Lecturer / Teacher",
      registerBtn: "Create Account",
      registering: "Registering...",
      orDivider: "or register with",
      hasAccount: "Already have an account?",
      loginLink: "Sign In",
    },
  }[language];

  const handleRegister = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setErrorMsg("");

    // 1. Proses Pendaftaran Akaun Supabase Auth
    const { data, error } = await supabase.auth.signUp({
      email,
      password,
      options: {
        data: {
          full_name: fullName,
          role: role,
          language: language,
        },
      },
    });

    if (error) {
      setErrorMsg(error.message);
      setLoading(false);
      return;
    }

    // 2. Pastikan role, nama penuh & bahasa pilihan turut disimpan terus ke jadual 'profiles'
    if (data?.user) {
      await supabase.from("profiles").upsert(
        {
          id: data.user.id,
          full_name: fullName,
          role: role,
          language: language,
        },
        { onConflict: "id" },
      );
    }

    window.location.href = "/login?registered=true";
    setLoading(false);
  };

  const handleOAuthLogin = async (provider: "google" | "azure") => {
    setErrorMsg("");
    const { error } = await supabase.auth.signInWithOAuth({
      provider,
      options: {
        redirectTo: `${window.location.origin}/auth/callback`,
      },
    });

    if (error) {
      setErrorMsg(error.message);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center p-4 relative overflow-x-hidden bg-[#050914] text-gray-100 font-sans">
      {/* Mengatasi masalah latar belakang putih daripada browser autofill */}
      <style jsx global>{`
        input:-webkit-autofill,
        input:-webkit-autofill:hover,
        input:-webkit-autofill:focus,
        input:-webkit-autofill:active {
          -webkit-background-clip: text !important;
          -webkit-text-fill-color: #ffffff !important;
          transition: background-color 5000s ease-in-out 0s !important;
          box-shadow: inset 0 0 20px 20px transparent !important;
        }
      `}</style>

      {/* Ambient Glow Effects */}
      <div className="absolute w-[500px] h-[500px] bg-[radial-gradient(circle,rgba(0,242,254,0.12)_0%,rgba(5,9,20,0)_70%)] -top-[150px] -left-[150px] rounded-full pointer-events-none"></div>
      <div className="absolute w-[550px] h-[550px] bg-[radial-gradient(circle,rgba(79,172,254,0.1)_0%,rgba(5,9,20,0)_70%)] -bottom-[200px] -right-[150px] rounded-full pointer-events-none"></div>

      {/* Main Container Card (Side-by-Side Glassmorphism Layout) */}
      <div className="w-full max-w-5xl bg-[#0c1427]/85 backdrop-blur-xl border border-white/10 rounded-3xl overflow-hidden grid grid-cols-1 lg:grid-cols-12 min-h-[640px] relative z-10 my-6 shadow-[0_25px_60px_-15px_rgba(0,0,0,0.7)]">
        {/* ================= LEFT PANEL: BRANDING & LOGO ================= */}
        <div className="lg:col-span-6 p-8 sm:p-12 flex flex-col justify-between border-b lg:border-b-0 lg:border-r border-slate-800/80 bg-gradient-to-b from-[#080d1a]/90 via-[#050914]/95 to-[#050914] relative">
          <div>
            <span className="inline-block px-3.5 py-1.5 rounded-full text-[10px] sm:text-xs font-bold tracking-wider text-cyan-400 bg-cyan-950/60 border border-cyan-500/30 uppercase">
              {t.badge}
            </span>
          </div>

          <div className="my-8 flex flex-col items-center justify-center text-center">
            {/* Fail gambar logo.jpg daripada folder public */}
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
                &ldquo;{t.leftDesc}&rdquo;
              </p>
            </div>
          </div>

          <div className="text-xs text-gray-500 text-center lg:text-left">
            {t.copyright}
          </div>
        </div>

        {/* ================= RIGHT PANEL: REGISTER FORM ================= */}
        <div className="lg:col-span-6 p-8 sm:p-12 flex flex-col justify-center bg-[#080d1a]/40">
          <div className="max-w-md w-full mx-auto space-y-5">
            {/* Form Header */}
            <div>
              <h2 className="text-2xl sm:text-3xl font-bold text-white tracking-tight">
                {t.title}
              </h2>
              <p className="text-sm text-gray-400 mt-1">{t.subtitle}</p>
            </div>

            {/* Error Alert Box */}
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

            {/* Registration Form */}
            <form onSubmit={handleRegister} className="space-y-4">
              {/* Nama Penuh Input */}
              <div className="space-y-1.5">
                <label className="block text-xs font-bold text-gray-300 uppercase tracking-wider">
                  {t.fullNameLabel}
                </label>
                <div className="flex items-center rounded-2xl px-4 py-3 bg-[#050914] border border-slate-700/60 focus-within:border-cyan-400 focus-within:ring-1 focus-within:ring-cyan-400/50 transition-all">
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
                      d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z"
                    />
                  </svg>
                  <input
                    type="text"
                    required
                    value={fullName}
                    onChange={(e) => setFullName(e.target.value)}
                    placeholder={t.fullNamePlaceholder}
                    className="bg-transparent w-full text-white text-sm placeholder-gray-500 focus:outline-none border-none p-0 focus:ring-0"
                  />
                </div>
              </div>

              {/* E-Mel Input */}
              <div className="space-y-1.5">
                <label className="block text-xs font-bold text-gray-300 uppercase tracking-wider">
                  {t.emailLabel}
                </label>
                <div className="flex items-center rounded-2xl px-4 py-3 bg-[#050914] border border-slate-700/60 focus-within:border-cyan-400 focus-within:ring-1 focus-within:ring-cyan-400/50 transition-all">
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

              {/* Kata Laluan Input */}
              <div className="space-y-1.5">
                <label className="block text-xs font-bold text-gray-300 uppercase tracking-wider">
                  {t.passwordLabel}
                </label>
                <div className="flex items-center rounded-2xl px-4 py-3 bg-[#050914] border border-slate-700/60 focus-within:border-cyan-400 focus-within:ring-1 focus-within:ring-cyan-400/50 transition-all">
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
                      d="M12 15v2m-6 4h12a2 2 0 002-2v-6a2 2 0 00-2-2H6a2 2 0 00-2 2v6a2 2 0 002 2zm10-10V7a4 4 0 00-8 0v4h8z"
                    />
                  </svg>
                  <input
                    type={showPassword ? "text" : "password"}
                    required
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder={t.passwordPlaceholder}
                    className="bg-transparent w-full text-white text-sm placeholder-gray-500 focus:outline-none border-none p-0 focus:ring-0"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword(!showPassword)}
                    className="text-cyan-400 hover:text-cyan-300 transition-colors focus:outline-none ml-2 shrink-0 cursor-pointer"
                    title={showPassword ? t.hidePassTitle : t.showPassTitle}
                  >
                    {showPassword ? (
                      <svg
                        className="w-5 h-5"
                        fill="none"
                        stroke="currentColor"
                        viewBox="0 0 24 24"
                      >
                        <path
                          strokeLinecap="round"
                          strokeLinejoin="round"
                          strokeWidth="1.8"
                          d="M13.875 18.825A10.05 10.05 0 0112 19c-7 0-11-8-11-8a18.45 18.45 0 015.06-5.94M9.9 4.24A9.12 9.12 0 0112 4c7 0 11 8 11 8a18.5 18.5 0 01-2.16 3.19m-6.72-1.07a3 3 0 11-4.24-4.24"
                        />
                        <line
                          x1="1"
                          y1="1"
                          x2="23"
                          y2="23"
                          stroke="currentColor"
                          strokeWidth="1.8"
                        />
                      </svg>
                    ) : (
                      <svg
                        className="w-5 h-5"
                        fill="none"
                        stroke="currentColor"
                        viewBox="0 0 24 24"
                      >
                        <path
                          strokeLinecap="round"
                          strokeLinejoin="round"
                          strokeWidth="1.8"
                          d="M15 12a3 3 0 11-6 0 3 3 0 016 0z"
                        />
                        <path
                          strokeLinecap="round"
                          strokeLinejoin="round"
                          strokeWidth="1.8"
                          d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z"
                        />
                      </svg>
                    )}
                  </button>
                </div>
              </div>

              {/* Peranan (Role) Select Input */}
              <div className="space-y-1.5">
                <label className="block text-xs font-bold text-gray-300 uppercase tracking-wider">
                  {t.roleLabel}
                </label>
                <div className="flex items-center rounded-2xl px-4 py-3 bg-[#050914] border border-slate-700/60 focus-within:border-cyan-400 focus-within:ring-1 focus-within:ring-cyan-400/50 transition-all">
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
                      d="M19 11H5m14 0a2 2 0 012 2v6a2 2 0 01-2 2H5a2 2 0 01-2-2v-6a2 2 0 012-2m14 0V9a2 2 0 00-2-2M5 11V9a2 2 0 012-2m0 0V5a2 2 0 012-2h6a2 2 0 012 2v2M7 7h10"
                    />
                  </svg>
                  <select
                    value={role}
                    onChange={(e) => setRole(e.target.value)}
                    className="bg-transparent w-full text-white text-sm focus:outline-none border-none p-0 focus:ring-0 cursor-pointer [&>option]:bg-[#080d1a] [&>option]:text-white"
                  >
                    <option value="Pelajar">{t.roleStudent}</option>
                    <option value="Pensyarah">{t.roleLecturer}</option>
                  </select>
                </div>
              </div>

              {/* Submit Button */}
              <button
                type="submit"
                disabled={loading}
                className="w-full py-3.5 px-4 rounded-xl text-slate-950 font-bold text-base bg-gradient-to-r from-cyan-400 to-blue-500 hover:opacity-95 hover:shadow-[0_0_25px_rgba(0,242,254,0.45)] hover:-translate-y-0.5 active:translate-y-0 transition-all duration-300 disabled:opacity-50 disabled:cursor-not-allowed cursor-pointer shadow-lg mt-3 flex items-center justify-center gap-2"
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
                    <span>{t.registering}</span>
                  </>
                ) : (
                  <span>{t.registerBtn}</span>
                )}
              </button>
            </form>

            {/* Divider */}
            <div className="relative flex items-center justify-center my-4">
              <div className="border-t border-slate-800 w-full"></div>
              <span className="bg-[#080d1a] px-3 text-xs text-gray-500 uppercase tracking-widest font-medium shrink-0">
                {t.orDivider}
              </span>
              <div className="border-t border-slate-800 w-full"></div>
            </div>

            {/* SSO Buttons */}
            <div className="grid grid-cols-2 gap-3">
              <button
                type="button"
                onClick={() => handleOAuthLogin("google")}
                className="flex items-center justify-center gap-2.5 py-2.5 px-4 rounded-xl text-sm font-medium text-gray-200 bg-[#111c38]/70 border border-white/10 hover:bg-[#1a294f]/90 hover:border-white/25 hover:-translate-y-0.5 transition-all cursor-pointer"
              >
                <svg className="w-4 h-4 shrink-0" viewBox="0 0 24 24">
                  <path
                    fill="#EA4335"
                    d="M12 5c1.6 0 3 .6 4.1 1.6l3.1-3.1C17.3 1.7 14.8 1 12 1 7.5 1 3.7 3.6 1.9 7.3l3.7 2.9C6.5 7.2 9 5 12 5z"
                  />
                  <path
                    fill="#4285F4"
                    d="M23.5 12.3c0-.8-.1-1.6-.2-2.3H12v4.5h6.5c-.3 1.5-1.1 2.8-2.4 3.7l3.7 2.9c2.2-2 3.7-5 3.7-8.8z"
                  />
                  <path
                    fill="#FBBC05"
                    d="M5.6 14.8c-.2-.7-.4-1.5-.4-2.3s.2-1.6.4-2.3L1.9 7.3C.7 9.7 0 10.8 0 12s.7 2.3 1.9 4.7l3.7-2.9z"
                  />
                  <path
                    fill="#34A853"
                    d="M12 23c3.2 0 6-1.1 8-3l-3.7-2.9c-1.1.7-2.5 1.2-4.3 1.2-3 0-5.5-2.2-6.4-5.2L1.9 16C3.7 19.7 7.5 23 12 23z"
                  />
                </svg>
                <span>Google</span>
              </button>

              <button
                type="button"
                onClick={() => handleOAuthLogin("azure")}
                className="flex items-center justify-center gap-2.5 py-2.5 px-4 rounded-xl text-sm font-medium text-gray-200 bg-[#111c38]/70 border border-white/10 hover:bg-[#1a294f]/90 hover:border-white/25 hover:-translate-y-0.5 transition-all cursor-pointer"
              >
                <svg className="w-4 h-4 shrink-0" viewBox="0 0 23 23">
                  <path fill="#f35325" d="M1 1h10v10H1z" />
                  <path fill="#81bc06" d="M12 1h10v10H1z" />
                  <path fill="#05a6f0" d="M1 12h10v10H1z" />
                  <path fill="#ffba08" d="M12 12h10v10H12z" />
                </svg>
                <span>Microsoft</span>
              </button>
            </div>

            {/* Login Link */}
            <div className="text-center pt-2">
              <p className="text-sm text-gray-400">
                {t.hasAccount}{" "}
                <Link
                  href="/login"
                  className="text-cyan-400 hover:text-cyan-300 font-semibold hover:underline ml-1 transition-colors"
                >
                  {t.loginLink}
                </Link>
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
