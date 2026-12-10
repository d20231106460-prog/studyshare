"use client";

import { useState } from "react";
import { useSettings } from "@/app/SettingsContext";

export default function SettingsPage() {
  const { theme, setTheme, language, setLanguage } = useSettings();

  // State local bagi notifikasi
  const [emailNotifications, setEmailNotifications] = useState(true);
  const [downloadAlerts, setDownloadAlerts] = useState(true);
  const [savedSuccess, setSavedSuccess] = useState(false);

  const handleSaveSettings = (e: React.FormEvent) => {
    e.preventDefault();
    setSavedSuccess(true);
    setTimeout(() => setSavedSuccess(false), 3000);
  };

  // Kamus Bahasa (Localization Dictionary)
  const t = {
    ms: {
      title: "Tetapan Akaun & Aplikasi",
      subtitle:
        "Pengaturan tema, bahasa, notifikasi, dan maklumat aplikasi StudyShare.",
      saved: "Tetapan anda berjaya disimpan!",
      appearance: "Pilihan Tema (Appearance)",
      appearanceDesc: "Pilih penampilan visual untuk antara muka platform.",
      dark: "Mod Gelap (Dark)",
      darkDesc: "Sesuai untuk persekitaran malam & penjimatan mata.",
      light: "Mod Cerah (Light)",
      lightDesc: "Latar belakang terang dan kontras tinggi.",
      system: "Mengikut Sistem",
      systemDesc: "Automatik mengikut tetapan peranti anda.",
      langTitle: "Bahasa (Language)",
      langDesc: "Pilih bahasa perantara untuk aplikasi StudyShare.",
      notifTitle: "Notifikasi (Notifications)",
      notifDesc: "Tetapkan pemberitahuan e-mel dan amaran muat turun.",
      emailNotif: "Notifikasi E-mel",
      emailNotifDesc:
        "Terima makluman kemaskini nota baharu atau pengumuman kursus.",
      downloadAlert: "Pemberitahuan Muat Turun",
      downloadAlertDesc:
        "Makluman apabila pengguna lain memuat naik atau menyukai nota anda.",
      appInfoTitle: "StudyShare Web App",
      appVersion: "Versi Semasa:",
      maintainedBy: "Diselenggara oleh StudyShare Dev Team © 2026",
      saveBtn: "Simpan Tetapan",
    },
    en: {
      title: "Account & App Settings",
      subtitle:
        "Configure theme, language, notifications, and StudyShare application info.",
      saved: "Your settings have been saved successfully!",
      appearance: "Theme Appearance",
      appearanceDesc: "Choose visual appearance for the platform interface.",
      dark: "Dark Mode",
      darkDesc: "Ideal for night environments & reduced eye strain.",
      light: "Light Mode",
      lightDesc: "Bright background with high contrast.",
      system: "System Default",
      systemDesc: "Automatically matches your device settings.",
      langTitle: "Language",
      langDesc: "Select preferred language for StudyShare app.",
      notifTitle: "Notifications",
      notifDesc: "Manage email notifications and download alerts.",
      emailNotif: "Email Notifications",
      emailNotifDesc:
        "Receive alerts on new notes updates or course announcements.",
      downloadAlert: "Download Alerts",
      downloadAlertDesc:
        "Get notified when someone uploads or likes your notes.",
      appInfoTitle: "StudyShare Web App",
      appVersion: "Current Version:",
      maintainedBy: "Maintained by StudyShare Dev Team © 2026",
      saveBtn: "Save Settings",
    },
  }[language];

  return (
    <main className="p-6 lg:p-8 max-w-5xl">
      {/* Header Utama */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-8 pb-6 border-b border-slate-800/80">
        <div>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-white tracking-tight">
            {t.title}
          </h1>
          <p className="text-xs sm:text-sm text-gray-400 mt-1">{t.subtitle}</p>
        </div>
      </div>

      {savedSuccess && (
        <div className="mb-6 p-4 rounded-xl bg-emerald-500/10 border border-emerald-500/30 text-emerald-400 text-xs font-semibold flex items-center gap-2">
          <svg
            className="w-4 h-4 shrink-0"
            fill="none"
            stroke="currentColor"
            viewBox="0 0 24 24"
          >
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeWidth="2"
              d="M5 13l4 4L19 7"
            />
          </svg>
          <span>{t.saved}</span>
        </div>
      )}

      <form onSubmit={handleSaveSettings} className="space-y-8">
        {/* ================= 1. TETAPAN TEMA ================= */}
        <div className="p-6 sm:p-8 rounded-3xl bg-[#0c1427]/80 border border-slate-800 backdrop-blur-md">
          <h2 className="text-lg font-bold text-white mb-1">{t.appearance}</h2>
          <p className="text-xs text-gray-400 mb-6">{t.appearanceDesc}</p>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            {/* Gelap */}
            <button
              type="button"
              onClick={() => setTheme("dark")}
              className={`p-4 rounded-2xl border text-left flex flex-col justify-between transition-all cursor-pointer ${
                theme === "dark"
                  ? "bg-[#050914] border-cyan-400 ring-2 ring-cyan-400/30"
                  : "bg-[#050914]/50 border-slate-800 hover:border-slate-700"
              }`}
            >
              <div className="flex items-center justify-between mb-3">
                <span className="p-2 rounded-xl bg-cyan-500/10 text-cyan-400">
                  <svg
                    className="w-5 h-5"
                    fill="none"
                    stroke="currentColor"
                    viewBox="0 0 24 24"
                  >
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      strokeWidth="2"
                      d="M20.354 15.354A9 9 0 018.646 3.646 9.003 9.003 0 0012 21a9.003 9.003 0 008.354-5.646z"
                    />
                  </svg>
                </span>
                {theme === "dark" && (
                  <span className="w-2.5 h-2.5 rounded-full bg-cyan-400"></span>
                )}
              </div>
              <div className="font-bold text-sm text-white">{t.dark}</div>
              <div className="text-[11px] text-gray-400 mt-1">{t.darkDesc}</div>
            </button>

            {/* Cerah */}
            <button
              type="button"
              onClick={() => setTheme("light")}
              className={`p-4 rounded-2xl border text-left flex flex-col justify-between transition-all cursor-pointer ${
                theme === "light"
                  ? "bg-[#050914] border-cyan-400 ring-2 ring-cyan-400/30"
                  : "bg-[#050914]/50 border-slate-800 hover:border-slate-700"
              }`}
            >
              <div className="flex items-center justify-between mb-3">
                <span className="p-2 rounded-xl bg-amber-500/10 text-amber-400">
                  <svg
                    className="w-5 h-5"
                    fill="none"
                    stroke="currentColor"
                    viewBox="0 0 24 24"
                  >
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      strokeWidth="2"
                      d="M12 3v1m0 16v1m9-9h-1M4 12H3m15.364 6.364l-.707-.707M6.343 6.343l-.707-.707m12.728 0l-.707.707M6.343 17.657l-.707.707M16 12a4 4 0 11-8 0 4 4 0 018 0z"
                    />
                  </svg>
                </span>
                {theme === "light" && (
                  <span className="w-2.5 h-2.5 rounded-full bg-cyan-400"></span>
                )}
              </div>
              <div className="font-bold text-sm text-white">{t.light}</div>
              <div className="text-[11px] text-gray-400 mt-1">
                {t.lightDesc}
              </div>
            </button>

            {/* Sistem */}
            <button
              type="button"
              onClick={() => setTheme("system")}
              className={`p-4 rounded-2xl border text-left flex flex-col justify-between transition-all cursor-pointer ${
                theme === "system"
                  ? "bg-[#050914] border-cyan-400 ring-2 ring-cyan-400/30"
                  : "bg-[#050914]/50 border-slate-800 hover:border-slate-700"
              }`}
            >
              <div className="flex items-center justify-between mb-3">
                <span className="p-2 rounded-xl bg-blue-500/10 text-blue-400">
                  <svg
                    className="w-5 h-5"
                    fill="none"
                    stroke="currentColor"
                    viewBox="0 0 24 24"
                  >
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      strokeWidth="2"
                      d="M9.75 17L9 20l-1 1h8l-1-1-.75-3M3 13h18M5 17h14a2 2 0 002-2V5a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z"
                    />
                  </svg>
                </span>
                {theme === "system" && (
                  <span className="w-2.5 h-2.5 rounded-full bg-cyan-400"></span>
                )}
              </div>
              <div className="font-bold text-sm text-white">{t.system}</div>
              <div className="text-[11px] text-gray-400 mt-1">
                {t.systemDesc}
              </div>
            </button>
          </div>
        </div>

        {/* ================= 2. BAHASA & LOKALISASI ================= */}
        <div className="p-6 sm:p-8 rounded-3xl bg-[#0c1427]/80 border border-slate-800 backdrop-blur-md">
          <h2 className="text-lg font-bold text-white mb-1">{t.langTitle}</h2>
          <p className="text-xs text-gray-400 mb-6">{t.langDesc}</p>

          <div className="max-w-md">
            <select
              value={language}
              onChange={(e) => setLanguage(e.target.value as "ms" | "en")}
              className="w-full bg-[#050914] border border-slate-700/80 rounded-xl px-4 py-3 text-xs text-white focus:outline-none focus:border-cyan-400 cursor-pointer"
            >
              <option value="ms">Bahasa Melayu (Malaysia)</option>
              <option value="en">English (United States)</option>
            </select>
          </div>
        </div>

        {/* ================= 3. NOTIFIKASI ================= */}
        <div className="p-6 sm:p-8 rounded-3xl bg-[#0c1427]/80 border border-slate-800 backdrop-blur-md">
          <h2 className="text-lg font-bold text-white mb-1">{t.notifTitle}</h2>
          <p className="text-xs text-gray-400 mb-6">{t.notifDesc}</p>

          <div className="space-y-6">
            {/* Toggle 1: Notifikasi E-mel */}
            <div className="flex items-center justify-between p-3 rounded-2xl hover:bg-slate-900/40 transition-colors">
              <div>
                <div className="font-bold text-xs text-white">
                  {t.emailNotif}
                </div>
                <div className="text-[11px] text-gray-400 mt-0.5">
                  {t.emailNotifDesc}
                </div>
              </div>

              <button
                type="button"
                onClick={() => setEmailNotifications(!emailNotifications)}
                className={`w-12 h-6 flex items-center rounded-full p-1 transition-colors duration-300 shrink-0 cursor-pointer ${
                  emailNotifications
                    ? "bg-cyan-400 justify-end"
                    : "bg-slate-700 justify-start"
                }`}
              >
                <span
                  className={`w-4 h-4 rounded-full shadow-md transition-transform duration-300 ${
                    emailNotifications ? "bg-slate-950" : "bg-gray-300"
                  }`}
                />
              </button>
            </div>

            {/* Toggle 2: Amaran Muat Turun */}
            <div className="flex items-center justify-between p-3 rounded-2xl hover:bg-slate-900/40 transition-colors">
              <div>
                <div className="font-bold text-xs text-white">
                  {t.downloadAlert}
                </div>
                <div className="text-[11px] text-gray-400 mt-0.5">
                  {t.downloadAlertDesc}
                </div>
              </div>

              <button
                type="button"
                onClick={() => setDownloadAlerts(!downloadAlerts)}
                className={`w-12 h-6 flex items-center rounded-full p-1 transition-colors duration-300 shrink-0 cursor-pointer ${
                  downloadAlerts
                    ? "bg-cyan-400 justify-end"
                    : "bg-slate-700 justify-start"
                }`}
              >
                <span
                  className={`w-4 h-4 rounded-full shadow-md transition-transform duration-300 ${
                    downloadAlerts ? "bg-slate-950" : "bg-gray-300"
                  }`}
                />
              </button>
            </div>
          </div>
        </div>

        {/* ================= 4. MAKLUMAT APLIKASI ================= */}
        <div className="p-6 sm:p-8 rounded-3xl bg-[#0c1427]/80 border border-slate-800 backdrop-blur-md flex flex-col sm:flex-row items-center justify-between gap-4">
          <div>
            <h2 className="text-base font-bold text-white">{t.appInfoTitle}</h2>
            <p className="text-xs text-gray-400 mt-0.5">
              {t.appVersion}{" "}
              <strong className="text-cyan-400">v1.4.2 (Next.js 16)</strong>
            </p>
          </div>
          <div className="text-xs text-gray-500">{t.maintainedBy}</div>
        </div>

        {/* Butang Simpan */}
        <div className="flex justify-end pt-2">
          <button
            type="submit"
            className="px-6 py-3 rounded-xl text-xs font-bold text-slate-950 bg-cyan-400 hover:bg-cyan-300 transition-colors shadow-lg shadow-cyan-500/20 cursor-pointer"
          >
            {t.saveBtn}
          </button>
        </div>
      </form>
    </main>
  );
}
