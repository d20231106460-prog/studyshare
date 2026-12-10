"use client";

import { useState, useEffect } from "react";
import { supabase } from "@/lib/supabase";
import { useSettings } from "@/app/SettingsContext";

interface BookmarkedNote {
  id: string; // bookmark id
  note_id: string;
  notes: {
    id: string;
    title: string;
    field: string;
    subject: string;
    file_url: string;
    thumbnail_url?: string | null;
    created_at: string;
    user_id: string;
    profiles?: { full_name: string } | null;
  };
}

function UniversalDocumentThumbnail({
  url,
  title,
}: {
  url: string;
  title: string;
}) {
  if (!url) return null;
  const ext = url.split(".").pop()?.split("?")[0].toLowerCase() || "";

  if (["png", "jpg", "jpeg", "webp", "gif", "svg"].includes(ext)) {
    return (
      <img
        src={url}
        alt={title}
        className="w-full h-full object-cover object-top rounded-xl group-hover:scale-105 transition-transform duration-300"
      />
    );
  }

  if (ext === "pdf") {
    return (
      <div className="w-full h-full relative overflow-hidden bg-white flex items-center justify-center pointer-events-none">
        <iframe
          src={`https://docs.google.com/gview?url=${encodeURIComponent(url)}&embedded=true`}
          className="w-[125%] h-[150%] -mt-8 border-0 pointer-events-none scale-110"
          title={title}
          loading="lazy"
        />
      </div>
    );
  }

  if (["pptx", "ppt", "docx", "doc", "xlsx", "xls"].includes(ext)) {
    return (
      <div className="w-full h-full relative overflow-hidden bg-white flex items-center justify-center pointer-events-none">
        <iframe
          src={`https://view.officeapps.live.com/op/embed.aspx?src=${encodeURIComponent(url)}`}
          className="w-[125%] h-[150%] -mt-8 border-0 pointer-events-none scale-110"
          title={title}
          loading="lazy"
        />
      </div>
    );
  }

  return (
    <div className="w-full h-full bg-[#080d1a] border border-slate-700/60 rounded-lg p-3 flex flex-col justify-between shadow-inner">
      <div className="space-y-1.5">
        <div className="w-3/4 h-2 bg-slate-700/80 rounded-full"></div>
        <div className="w-1/2 h-1.5 bg-slate-800 rounded-full"></div>
      </div>
      <div className="text-center py-2">
        <span className="text-xs font-black tracking-wider text-cyan-400/90 uppercase line-clamp-2">
          {title}
        </span>
      </div>
      <div className="w-full h-1.5 bg-slate-800 rounded-full"></div>
    </div>
  );
}

export default function BookmarksPage() {
  const { language } = useSettings();
  const [bookmarks, setBookmarks] = useState<BookmarkedNote[]>([]);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState<"all" | "lists">("all");

  // Kamus Bahasa (Localization Dictionary)
  const t = {
    ms: {
      title: "Disimpan",
      subtitle: "Semua item dan senarai yang anda simpan berada di sini.",
      createList: "Cipta senarai",
      createListAlert: "Fungsi Cipta Senarai akan datang!",
      allSaved: "Semua Disimpan",
      lists: "Senarai",
      loadingText: "Memuatkan item yang disimpan...",
      noLists: "Tiada senarai khas dicipta lagi.",
      noBookmarks: "Tiada item yang disimpan sebagai penanda buku.",
      by: "oleh",
      defaultUser: "Pengguna StudyShare",
      deleteTitle: "Padam dari Penanda Buku",
    },
    en: {
      title: "Saved Items",
      subtitle: "All your saved items and custom lists are stored here.",
      createList: "Create list",
      createListAlert: "Create List feature is coming soon!",
      allSaved: "All Saved",
      lists: "Lists",
      loadingText: "Loading saved items...",
      noLists: "No custom lists created yet.",
      noBookmarks: "No items saved as bookmarks.",
      by: "by",
      defaultUser: "StudyShare User",
      deleteTitle: "Remove from Bookmarks",
    },
  }[language];

  useEffect(() => {
    fetchBookmarks();
  }, []);

  async function fetchBookmarks() {
    try {
      setLoading(true);
      const { data: userData } = await supabase.auth.getUser();

      if (!userData?.user) {
        return;
      }

      const { data, error } = await supabase
        .from("bookmarks")
        .select(
          `
          id,
          note_id,
          notes (
            id,
            title,
            field,
            subject,
            file_url,
            thumbnail_url,
            created_at,
            user_id
          )
        `,
        )
        .eq("user_id", userData.user.id)
        .order("created_at", { ascending: false });

      if (!error && data) {
        setBookmarks(data as unknown as BookmarkedNote[]);
      }
    } catch (err) {
      console.error("Gagal memuatkan penanda buku:", err);
    } finally {
      setLoading(false);
    }
  }

  const removeBookmark = async (bookmarkId: string, e: React.MouseEvent) => {
    e.stopPropagation();
    const { error } = await supabase
      .from("bookmarks")
      .delete()
      .eq("id", bookmarkId);

    if (!error) {
      setBookmarks((prev) => prev.filter((item) => item.id !== bookmarkId));
    }
  };

  return (
    <main className="p-6 lg:p-8">
      <div className="max-w-7xl mx-auto space-y-6">
        {/* HEADER TAJUK & BUTANG */}
        <div>
          <h1 className="text-3xl sm:text-4xl font-serif font-bold text-white tracking-tight">
            {t.title}
          </h1>
          <p className="text-sm text-gray-400 mt-1">{t.subtitle}</p>

          {/* BUTANG CIPTA SENARAI */}
          <div className="mt-4">
            <button
              onClick={() => alert(t.createListAlert)}
              className="bg-white hover:bg-gray-100 text-slate-950 font-bold text-xs px-4 py-2.5 rounded-xl transition-all shadow-md flex items-center gap-2 cursor-pointer"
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
                  strokeWidth="2.5"
                  d="M12 4v16m8-8H4"
                />
              </svg>
              {t.createList}
            </button>
          </div>
        </div>

        {/* TAB NAVIGASI (ALL SAVED / LISTS) */}
        <div className="flex border-b border-slate-800 gap-8 pt-2">
          <button
            onClick={() => setActiveTab("all")}
            className={`pb-3 text-sm font-bold transition-all border-b-2 cursor-pointer ${
              activeTab === "all"
                ? "border-cyan-400 text-cyan-400"
                : "border-transparent text-gray-400 hover:text-white"
            }`}
          >
            {t.allSaved}
          </button>
          <button
            onClick={() => setActiveTab("lists")}
            className={`pb-3 text-sm font-bold transition-all border-b-2 cursor-pointer ${
              activeTab === "lists"
                ? "border-cyan-400 text-cyan-400"
                : "border-transparent text-gray-400 hover:text-white"
            }`}
          >
            {t.lists}
          </button>
        </div>

        {/* SENARAI KAD DOKUMEN / NOTA (GRID) */}
        {loading ? (
          <div className="p-12 text-center text-gray-400 font-medium">
            {t.loadingText}
          </div>
        ) : activeTab === "lists" ? (
          <div className="p-12 text-center text-gray-400 bg-[#0c1427]/40 border border-slate-800 rounded-3xl">
            {t.noLists}
          </div>
        ) : bookmarks.length === 0 ? (
          <div className="p-12 text-center text-gray-400 bg-[#0c1427]/40 border border-slate-800 rounded-3xl">
            {t.noBookmarks}
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6 pt-2">
            {bookmarks.map((item) => {
              const note = item.notes;
              if (!note) return null;

              return (
                <div
                  key={item.id}
                  onClick={() => window.open(note.file_url, "_blank")}
                  className="bg-[#0c1427]/90 border border-slate-800 hover:border-cyan-500/50 rounded-2xl p-4 flex flex-col justify-between group transition-all duration-300 hover:-translate-y-1 shadow-xl relative overflow-hidden cursor-pointer"
                >
                  <div>
                    {/* BINGKAI PREVIEW DOKUMEN */}
                    <div className="w-full h-52 bg-[#050914] border border-slate-800/80 rounded-xl mb-3.5 relative overflow-hidden flex items-center justify-center p-0">
                      {note.thumbnail_url ? (
                        <img
                          src={note.thumbnail_url}
                          alt={note.title}
                          className="w-full h-full object-cover object-top rounded-xl group-hover:scale-105 transition-transform duration-300"
                        />
                      ) : (
                        <UniversalDocumentThumbnail
                          url={note.file_url}
                          title={note.title}
                        />
                      )}
                    </div>

                    {/* TAJUK NOTA */}
                    <h3 className="font-bold text-white text-base tracking-tight line-clamp-2 group-hover:text-cyan-400 transition-colors mb-1">
                      {note.title}
                    </h3>

                    {/* MAKLUMAT PENGARAH / AKADEMIK */}
                    <p className="text-xs text-gray-400 font-medium line-clamp-1 mb-2">
                      {t.by}{" "}
                      <span className="text-gray-200">
                        {note.subject || t.defaultUser}
                      </span>
                    </p>
                  </div>

                  {/* BAHAGIAN BAWAH DENGAN IKON BOOKMARK BULAT */}
                  <div className="pt-3 border-t border-slate-800/80 flex items-center justify-between mt-2">
                    <span className="text-[11px] text-gray-500 font-medium">
                      {note.field}
                    </span>

                    {/* BUTANG PENANDA BUKU BULAT BERWARNA GELAP */}
                    <button
                      onClick={(e) => removeBookmark(item.id, e)}
                      className="w-9 h-9 rounded-full bg-[#1b2234] hover:bg-cyan-500/30 text-cyan-400 border border-cyan-500/40 flex items-center justify-center transition-all shadow-md cursor-pointer"
                      title={t.deleteTitle}
                    >
                      <svg
                        className="w-4 h-4"
                        fill="currentColor"
                        stroke="currentColor"
                        viewBox="0 0 24 24"
                      >
                        <path
                          strokeLinecap="round"
                          strokeLinejoin="round"
                          strokeWidth="2"
                          d="M5 5a2 2 0 012-2h10a2 2 0 012 2v16l-7-3.5L5 21V5z"
                        />
                      </svg>
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </main>
  );
}
