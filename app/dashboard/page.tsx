"use client";

import { useState, useEffect, useRef } from "react";
import { supabase } from "@/lib/supabase";
import { useSettings } from "@/app/SettingsContext";
import Link from "next/link";

export default function DashboardPage() {
  const { language, setLanguage } = useSettings();

  // State untuk Dropdown Bahasa & Notifikasi
  const [isLangOpen, setIsLangOpen] = useState(false);
  const [isNotiOpen, setIsNotiOpen] = useState(false);

  const langRef = useRef<HTMLDivElement>(null);
  const notiRef = useRef<HTMLDivElement>(null);

  // States bagi Data Pengguna & Statistik
  const [username, setUsername] = useState("User");
  const [userRole, setUserRole] = useState("Pelajar");
  const [avatarUrl, setAvatarUrl] = useState("");
  const [userInitials, setUserInitials] = useState("US");

  const [stats, setStats] = useState({
    totalAllNotes: 0,
    totalUserNotes: 0,
    totalDownloads: 0,
    totalLikes: 0,
  });

  const [loading, setLoading] = useState(true);

  // Kamus Bahasa (Localization Dictionary)
  const t = {
    ms: {
      searchPlaceholder: "Cari nota...",
      welcomeBack: "Selamat kembali,",
      subtitle: "Ringkasan aktiviti pembelajaran dan perkongsian nota anda.",
      totalNotes: "Jumlah Nota",
      uploadedNotes: "Nota Dimuat Naik",
      totalDownloads: "Jumlah Muat Turun",
      totalLikes: "Jumlah Suka",
      uploadBoxTitle: "Muat Naik Nota",
      uploadBoxDesc:
        "Klik atau heret fail untuk memuat naik nota baharu bersama rakan-rakan.",
      dragDropLabel: "Klik atau heret fail ke sini",
      uploadBtn: "Muat Naik Nota",
      searchBoxTitle: "Cari Nota",
      searchBoxDesc:
        "Cari bahan pembelajaran mengikut tajuk, kursus atau bidang.",
      searchBoxPlaceholder: "Cari nota yang anda perlukan...",
      defaultRole: "Pelajar",
      langPreferred: "Pilihan Bahasa",
      notifications: "Pemberitahuan",
      newBadge: "2 Baru",
      noti1: "Nota 'Struktur Data' anda mendapat 5 muat turun baharu!",
      noti1Time: "10 minit lepas",
      noti2: "Selamat datang ke komuniti StudyShare!",
      noti2Time: "1 hari lepas",
    },
    en: {
      searchPlaceholder: "Search notes...",
      welcomeBack: "Welcome back,",
      subtitle: "Summary of your learning activities and shared notes.",
      totalNotes: "Total Notes",
      uploadedNotes: "Notes Uploaded",
      totalDownloads: "Total Downloads",
      totalLikes: "Total Likes",
      uploadBoxTitle: "Upload Note",
      uploadBoxDesc:
        "Click or drag files to upload new notes and share with peers.",
      dragDropLabel: "Click or drag files here",
      uploadBtn: "Upload Note",
      searchBoxTitle: "Search Notes",
      searchBoxDesc:
        "Find learning materials by title, course, or academic field.",
      searchBoxPlaceholder: "Search for notes you need...",
      defaultRole: "Student",
      langPreferred: "Preferred Language",
      notifications: "Notifications",
      newBadge: "2 New",
      noti1: "Your note 'Data Structure' received 5 new downloads!",
      noti1Time: "10 mins ago",
      noti2: "Welcome to StudyShare community!",
      noti2Time: "1 day ago",
    },
  }[language];

  const languages = [
    { code: "ms", label: "Bahasa Melayu", flag: "🇲🇾" },
    { code: "en", label: "English", flag: "🇬🇧" },
  ];

  // Mengurus penutupan dropdown jika pengguna klik di luar kawasan menu
  useEffect(() => {
    function handleClickOutside(event: MouseEvent) {
      if (langRef.current && !langRef.current.contains(event.target as Node)) {
        setIsLangOpen(false);
      }
      if (notiRef.current && !notiRef.current.contains(event.target as Node)) {
        setIsNotiOpen(false);
      }
    }
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  useEffect(() => {
    async function fetchDashboardData() {
      try {
        setLoading(true);

        const {
          data: { user },
          error: authError,
        } = await supabase.auth.getUser();

        if (authError || !user) {
          console.error("User belum log masuk");
          return;
        }

        const { data: profileData } = await supabase
          .from("profiles")
          .select("*")
          .eq("id", user.id)
          .single();

        const currentUsername =
          profileData?.username ||
          profileData?.name ||
          user.user_metadata?.username ||
          user.user_metadata?.name ||
          "User";

        setUsername(currentUsername);
        setUserRole(profileData?.role || t.defaultRole);
        setAvatarUrl(profileData?.avatar_url || "");
        setUserInitials(
          currentUsername
            ? currentUsername.substring(0, 2).toUpperCase()
            : "US",
        );

        const { count: allNotesCount } = await supabase
          .from("notes")
          .select("*", { count: "exact", head: true });

        const { data: userNotes } = await supabase
          .from("notes")
          .select("*")
          .eq("user_id", user.id);

        let userNotesCount = 0;
        let downloadsSum = 0;
        let likesSum = 0;

        if (userNotes) {
          userNotesCount = userNotes.length;
          downloadsSum = userNotes.reduce(
            (acc, item) => acc + (item.downloads || 0),
            0,
          );
          likesSum = userNotes.reduce(
            (acc, item) => acc + (item.likes || 0),
            0,
          );
        }

        setStats({
          totalAllNotes: allNotesCount || 0,
          totalUserNotes: userNotesCount,
          totalDownloads: downloadsSum,
          totalLikes: likesSum,
        });
      } catch (err) {
        console.error("Gagal memuatkan data dashboard:", err);
      } finally {
        setLoading(false);
      }
    }

    fetchDashboardData();
  }, [language]);

  return (
    <main className="p-6 lg:p-8">
      {/* Header Atas */}
      <div className="flex items-center justify-between gap-4 mb-8">
        <div className="relative w-full max-w-md">
          <svg
            className="w-4 h-4 absolute left-4 top-3.5 text-gray-500"
            fill="none"
            stroke="currentColor"
            viewBox="0 0 24 24"
          >
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeWidth="2"
              d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z"
            />
          </svg>
          <input
            type="text"
            placeholder={t.searchPlaceholder}
            onKeyDown={(e) => {
              if (e.key === "Enter") {
                window.location.href = `/dashboard/search?q=${encodeURIComponent(
                  (e.target as HTMLInputElement).value,
                )}`;
              }
            }}
            className="w-full bg-[#080d1a] border border-slate-800 rounded-xl pl-11 pr-4 py-2.5 text-xs text-white placeholder-gray-500 focus:outline-none focus:border-cyan-500 transition-colors"
          />
        </div>

        {/* Bahagian Sebelah Kanan (Bahasa, Notifikasi & Profil) */}
        <div className="flex items-center gap-2 sm:gap-3 shrink-0">
          {/* 1. DROPDOWN TUKAR BAHASA (ALA SCRIBD) */}
          <div className="relative" ref={langRef}>
            <button
              onClick={() => {
                setIsLangOpen(!isLangOpen);
                setIsNotiOpen(false);
              }}
              className="flex items-center gap-1.5 px-3 py-2 rounded-xl bg-[#080d1a] border border-slate-800 text-gray-300 hover:text-white hover:border-slate-700 transition-all text-xs font-semibold cursor-pointer"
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

            {/* Menu Dropdown Bahasa */}
            {isLangOpen && (
              <div className="absolute right-0 mt-2 w-48 bg-[#0c1427] border border-slate-800 rounded-2xl shadow-2xl p-2 z-50">
                <div className="text-[10px] font-bold text-gray-500 uppercase px-3 py-1.5 tracking-wider">
                  {t.langPreferred}
                </div>
                {languages.map((lang) => (
                  <button
                    key={lang.code}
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
                      <span>{lang.flag}</span>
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

          {/* 2. BUTANG & POPOVER NOTIFIKASI */}
          <div className="relative" ref={notiRef}>
            <button
              onClick={() => {
                setIsNotiOpen(!isNotiOpen);
                setIsLangOpen(false);
              }}
              className="relative text-gray-400 hover:text-white p-2.5 rounded-xl bg-[#080d1a] border border-slate-800 hover:border-slate-700 transition-all cursor-pointer"
              title={t.notifications}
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
                  d="M15 17h5l-1.405-1.405A2.032 2.032 0 0118 14.158V11a6.002 6.002 0 00-4-5.659V5a2 2 0 10-4 0v.341C7.67 6.165 6 8.388 6 11v3.159c0 .538-.214 1.055-.595 1.436L4 17h5m6 0v1a3 3 0 01-6 0v-1m6 0H9"
                />
              </svg>
              <span className="absolute top-1.5 right-1.5 w-2 h-2 bg-cyan-400 rounded-full ring-2 ring-[#050914]" />
            </button>

            {/* Content Notifikasi */}
            {isNotiOpen && (
              <div className="absolute right-0 mt-2 w-72 sm:w-80 bg-[#0c1427] border border-slate-800 rounded-2xl shadow-2xl p-4 z-50">
                <div className="flex items-center justify-between pb-3 border-b border-slate-800/80 mb-3">
                  <h4 className="text-xs font-bold text-white uppercase tracking-wider">
                    {t.notifications}
                  </h4>
                  <span className="text-[10px] font-bold text-cyan-400 bg-cyan-500/10 px-2 py-0.5 rounded-full border border-cyan-500/20">
                    {t.newBadge}
                  </span>
                </div>

                <div className="space-y-2.5 text-xs">
                  <div className="p-2.5 rounded-xl bg-slate-900/60 border border-slate-800 hover:border-slate-700 transition-colors">
                    <p className="text-gray-200 font-medium">{t.noti1}</p>
                    <span className="text-[10px] text-gray-500 mt-1 block">
                      {t.noti1Time}
                    </span>
                  </div>

                  <div className="p-2.5 rounded-xl bg-slate-900/60 border border-slate-800 hover:border-slate-700 transition-colors">
                    <p className="text-gray-200 font-medium">{t.noti2}</p>
                    <span className="text-[10px] text-gray-500 mt-1 block">
                      {t.noti2Time}
                    </span>
                  </div>
                </div>
              </div>
            )}
          </div>

          {/* 3. PROFIL PENGGUNA */}
          <div className="flex items-center gap-3 border-l border-slate-800 pl-3">
            <div className="w-9 h-9 rounded-full bg-cyan-600 flex items-center justify-center font-bold text-white text-xs uppercase overflow-hidden border border-cyan-500/30 shrink-0">
              {avatarUrl ? (
                <img
                  src={avatarUrl}
                  alt="Gambar Profil User"
                  className="w-full h-full object-cover"
                />
              ) : (
                userInitials
              )}
            </div>
            <div className="hidden sm:block text-left">
              <div className="text-xs font-bold text-white leading-tight">
                {username}
              </div>
              <div className="text-[10px] text-cyan-400 capitalize">
                {userRole}
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Tajuk Ucapan */}
      <div className="mb-8">
        <h1 className="text-2xl sm:text-3xl font-extrabold text-white tracking-tight">
          {t.welcomeBack} {username}!
        </h1>
        <p className="text-xs sm:text-sm text-gray-400 mt-1">{t.subtitle}</p>
      </div>

      {/* 4 Kad Statistik Dinamik */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5 mb-8">
        <div className="p-6 rounded-2xl bg-[#080d1a] border border-slate-800/80 hover:border-slate-700 transition-colors">
          <div className="flex items-center justify-between text-gray-400">
            <span className="text-xs font-semibold uppercase tracking-wider">
              {t.totalNotes}
            </span>
            <div className="p-2 rounded-xl bg-cyan-950/50 text-cyan-400 border border-cyan-800/30">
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
                  d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 01-2-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z"
                />
              </svg>
            </div>
          </div>
          <div className="text-3xl font-extrabold text-white mt-3">
            {loading ? "..." : stats.totalAllNotes}
          </div>
        </div>

        <div className="p-6 rounded-2xl bg-[#080d1a] border border-slate-800/80 hover:border-slate-700 transition-colors">
          <div className="flex items-center justify-between text-gray-400">
            <span className="text-xs font-semibold uppercase tracking-wider">
              {t.uploadedNotes}
            </span>
            <div className="p-2 rounded-xl bg-emerald-950/50 text-emerald-400 border border-emerald-800/30">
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
                  d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-8l-4-4m0 0L8 8m4-4v12"
                />
              </svg>
            </div>
          </div>
          <div className="text-3xl font-extrabold text-emerald-400 mt-3">
            {loading ? "..." : stats.totalUserNotes}
          </div>
        </div>

        <div className="p-6 rounded-2xl bg-[#080d1a] border border-slate-800/80 hover:border-slate-700 transition-colors">
          <div className="flex items-center justify-between text-gray-400">
            <span className="text-xs font-semibold uppercase tracking-wider">
              {t.totalDownloads}
            </span>
            <div className="p-2 rounded-xl bg-blue-950/50 text-blue-400 border border-blue-800/30">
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
                  d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-4l-4 4m0 0l-4-4m4 4V4"
                />
              </svg>
            </div>
          </div>
          <div className="text-3xl font-extrabold text-blue-400 mt-3">
            {loading ? "..." : stats.totalDownloads}
          </div>
        </div>

        <div className="p-6 rounded-2xl bg-[#080d1a] border border-slate-800/80 hover:border-slate-700 transition-colors">
          <div className="flex items-center justify-between text-gray-400">
            <span className="text-xs font-semibold uppercase tracking-wider">
              {t.totalLikes}
            </span>
            <div className="p-2 rounded-xl bg-pink-950/50 text-pink-400 border border-pink-800/30">
              <svg className="w-5 h-5" fill="currentColor" viewBox="0 0 24 24">
                <path d="M12 21.35l-1.45-1.32C5.4 15.36 2 12.28 2 8.5 2 5.42 4.42 3 7.5 3c1.74 0 3.41.81 4.5 2.09C13.09 3.81 14.76 3 16.5 3 19.58 3 22 5.42 22 8.5c0 3.78-3.4 6.86-8.55 11.54L12 21.35z" />
              </svg>
            </div>
          </div>
          <div className="text-3xl font-extrabold text-pink-400 mt-3">
            {loading ? "..." : stats.totalLikes}
          </div>
        </div>
      </div>

      {/* Box Muat Naik & Cari Nota */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <div className="p-6 sm:p-8 rounded-3xl bg-[#080d1a] border border-slate-800/80 flex flex-col justify-between">
          <div>
            <div className="flex items-center gap-4 mb-4">
              <div className="p-3 rounded-2xl bg-cyan-950/50 text-cyan-400 border border-cyan-800/30 shrink-0">
                <svg
                  className="w-6 h-6"
                  fill="none"
                  stroke="currentColor"
                  viewBox="0 0 24 24"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth="2"
                    d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-8l-4-4m0 0L8 8m4-4v12"
                  />
                </svg>
              </div>
              <div>
                <h2 className="text-lg font-bold text-white">
                  {t.uploadBoxTitle}
                </h2>
                <p className="text-xs text-gray-400 mt-0.5">
                  {t.uploadBoxDesc}
                </p>
              </div>
            </div>

            <Link
              href="/dashboard/upload"
              className="mt-4 border-2 border-dashed border-slate-800 hover:border-cyan-500/50 rounded-2xl p-6 flex flex-col items-center justify-center text-center group transition-all block"
            >
              <span className="text-xs font-medium text-gray-400 group-hover:text-cyan-400 transition-colors">
                {t.dragDropLabel}
              </span>
            </Link>
          </div>

          <div className="mt-6">
            <Link
              href="/dashboard/upload"
              className="inline-block px-5 py-2.5 rounded-xl bg-cyan-400 hover:bg-cyan-300 text-slate-950 text-xs font-bold transition-all shadow-lg shadow-cyan-400/10"
            >
              {t.uploadBtn}
            </Link>
          </div>
        </div>

        <div className="p-6 sm:p-8 rounded-3xl bg-[#080d1a] border border-slate-800/80 flex flex-col justify-between">
          <div>
            <div className="flex items-center gap-4 mb-4">
              <div className="p-3 rounded-2xl bg-blue-950/50 text-blue-400 border border-blue-800/30 shrink-0">
                <svg
                  className="w-6 h-6"
                  fill="none"
                  stroke="currentColor"
                  viewBox="0 0 24 24"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth="2"
                    d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z"
                  />
                </svg>
              </div>
              <div>
                <h2 className="text-lg font-bold text-white">
                  {t.searchBoxTitle}
                </h2>
                <p className="text-xs text-gray-400 mt-0.5">
                  {t.searchBoxDesc}
                </p>
              </div>
            </div>

            <div className="relative mt-6">
              <input
                type="text"
                placeholder={t.searchBoxPlaceholder}
                onKeyDown={(e) => {
                  if (e.key === "Enter") {
                    window.location.href = `/dashboard/search?q=${encodeURIComponent(
                      (e.target as HTMLInputElement).value,
                    )}`;
                  }
                }}
                className="w-full bg-[#050914] border border-slate-800 rounded-xl pl-4 pr-10 py-3 text-xs text-white placeholder-gray-500 focus:outline-none focus:border-cyan-500 transition-colors"
              />
              <button
                onClick={(e) => {
                  const input = (
                    e.currentTarget.previousElementSibling as HTMLInputElement
                  ).value;
                  window.location.href = `/dashboard/search?q=${encodeURIComponent(
                    input,
                  )}`;
                }}
                className="absolute right-3 top-3 text-gray-500 hover:text-cyan-400 transition-colors cursor-pointer"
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
                    d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z"
                  />
                </svg>
              </button>
            </div>
          </div>
        </div>
      </div>
    </main>
  );
}
