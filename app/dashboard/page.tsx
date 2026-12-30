"use client";

import { useState, useEffect, useRef } from "react";
import { supabase, trackAndOpenNote } from "@/lib/supabase";
import { useSettings } from "@/app/SettingsContext";
import NotificationBell from "@/components/NotificationBell";
import Link from "next/link";

interface RecentNote {
  id: string;
  user_id?: string;
  title?: string;
  course?: string;
  subject?: string;
  category?: string;
  file_url?: string;
  downloads?: number;
  created_at: string;
  [key: string]: unknown;
}

export default function DashboardPage() {
  const { language, setLanguage } = useSettings();

  // State untuk Dropdown Bahasa & Tema
  const [isLangOpen, setIsLangOpen] = useState(false);
  const [isDark, setIsDark] = useState(true);

  const langRef = useRef<HTMLDivElement>(null);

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

  const [recentNotes, setRecentNotes] = useState<RecentNote[]>([]);
  const [loading, setLoading] = useState(true);

  // Kamus Bahasa (Localization Dictionary)
  const t = {
    ms: {
      searchPlaceholder: "Cari nota...",
      welcomeBack: "Selamat kembali,",
      subtitle: "Ringkasan aktiviti pembelajaran dan perkongsian nota anda.",
      totalNotes: "Semua Nota Sistem",
      uploadedNotes: "Muat Naik Saya",
      totalDownloads: "Jumlah Muat Turun",
      totalLikes: "Jumlah Suka",
      uploadBoxTitle: "Muat Naik Nota",
      uploadBoxDesc:
        "Klik atau heret fail untuk memuat naik nota baharu bersama rakan-rakan.",
      dragDropLabel: "Klik atau heret fail ke sini",
      fileLimitHint: "PDF, DOCX, PPTX • Maksimum 20MB",
      uploadBtn: "Muat Naik Nota",
      recentBoxTitle: "Nota Terkini",
      recentBoxDesc: "Nota yang baru dikemas kini dalam sistem.",
      viewAll: "Lihat Semua",
      noNotes: "Belum ada nota dijumpai.",
      defaultRole: "Pelajar",
      langPreferred: "Pilihan Bahasa",
      downloadTooltip: "Muat turun / Buka nota",
    },
    en: {
      searchPlaceholder: "Search notes...",
      welcomeBack: "Welcome back,",
      subtitle: "Summary of your learning activities and shared notes.",
      totalNotes: "All System Notes",
      uploadedNotes: "My Uploads",
      totalDownloads: "Total Downloads",
      totalLikes: "Total Likes",
      uploadBoxTitle: "Upload Note",
      uploadBoxDesc:
        "Click or drag files to upload new notes and share with peers.",
      dragDropLabel: "Click or drag files here",
      fileLimitHint: "PDF, DOCX, PPTX • Max 20MB",
      uploadBtn: "Upload Note",
      recentBoxTitle: "Recent Notes",
      recentBoxDesc: "Recently added or updated notes in the system.",
      viewAll: "View All",
      noNotes: "No notes found yet.",
      defaultRole: "Student",
      langPreferred: "Preferred Language",
      downloadTooltip: "Download / Open note",
    },
  }[language];

  const languages = [
    { code: "ms", label: "Bahasa Melayu", flag: "🇲🇾" },
    { code: "en", label: "English", flag: "🇬🇧" },
  ];

  // Semak tema awal semasa halaman dimuatkan
  useEffect(() => {
    if (typeof document !== "undefined") {
      setIsDark(document.documentElement.classList.contains("dark"));
    }
  }, []);

  // Toggle Mod Gelap / Terang
  const toggleTheme = () => {
    setIsDark((prev) => {
      const next = !prev;
      if (typeof document !== "undefined") {
        document.documentElement.classList.toggle("dark", next);
      }
      return next;
    });
  };

  // Mengurus penutupan dropdown bahasa jika pengguna klik di luar kawasan menu
  useEffect(() => {
    function handleClickOutside(event: MouseEvent) {
      if (langRef.current && !langRef.current.contains(event.target as Node)) {
        setIsLangOpen(false);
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

        // Ambil 4 nota terkini menggunakan select("*")
        const { data: latestNotes, error: notesError } = await supabase
          .from("notes")
          .select("*")
          .order("created_at", { ascending: false })
          .limit(4);

        if (notesError) {
          console.error("Error recent notes:", notesError);
        } else if (latestNotes) {
          setRecentNotes(latestNotes as RecentNote[]);
        }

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

  const handleQuickDownload = async (note: RecentNote, e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    if (!note.file_url) return;

    await trackAndOpenNote({
      id: note.id,
      file_url: note.file_url,
      user_id: note.user_id,
      title: note.title,
    });
  };

  return (
    <main className="p-4 sm:p-6 lg:p-8 min-h-screen bg-slate-50 dark:bg-[#050914] text-slate-900 dark:text-white transition-colors duration-200">
      {/* Header Atas */}
      <div className="flex items-center justify-between gap-3 sm:gap-4 mb-6 sm:mb-8">
        <div className="relative w-full max-w-md">
          <svg
            className="w-4 h-4 absolute left-3.5 sm:left-4 top-3 text-slate-400 dark:text-gray-500"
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
            className="w-full bg-white dark:bg-[#080d1a] border border-slate-200 dark:border-slate-800 rounded-xl pl-10 sm:pl-11 pr-4 py-2.5 text-xs text-slate-900 dark:text-white placeholder-slate-400 dark:placeholder-gray-500 focus:outline-none focus:border-cyan-500 transition-colors"
          />
        </div>

        {/* Bahagian Sebelah Kanan (Tema, Bahasa, Notifikasi & Profil) */}
        <div className="flex items-center gap-2 sm:gap-3 shrink-0">
          {/* 1. BUTANG TOGGLE TEMA (DARK / LIGHT) */}
          <button
            onClick={toggleTheme}
            title={isDark ? "Light Mode" : "Dark Mode"}
            className="p-2.5 rounded-xl bg-white dark:bg-[#080d1a] border border-slate-200 dark:border-slate-800 text-slate-600 dark:text-gray-300 hover:text-cyan-500 dark:hover:text-cyan-400 hover:border-slate-300 dark:hover:border-slate-700 transition-all cursor-pointer"
          >
            {isDark ? (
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
                  d="M12 3v1m0 16v1m9-9h-1M4 12H3m15.364 6.364l-.707-.707M6.343 6.343l-.707-.707m12.728 0l-.707.707M6.343 17.657l-.707.707M16 12a4 4 0 11-8 0 4 4 0 018 0z"
                />
              </svg>
            ) : (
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
                  d="M20.354 15.354A9 9 0 018.646 3.646 9.003 9.003 0 0012 21a9.003 9.003 0 008.354-5.646z"
                />
              </svg>
            )}
          </button>

          {/* 2. DROPDOWN TUKAR BAHASA */}
          <div className="relative" ref={langRef}>
            <button
              onClick={() => setIsLangOpen(!isLangOpen)}
              className="flex items-center gap-1.5 px-2.5 sm:px-3 py-2 rounded-xl bg-white dark:bg-[#080d1a] border border-slate-200 dark:border-slate-800 text-slate-700 dark:text-gray-300 hover:text-slate-900 dark:hover:text-white hover:border-slate-300 dark:hover:border-slate-700 transition-all text-xs font-semibold cursor-pointer"
            >
              <svg
                className="w-4 h-4 text-cyan-500 dark:text-cyan-400"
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
              <div className="absolute right-0 mt-2 w-48 bg-white dark:bg-[#0c1427] border border-slate-200 dark:border-slate-800 rounded-2xl shadow-xl p-2 z-50">
                <div className="text-[10px] font-bold text-slate-400 dark:text-gray-500 uppercase px-3 py-1.5 tracking-wider">
                  {t.langPreferred}
                </div>
                {languages.map((lang) => (
                  <button
                    key={lang.code}
                    onClick={async () => {
                      const newLang = lang.code as "ms" | "en";
                      setLanguage(newLang);
                      setIsLangOpen(false);

                      // Simpan pilihan bahasa ke Supabase supaya selari dengan page Settings
                      const {
                        data: { user },
                      } = await supabase.auth.getUser();
                      if (user) {
                        await supabase
                          .from("profiles")
                          .update({ language: newLang })
                          .eq("id", user.id);
                      }
                    }}
                    className={`w-full flex items-center justify-between px-3 py-2 rounded-xl text-xs font-semibold transition-colors cursor-pointer ${
                      language === lang.code
                        ? "bg-cyan-500/10 text-cyan-600 dark:text-cyan-400 border border-cyan-500/20"
                        : "text-slate-700 dark:text-gray-300 hover:bg-slate-100 dark:hover:bg-slate-800/80 hover:text-slate-900 dark:hover:text-white"
                    }`}
                  >
                    <span className="flex items-center gap-2">
                      <span>{lang.flag}</span>
                      <span>{lang.label}</span>
                    </span>
                    {language === lang.code && (
                      <svg
                        className="w-4 h-4 text-cyan-500 dark:text-cyan-400"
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

          {/* 3. KOMPONEN NOTIFIKASI REAL-TIME */}
          <NotificationBell />

          {/* 4. PROFIL PENGGUNA */}
          <div className="flex items-center gap-3 border-l border-slate-200 dark:border-slate-800 pl-2 sm:pl-3">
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
              <div className="text-xs font-bold text-slate-900 dark:text-white leading-tight">
                {username}
              </div>
              <div className="text-[10px] text-cyan-600 dark:text-cyan-400 capitalize">
                {userRole}
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Tajuk Ucapan */}
      <div className="mb-6 sm:mb-8">
        <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900 dark:text-white tracking-tight">
          {t.welcomeBack} {username}!
        </h1>
        <p className="text-xs sm:text-sm text-slate-500 dark:text-gray-400 mt-1">
          {t.subtitle}
        </p>
      </div>

      {/* 4 Kad Statistik Dinamik */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-5 mb-6 sm:mb-8">
        <div className="p-4 sm:p-6 rounded-2xl bg-white dark:bg-[#080d1a] border border-slate-200 dark:border-slate-800/80 hover:border-slate-300 dark:hover:border-slate-700 transition-colors shadow-sm dark:shadow-none">
          <div className="flex items-center justify-between text-slate-500 dark:text-gray-400">
            <span className="text-[10px] sm:text-xs font-semibold uppercase tracking-wider">
              {t.totalNotes}
            </span>
            <div className="p-1.5 sm:p-2 rounded-xl bg-cyan-50 dark:bg-cyan-950/50 text-cyan-600 dark:text-cyan-400 border border-cyan-200 dark:border-cyan-800/30">
              <svg
                className="w-4 h-4 sm:w-5 sm:h-5"
                fill="none"
                stroke="currentColor"
                viewBox="0 0 24 24"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth="2"
                  d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z"
                />
              </svg>
            </div>
          </div>
          <div className="text-2xl sm:text-3xl font-extrabold text-slate-900 dark:text-white mt-2 sm:mt-3">
            {loading ? "..." : stats.totalAllNotes}
          </div>
        </div>

        <div className="p-4 sm:p-6 rounded-2xl bg-white dark:bg-[#080d1a] border border-slate-200 dark:border-slate-800/80 hover:border-slate-300 dark:hover:border-slate-700 transition-colors shadow-sm dark:shadow-none">
          <div className="flex items-center justify-between text-slate-500 dark:text-gray-400">
            <span className="text-[10px] sm:text-xs font-semibold uppercase tracking-wider">
              {t.uploadedNotes}
            </span>
            <div className="p-1.5 sm:p-2 rounded-xl bg-emerald-50 dark:bg-emerald-950/50 text-emerald-600 dark:text-emerald-400 border border-emerald-200 dark:border-emerald-800/30">
              <svg
                className="w-4 h-4 sm:w-5 sm:h-5"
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
          <div className="text-2xl sm:text-3xl font-extrabold text-emerald-600 dark:text-emerald-400 mt-2 sm:mt-3">
            {loading ? "..." : stats.totalUserNotes}
          </div>
        </div>

        <div className="p-4 sm:p-6 rounded-2xl bg-white dark:bg-[#080d1a] border border-slate-200 dark:border-slate-800/80 hover:border-slate-300 dark:hover:border-slate-700 transition-colors shadow-sm dark:shadow-none">
          <div className="flex items-center justify-between text-slate-500 dark:text-gray-400">
            <span className="text-[10px] sm:text-xs font-semibold uppercase tracking-wider">
              {t.totalDownloads}
            </span>
            <div className="p-1.5 sm:p-2 rounded-xl bg-blue-50 dark:bg-blue-950/50 text-blue-600 dark:text-blue-400 border border-blue-200 dark:border-blue-800/30">
              <svg
                className="w-4 h-4 sm:w-5 sm:h-5"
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
          <div className="text-2xl sm:text-3xl font-extrabold text-blue-600 dark:text-blue-400 mt-2 sm:mt-3">
            {loading ? "..." : stats.totalDownloads}
          </div>
        </div>

        <div className="p-4 sm:p-6 rounded-2xl bg-white dark:bg-[#080d1a] border border-slate-200 dark:border-slate-800/80 hover:border-slate-300 dark:hover:border-slate-700 transition-colors shadow-sm dark:shadow-none">
          <div className="flex items-center justify-between text-slate-500 dark:text-gray-400">
            <span className="text-[10px] sm:text-xs font-semibold uppercase tracking-wider">
              {t.totalLikes}
            </span>
            <div className="p-1.5 sm:p-2 rounded-xl bg-pink-50 dark:bg-pink-950/50 text-pink-600 dark:text-pink-400 border border-pink-200 dark:border-pink-800/30">
              <svg
                className="w-4 h-4 sm:w-5 sm:h-5"
                fill="currentColor"
                viewBox="0 0 24 24"
              >
                <path d="M12 21.35l-1.45-1.32C5.4 15.36 2 12.28 2 8.5 2 5.42 4.42 3 7.5 3c1.74 0 3.41.81 4.5 2.09C13.09 3.81 14.76 3 16.5 3 19.58 3 22 5.42 22 8.5c0 3.78-3.4 6.86-8.55 11.54L12 21.35z" />
              </svg>
            </div>
          </div>
          <div className="text-2xl sm:text-3xl font-extrabold text-pink-600 dark:text-pink-400 mt-2 sm:mt-3">
            {loading ? "..." : stats.totalLikes}
          </div>
        </div>
      </div>

      {/* Box Muat Naik & Nota Terkini */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Kad Upload Note */}
        <div className="p-6 sm:p-8 rounded-3xl bg-white dark:bg-[#080d1a] border border-slate-200 dark:border-slate-800/80 flex flex-col justify-between shadow-sm dark:shadow-none">
          <div>
            <div className="flex items-center gap-4 mb-4">
              <div className="p-3 rounded-2xl bg-cyan-50 dark:bg-cyan-950/50 text-cyan-600 dark:text-cyan-400 border border-cyan-200 dark:border-cyan-800/30 shrink-0">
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
                <h2 className="text-lg font-bold text-slate-900 dark:text-white">
                  {t.uploadBoxTitle}
                </h2>
                <p className="text-xs text-slate-500 dark:text-gray-400 mt-0.5">
                  {t.uploadBoxDesc}
                </p>
              </div>
            </div>

            <Link
              href="/dashboard/upload"
              className="mt-4 border-2 border-dashed border-slate-300 dark:border-slate-800 hover:border-cyan-500/60 rounded-2xl p-6 flex flex-col items-center justify-center text-center group transition-all block"
            >
              <span className="text-xs font-medium text-slate-600 dark:text-gray-400 group-hover:text-cyan-600 dark:group-hover:text-cyan-400 transition-colors">
                {t.dragDropLabel}
              </span>
              <span className="text-[10px] text-slate-400 dark:text-gray-500 mt-1.5">
                {t.fileLimitHint}
              </span>
            </Link>
          </div>

          <div className="mt-6">
            <Link
              href="/dashboard/upload"
              className="inline-block px-5 py-2.5 rounded-xl bg-cyan-500 dark:bg-cyan-400 hover:bg-cyan-600 dark:hover:bg-cyan-300 text-white dark:text-slate-950 text-xs font-bold transition-all shadow-lg shadow-cyan-500/20"
            >
              {t.uploadBtn}
            </Link>
          </div>
        </div>

        {/* Kad Recent Notes */}
        <div className="p-6 sm:p-8 rounded-3xl bg-white dark:bg-[#080d1a] border border-slate-200 dark:border-slate-800/80 flex flex-col shadow-sm dark:shadow-none">
          <div className="flex items-center justify-between gap-4 mb-5">
            <div className="flex items-center gap-4">
              <div className="p-3 rounded-2xl bg-blue-50 dark:bg-blue-950/50 text-blue-600 dark:text-blue-400 border border-blue-200 dark:border-blue-800/30 shrink-0">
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
                    d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z"
                  />
                </svg>
              </div>
              <div>
                <h2 className="text-lg font-bold text-slate-900 dark:text-white">
                  {t.recentBoxTitle}
                </h2>
                <p className="text-xs text-slate-500 dark:text-gray-400 mt-0.5">
                  {t.recentBoxDesc}
                </p>
              </div>
            </div>
            <Link
              href="/dashboard/search"
              className="text-xs font-semibold text-cyan-600 dark:text-cyan-400 hover:text-cyan-500 dark:hover:text-cyan-300 shrink-0"
            >
              {t.viewAll}
            </Link>
          </div>

          <div className="space-y-2.5 flex-1">
            {loading ? (
              <div className="text-xs text-slate-400 dark:text-gray-500 py-6 text-center">
                ...
              </div>
            ) : recentNotes.length === 0 ? (
              <div className="text-xs text-slate-400 dark:text-gray-500 py-6 text-center border border-dashed border-slate-300 dark:border-slate-800 rounded-2xl">
                {t.noNotes}
              </div>
            ) : (
              recentNotes.map((note) => (
                <Link
                  key={note.id}
                  href={`/dashboard/search?q=${encodeURIComponent(
                    note.title || "",
                  )}`}
                  className="flex items-center justify-between gap-3 p-3 rounded-xl bg-slate-50 dark:bg-[#050914] border border-slate-200 dark:border-slate-800/80 hover:border-cyan-500/40 transition-colors group"
                >
                  <div className="min-w-0 flex-1">
                    <p className="text-xs font-semibold text-slate-800 dark:text-gray-200 group-hover:text-cyan-600 dark:group-hover:text-cyan-400 truncate transition-colors">
                      {note.title || "Tanpa Tajuk"}
                    </p>
                    <p className="text-[10px] text-slate-500 dark:text-gray-500 mt-0.5 truncate">
                      {note.course || note.subject || note.category || "Umum"}
                    </p>
                  </div>

                  <div className="flex items-center gap-2.5 shrink-0">
                    <span className="text-[10px] text-slate-400 dark:text-gray-500">
                      {note.created_at
                        ? new Date(note.created_at).toLocaleDateString()
                        : ""}
                    </span>
                    {note.file_url && (
                      <button
                        type="button"
                        onClick={(e) => handleQuickDownload(note, e)}
                        title={t.downloadTooltip}
                        className="p-1.5 rounded-lg bg-blue-50 dark:bg-blue-950/40 text-blue-600 dark:text-blue-400 hover:bg-blue-100 dark:hover:bg-blue-900/50 border border-blue-200 dark:border-blue-800/30 transition-colors cursor-pointer"
                      >
                        <svg
                          className="w-3.5 h-3.5"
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
                      </button>
                    )}
                  </div>
                </Link>
              ))
            )}
          </div>
        </div>
      </div>
    </main>
  );
}
