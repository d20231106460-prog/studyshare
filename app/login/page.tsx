"use client";

import { useState, useRef, useEffect } from "react";
import { supabase } from "@/lib/supabase";
import { useSettings } from "@/app/SettingsContext";

export default function LoginPage() {
  const { language, setLanguage } = useSettings();

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState("");

  // State untuk dropdown bahasa
  const [isLangOpen, setIsLangOpen] = useState(false);
  const langRef = useRef<HTMLDivElement>(null);

  const languages = [
    { code: "ms", label: "Bahasa Melayu", flag: "MY" },
    { code: "en", label: "English", flag: "GB" },
  ];

  // Kamus Bahasa (Localization Dictionary)
  const t = {
    ms: {
      badge: "PLATFORM PERKONGSIAN NOTA PEMBELAJARAN",
      leftTitle: "Platform Rujukan & Perkongsian Bahan Pembelajaran",
      leftDesc:
        "Log masuk untuk mendapatkan pelbagai nota, bahan rujukan dan panduan pembelajaran terkini.",
      copyright: "© 2026 StudyShare.com. Hak Cipta Terpelihara.",
      title: "Log Masuk Akaun",
      subtitle: "Sila masukkan e-mel dan kata laluan anda",
      emailLabel: "E-Mel",
      emailPlaceholder: "nama@contoh.com",
      passwordLabel: "Kata Laluan",
      forgotPassword: "Lupa Kata Laluan?",
      showPassTitle: "Lihat kata laluan",
      hidePassTitle: "Sembunyikan kata laluan",
      loginBtn: "Log Masuk",
      loggingIn: "Mengesahkan...",
      noAccount: "Belum mempunyai akaun?",
      registerLink: "Daftar Akaun Baharu",
      langPreferred: "Pilihan Bahasa",
    },
    en: {
      badge: "LEARNING NOTES SHARING PLATFORM",
      leftTitle: "Reference & Learning Material Sharing Platform",
      leftDesc:
        "Log in to access various notes, reference materials, and the latest study guides.",
      copyright: "© 2026 StudyShare.com. All Rights Reserved.",
      title: "Account Sign In",
      subtitle: "Please enter your email and password",
      emailLabel: "Email",
      emailPlaceholder: "name@example.com",
      passwordLabel: "Password",
      forgotPassword: "Forgot Password?",
      showPassTitle: "Show password",
      hidePassTitle: "Hide password",
      loginBtn: "Sign In",
      loggingIn: "Verifying...",
      noAccount: "Don't have an account?",
      registerLink: "Create New Account",
      langPreferred: "Preferred Language",
    },
  }[language];

  // Tutup dropdown bahasa jika klik di luar
  useEffect(() => {
    function handleClickOutside(event: MouseEvent) {
      if (langRef.current && !langRef.current.contains(event.target as Node)) {
        setIsLangOpen(false);
      }
    }
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setErrorMsg("");

    const { data, error } = await supabase.auth.signInWithPassword({
      email,
      password,
    });

    if (error) {
      setErrorMsg(error.message);
      setLoading(false);
    } else {
      // Simpan bahasa pilihan ke localStorage & Supabase supaya Dashboard auto ikut
      if (typeof window !== "undefined") {
        localStorage.setItem("language", language);
      }
      if (data.user) {
        await supabase
          .from("profiles")
          .update({ language })
          .eq("id", data.user.id);
      }
      window.location.href = "/dashboard";
    }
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

        {/* ================= RIGHT PANEL: LOGIN FORM ================= */}
        <div className="lg:col-span-6 p-8 sm:p-12 flex flex-col justify-center bg-[#080d1a]/40 relative">
          {/* Butang Pilihan Bahasa (Penjuru Kanan Atas) */}
          <div className="absolute top-6 right-6 z-30" ref={langRef}>
            <button
              type="button"
              onClick={() => setIsLangOpen(!isLangOpen)}
              className="flex items-center gap-1.5 px-3 py-2 rounded-xl bg-[#050914] border border-slate-700/80 text-gray-200 hover:text-white hover:border-cyan-500/60 transition-all text-xs font-semibold cursor-pointer"
            >
              <svg
                className="w-4 h-4 text-cyan-400"
                fill="none"
                stroke="currentColor"
                viewBox="0 0 24 24"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth="2"
                  d="M21 12a9 9 0 01-9 9m9-9a9 9 0 00-9-9m9 9H3m9 9a9 9 0 01-9-9m9 9c1.657 0 3-4.03 3-9s-1.343-9-3-9m0 18c-1.657 0-3-4.03-3-9s1.343-9 3-9m-9 9a9 9 0 019-9"
                />
              </svg>
              <span className="uppercase">{language}</span>
              <svg
                className={`w-3.5 h-3.5 transition-transform ${
                  isLangOpen ? "rotate-180" : ""
                }`}
                fill="none"
                stroke="currentColor"
                viewBox="0 0 24 24"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth="2"
                  d="M19 9l-7 7-7-7"
                />
              </svg>
            </button>

            {isLangOpen && (
              <div className="absolute right-0 mt-2 w-48 bg-[#0c1427] border border-slate-800 rounded-2xl shadow-xl p-2 z-50">
                <div className="text-[10px] font-bold text-gray-500 uppercase px-3 py-1.5 tracking-wider">
                  {t.langPreferred}
                </div>
                {languages.map((lang) => (
                  <button
                    key={lang.code}
                    type="button"
                    onClick={() => {
                      setLanguage(lang.code as "ms" | "en");
                      setIsLangOpen(false);
                    }}
                    className={`w-full flex items-center justify-between px-3 py-2 rounded-xl text-xs font-semibold transition-colors cursor-pointer ${
                      language === lang.code
                        ? "bg-cyan-500/10 text-cyan-400 border border-cyan-500/20"
                        : "text-gray-300 hover:bg-slate-800/80 hover:text-white"
                    }`}
                  >
                    <span className="flex items-center gap-2">
                      <span className="text-[10px] font-bold opacity-80">
                        {lang.flag}
                      </span>
                      <span>{lang.label}</span>
                    </span>
                    {language === lang.code && (
                      <svg
                        className="w-4 h-4 text-cyan-400"
                        fill="none"
                        stroke="currentColor"
                        viewBox="0 0 24 24"
                      >
                        <path
                          strokeLinecap="round"
                          strokeLinejoin="round"
                          strokeWidth="2.5"
                          d="M5 13l4 4L19 7"
                        />
                      </svg>
                    )}
                  </button>
                ))}
              </div>
            )}
          </div>

          <div className="max-w-md w-full mx-auto space-y-6 mt-6 sm:mt-0">
            {/* Header */}
            <div>
              <h2 className="text-2xl sm:text-3xl font-bold text-white tracking-tight">
                {t.title}
              </h2>
              <p className="text-sm text-gray-400 mt-2 leading-relaxed">
                {t.subtitle}
              </p>
            </div>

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
            <form onSubmit={handleLogin} className="space-y-4">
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
                <div className="flex justify-between items-center">
                  <label className="block text-xs font-bold text-gray-300 uppercase tracking-wider">
                    {t.passwordLabel}
                  </label>
                  <a
                    href="/forgot-password"
                    className="text-xs text-cyan-400 hover:text-cyan-300 font-semibold hover:underline"
                  >
                    {t.forgotPassword}
                  </a>
                </div>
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
                    placeholder="••••••••"
                    className="bg-transparent w-full text-white text-sm placeholder-gray-500 focus:outline-none border-none p-0 focus:ring-0"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword(!showPassword)}
                    className="ml-3 text-cyan-400 hover:text-cyan-300 transition-colors shrink-0 cursor-pointer"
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
                          d="M13.875 18.825A10.05 10.05 0 0112 19c-4.478 0-8.268-2.943-9.543-7a9.97 9.97 0 011.563-3.029m5.858.908a3 3 0 114.243 4.243M9.878 9.878l4.242 4.242M9.88 9.88l-3.29-3.29m7.532 7.532l3.29 3.29M3 3l3.59 3.59m0 0A9.953 9.953 0 0112 5c4.478 0 8.268 2.943 9.543 7a10.025 10.025 0 01-4.132 5.411m0 0L21 21"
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
                    <span>{t.loggingIn}</span>
                  </>
                ) : (
                  <span>{t.loginBtn}</span>
                )}
              </button>
            </form>

            {/* Link ke pendaftaran */}
            <div className="text-center pt-3 border-t border-slate-800">
              <p className="text-xs text-gray-400">
                {t.noAccount}{" "}
                <a
                  href="/register"
                  className="text-cyan-400 hover:text-cyan-300 font-bold hover:underline transition-colors"
                >
                  {t.registerLink}
                </a>
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
