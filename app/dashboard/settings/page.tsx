"use client";

import { useState, useEffect } from "react";
import { supabase } from "@/lib/supabase";
import { useSettings } from "@/app/SettingsContext";

export default function SettingsPage() {
  const { theme, setTheme, language, setLanguage } = useSettings();

  // State bagi notifikasi & privasi
  const [emailNotifications, setEmailNotifications] = useState(true);
  const [downloadAlerts, setDownloadAlerts] = useState(true);
  const [forumNotifications, setForumNotifications] = useState(true);
  const [defaultNotePrivacy, setDefaultNotePrivacy] = useState<
    "public" | "university"
  >("public");

  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [savedSuccess, setSavedSuccess] = useState(false);
  const [errorMessage, setErrorMessage] = useState("");

  // Kamus Bahasa (Localization Dictionary)
  const t = {
    ms: {
      title: "Tetapan Akaun & Aplikasi",
      subtitle:
        "Pengaturan tema, bahasa, notifikasi, dan maklumat aplikasi StudyShare.",
      saved: "Tetapan anda berjaya disimpan ke akaun!",
      saveError: "Gagal menyimpan tetapan: ",
      loadingText: "Memuatkan tetapan...",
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
      privacyTitle: "Privasi Nota (Default)",
      privacyDesc:
        "Tetapkan tahap privasi asal apabila anda memuat naik nota baharu.",
      privacyPublic: "Awam (Semua Pelajar StudyShare)",
      privacyUni: "Universiti Sahaja",
      notifTitle: "Notifikasi (Notifications)",
      notifDesc: "Tetapkan pemberitahuan e-mel dan amaran aktiviti.",
      emailNotif: "Notifikasi E-mel",
      emailNotifDesc:
        "Terima makluman kemaskini nota baharu atau pengumuman kursus.",
      downloadAlert: "Pemberitahuan Muat Turun",
      downloadAlertDesc:
        "Makluman apabila pengguna lain memuat turun atau menyukai nota anda.",
      forumNotif: "Balasan Komen & Forum",
      forumNotifDesc:
        "Makluman apabila seseorang membalas komen nota atau pos forum anda.",
      appInfoTitle: "StudyShare Web App",
      appVersion: "Versi Semasa:",
      maintainedBy: "Diselenggara oleh StudyShare Dev Team © 2026",
      saveBtn: "Simpan Tetapan",
      savingBtn: "Menyimpan...",
    },
    en: {
      title: "Account & App Settings",
      subtitle:
        "Configure theme, language, notifications, and StudyShare application info.",
      saved: "Your settings have been saved to your account!",
      saveError: "Failed to save settings: ",
      loadingText: "Loading settings...",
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
      privacyTitle: "Default Note Privacy",
      privacyDesc: "Set the default visibility when uploading a new note.",
      privacyPublic: "Public (All StudyShare Students)",
      privacyUni: "University Only",
      notifTitle: "Notifications",
      notifDesc: "Manage email notifications and activity alerts.",
      emailNotif: "Email Notifications",
      emailNotifDesc:
        "Receive alerts on new notes updates or course announcements.",
      downloadAlert: "Download Alerts",
      downloadAlertDesc:
        "Get notified when someone downloads or likes your notes.",
      forumNotif: "Comment & Forum Replies",
      forumNotifDesc:
        "Get notified when someone replies to your notes or forum posts.",
      appInfoTitle: "StudyShare Web App",
      appVersion: "Current Version:",
      maintainedBy: "Maintained by StudyShare Dev Team © 2026",
      saveBtn: "Save Settings",
      savingBtn: "Saving...",
    },
  }[language];

  // Muatkan tetapan pengguna dari Supabase semasa halaman dibuka
  useEffect(() => {
    async function loadUserSettings() {
      try {
        const {
          data: { user },
        } = await supabase.auth.getUser();

        if (!user) return;

        const { data: profile } = await supabase
          .from("profiles")
          .select(
            "theme, language, email_notifications, download_alerts, forum_notifications, default_note_privacy",
          )
          .eq("id", user.id)
          .single();

        if (profile) {
          if (profile.theme) {
            setTheme(profile.theme as "dark" | "light" | "system");
          }
          if (profile.language) {
            setLanguage(profile.language as "ms" | "en");
          }
          if (typeof profile.email_notifications === "boolean") {
            setEmailNotifications(profile.email_notifications);
          }
          if (typeof profile.download_alerts === "boolean") {
            setDownloadAlerts(profile.download_alerts);
          }
          if (typeof profile.forum_notifications === "boolean") {
            setForumNotifications(profile.forum_notifications);
          }
          if (
            profile.default_note_privacy === "public" ||
            profile.default_note_privacy === "university"
          ) {
            setDefaultNotePrivacy(profile.default_note_privacy);
          }
        }
      } catch (err) {
        console.error("Gagal memuatkan tetapan:", err);
      } finally {
        setLoading(false);
      }
    }

    loadUserSettings();
  }, []);

  // Simpan tetapan ke jadual profiles di Supabase
  const handleSaveSettings = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    setSavedSuccess(false);
    setErrorMessage("");

    try {
      const {
        data: { user },
      } = await supabase.auth.getUser();

      if (!user) {
        setErrorMessage("Pengguna belum log masuk.");
        return;
      }

      const { error } = await supabase
        .from("profiles")
        .update({
          theme,
          language,
          email_notifications: emailNotifications,
          download_alerts: downloadAlerts,
          forum_notifications: forumNotifications,
          default_note_privacy: defaultNotePrivacy,
        })
        .eq("id", user.id);

      if (error) {
        setErrorMessage(t.saveError + error.message);
        return;
      }

      setSavedSuccess(true);
      setTimeout(() => setSavedSuccess(false), 3000);
    } catch (err: any) {
      setErrorMessage(t.saveError + (err?.message || "Unknown error"));
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return (
      <main className="p-6 lg:p-8 max-w-5xl text-sm text-gray-400">
        {t.loadingText}
      </main>
    );
  }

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

      {errorMessage && (
        <div className="mb-6 p-4 rounded-xl bg-rose-500/10 border border-rose-500/30 text-rose-400 text-xs font-semibold">
          {errorMessage}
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

        {/* ================= 2. BAHASA & PRIVASI NOTA ================= */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div className="p-6 sm:p-8 rounded-3xl bg-[#0c1427]/80 border border-slate-800 backdrop-blur-md">
            <h2 className="text-lg font-bold text-white mb-1">{t.langTitle}</h2>
            <p className="text-xs text-gray-400 mb-6">{t.langDesc}</p>

            <select
              value={language}
              onChange={(e) => setLanguage(e.target.value as "ms" | "en")}
              className="w-full bg-[#050914] border border-slate-700/80 rounded-xl px-4 py-3 text-xs text-white focus:outline-none focus:border-cyan-400 cursor-pointer"
            >
              <option value="ms">Bahasa Melayu (Malaysia)</option>
              <option value="en">English (United States)</option>
            </select>
          </div>

          <div className="p-6 sm:p-8 rounded-3xl bg-[#0c1427]/80 border border-slate-800 backdrop-blur-md">
            <h2 className="text-lg font-bold text-white mb-1">
              {t.privacyTitle}
            </h2>
            <p className="text-xs text-gray-400 mb-6">{t.privacyDesc}</p>

            <select
              value={defaultNotePrivacy}
              onChange={(e) =>
                setDefaultNotePrivacy(e.target.value as "public" | "university")
              }
              className="w-full bg-[#050914] border border-slate-700/80 rounded-xl px-4 py-3 text-xs text-white focus:outline-none focus:border-cyan-400 cursor-pointer"
            >
              <option value="public">{t.privacyPublic}</option>
              <option value="university">{t.privacyUni}</option>
            </select>
          </div>
        </div>

        {/* ================= 3. NOTIFIKASI ================= */}
        <div className="p-6 sm:p-8 rounded-3xl bg-[#0c1427]/80 border border-slate-800 backdrop-blur-md">
          <h2 className="text-lg font-bold text-white mb-1">{t.notifTitle}</h2>
          <p className="text-xs text-gray-400 mb-6">{t.notifDesc}</p>

          <div className="space-y-4">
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

            {/* Toggle 3: Balasan Komen & Forum */}
            <div className="flex items-center justify-between p-3 rounded-2xl hover:bg-slate-900/40 transition-colors">
              <div>
                <div className="font-bold text-xs text-white">
                  {t.forumNotif}
                </div>
                <div className="text-[11px] text-gray-400 mt-0.5">
                  {t.forumNotifDesc}
                </div>
              </div>

              <button
                type="button"
                onClick={() => setForumNotifications(!forumNotifications)}
                className={`w-12 h-6 flex items-center rounded-full p-1 transition-colors duration-300 shrink-0 cursor-pointer ${
                  forumNotifications
                    ? "bg-cyan-400 justify-end"
                    : "bg-slate-700 justify-start"
                }`}
              >
                <span
                  className={`w-4 h-4 rounded-full shadow-md transition-transform duration-300 ${
                    forumNotifications ? "bg-slate-950" : "bg-gray-300"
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
            disabled={saving}
            className="px-6 py-3 rounded-xl text-xs font-bold text-slate-950 bg-cyan-400 hover:bg-cyan-300 disabled:opacity-50 transition-colors shadow-lg shadow-cyan-500/20 cursor-pointer"
          >
            {saving ? t.savingBtn : t.saveBtn}
          </button>
        </div>
      </form>
    </main>
  );
}
