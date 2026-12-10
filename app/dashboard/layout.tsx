"use client";

import React, { useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useSettings } from "@/app/SettingsContext";
import AiChatWidget from "@/components/AiChatWidget";

export default function DashboardLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const pathname = usePathname();
  const { language } = useSettings();
  const [isSidebarOpen, setIsSidebarOpen] = useState(true);
  const [isAiChatOpen, setIsAiChatOpen] = useState(false);

  // Kamus Terjemahan Sidebar
  const nav = {
    ms: {
      dashboard: "Dashboard",
      myNotes: "Nota Saya",
      uploadNote: "Muat Naik Nota",
      searchNotes: "Cari Nota",
      forum: "Forum Perbincangan",
      bookmarks: "Penanda Buku",
      profile: "Profil",
      settings: "Tetapan",
      aiAssistant: "Pembantu AI",
      logout: "Log Keluar",
    },
    en: {
      dashboard: "Dashboard",
      myNotes: "My Notes",
      uploadNote: "Upload Note",
      searchNotes: "Search Notes",
      forum: "Discussion Forum",
      bookmarks: "Bookmarks",
      profile: "Profile",
      settings: "Settings",
      aiAssistant: "AI Study Assistant",
      logout: "Log Out",
    },
  }[language];

  const menuItems = [
    { name: nav.dashboard, path: "/dashboard", icon: "🏠" },
    { name: nav.myNotes, path: "/dashboard/my-notes", icon: "📄" },
    { name: nav.uploadNote, path: "/dashboard/upload", icon: "📤" },
    { name: nav.searchNotes, path: "/dashboard/search", icon: "🔍" },
    { name: nav.forum, path: "/dashboard/forum", icon: "💬" },
    { name: nav.bookmarks, path: "/dashboard/bookmarks", icon: "🔖" },
    { name: nav.profile, path: "/dashboard/profile", icon: "👤" },
    { name: nav.settings, path: "/dashboard/settings", icon: "⚙️" },
  ];

  return (
    <div className="flex min-h-screen bg-[#050914] text-gray-100 relative">
      {/* Sidebar Global */}
      <aside
        className={`${
          isSidebarOpen ? "w-64" : "w-20"
        } transition-all duration-300 bg-[#080d1a] border-r border-slate-800 flex flex-col shrink-0 min-h-screen`}
      >
        {/* Header Logo & Tajuk */}
        <div className="p-4 flex items-center justify-between border-b border-slate-800/80">
          {isSidebarOpen && (
            <div className="flex items-center gap-2.5">
              <img
                src="/logo.jpg"
                alt="StudyShare Logo"
                width={28}
                height={28}
                className="rounded-lg object-cover"
              />
              <span className="font-extrabold text-lg text-white tracking-wide">
                StudyShare
              </span>
            </div>
          )}
          <button
            onClick={() => setIsSidebarOpen(!isSidebarOpen)}
            className="p-2 text-gray-400 hover:text-white rounded-lg transition-colors cursor-pointer"
          >
            ☰
          </button>
        </div>

        {/* Menu Navigasi */}
        <nav className="p-3 space-y-1 flex-1">
          {menuItems.map((item) => {
            const isActive =
              item.path === "/dashboard"
                ? pathname === "/dashboard"
                : pathname.startsWith(item.path);

            return (
              <Link
                key={item.path}
                href={item.path}
                className={`flex items-center gap-3 px-4 py-3 rounded-xl text-xs font-semibold transition-all ${
                  isActive
                    ? "bg-cyan-500/10 text-cyan-400 border border-cyan-500/30"
                    : "text-gray-400 hover:bg-slate-800/50 hover:text-gray-200"
                }`}
              >
                <span className="text-base">{item.icon}</span>
                {isSidebarOpen && <span>{item.name}</span>}
              </Link>
            );
          })}

          {/* Butang Pintasan AI Study Assistant */}
          <button
            onClick={() => setIsAiChatOpen(!isAiChatOpen)}
            className={`w-full flex items-center justify-between px-4 py-3 rounded-xl text-xs font-semibold transition-all cursor-pointer mt-2 ${
              isAiChatOpen
                ? "bg-indigo-500/20 text-indigo-300 border border-indigo-500/40"
                : "text-indigo-400 hover:bg-indigo-500/10 border border-transparent"
            }`}
          >
            <div className="flex items-center gap-3">
              <span className="text-base">✨</span>
              {isSidebarOpen && <span>{nav.aiAssistant}</span>}
            </div>
            {isSidebarOpen && (
              <span className="px-2 py-0.5 text-[10px] font-bold bg-indigo-500 text-white rounded-full">
                AI
              </span>
            )}
          </button>

          {/* Garis Pemisah & Butang Log Out Terus di Bawah AI Study Assistant */}
          <div className="pt-3 mt-3 border-t border-slate-800/80">
            <Link
              href="/logout"
              title={nav.logout}
              className="flex items-center gap-3 px-4 py-3 rounded-xl text-xs font-semibold text-rose-400 hover:bg-rose-500/10 hover:text-rose-300 transition-all"
            >
              <span className="text-base">🚪</span>
              {isSidebarOpen && <span>{nav.logout}</span>}
            </Link>
          </div>
        </nav>
      </aside>

      {/* Area Konten Utama */}
      <div className="flex-1 overflow-y-auto">{children}</div>

      {/* Kotak Chat AI Terapung */}
      <AiChatWidget isOpen={isAiChatOpen} setIsOpen={setIsAiChatOpen} />
    </div>
  );
}
