"use client";

import { useEffect, useState } from "react";
import { useParams } from "next/navigation";
import Link from "next/link";
import { supabase } from "@/lib/supabase";
import { useSettings } from "@/app/SettingsContext";

interface Profile {
  id: string;
  name?: string;
  full_name?: string;
  username?: string;
  avatar_url?: string | null;
  role?: string;
  university?: string | null;
  institution?: string | null;
  faculty?: string | null;
  course?: string | null;
  bio?: string | null;
}

type TabKey = "threads" | "replies" | "notes";

export default function UserProfilePage() {
  const params = useParams();
  const userId = params?.id as string;
  const { language } = useSettings();

  const [profile, setProfile] = useState<Profile | null>(null);
  const [notes, setNotes] = useState<any[]>([]);
  const [posts, setPosts] = useState<any[]>([]);
  const [replies, setReplies] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState<TabKey>("threads");

  const t = {
    ms: {
      backToForum: "← Kembali ke Forum",
      loading: "Memuatkan profil...",
      defaultUser: "Pengguna StudyShare",
      student: "Pelajar",
      lecturer: "Pensyarah",
      notesCountLabel: "nota",
      postsCountLabel: "post",
      repliesCountLabel: "komen",
      tabThreads: "Perbincangan",
      tabReplies: "Komen",
      tabNotes: "Nota",
      emptyThreads: "Belum ada perbincangan lagi.",
      emptyReplies: "Belum ada komen lagi.",
      emptyNotes: "Belum ada nota yang dimuat naik lagi.",
      replyingOn: "Membalas pada:",
      justNow: "baru tadi",
    },
    en: {
      backToForum: "← Back to Forum",
      loading: "Loading profile...",
      defaultUser: "StudyShare User",
      student: "Student",
      lecturer: "Lecturer",
      notesCountLabel: "notes",
      postsCountLabel: "threads",
      repliesCountLabel: "replies",
      tabThreads: "Threads",
      tabReplies: "Replies",
      tabNotes: "Notes",
      emptyThreads: "No threads posted yet.",
      emptyReplies: "No replies yet.",
      emptyNotes: "No notes uploaded yet.",
      replyingOn: "Replying on:",
      justNow: "just now",
    },
  }[language];

  useEffect(() => {
    if (!userId) return;

    const fetchUserProfile = async () => {
      setLoading(true);

      const [profRes, postsRes, repliesRes, notesRes] = await Promise.all([
        supabase.from("profiles").select("*").eq("id", userId).single(),
        supabase
          .from("forum_posts")
          .select("*")
          .eq("user_id", userId)
          .order("created_at", { ascending: false }),
        supabase
          .from("forum_replies")
          .select("*, forum_posts(title)")
          .eq("user_id", userId)
          .order("created_at", { ascending: false }),
        supabase
          .from("notes")
          .select("*")
          .eq("user_id", userId)
          .order("created_at", { ascending: false }),
      ]);

      if (profRes.data) setProfile(profRes.data);
      if (postsRes.data) setPosts(postsRes.data);
      if (repliesRes.data) setReplies(repliesRes.data);
      if (notesRes.data) setNotes(notesRes.data);

      setLoading(false);
    };

    fetchUserProfile();
  }, [userId]);

  const formatTimeAgo = (dateStr?: string) => {
    if (!dateStr) return "";
    const diffSec = Math.floor(
      (Date.now() - new Date(dateStr).getTime()) / 1000,
    );
    if (diffSec < 60) return t.justNow;
    const diffMin = Math.floor(diffSec / 60);
    if (diffMin < 60) return `${diffMin}m`;
    const diffHr = Math.floor(diffMin / 60);
    if (diffHr < 24) return `${diffHr}h`;
    const diffDay = Math.floor(diffHr / 24);
    return `${diffDay}d`;
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-[#060b16] text-gray-400 flex items-center justify-center text-sm">
        {t.loading}
      </div>
    );
  }

  const displayName =
    profile?.name || profile?.full_name || profile?.username || t.defaultUser;

  const isLecturer = profile?.role?.toLowerCase() === "lecturer";
  const universityName = profile?.university || profile?.institution;
  const handleName =
    profile?.username || displayName.toLowerCase().replace(/\s+/g, ".");

  return (
    <div className="min-h-screen bg-[#060b16] text-white px-4 sm:px-6 lg:px-8 py-6">
      <div className="max-w-5xl mx-auto">
        {/* Pautan Kembali */}
        <Link
          href="/dashboard/forum"
          className="inline-flex items-center gap-1.5 text-xs text-cyan-400 hover:text-cyan-300 mb-5 transition-colors"
        >
          {t.backToForum}
        </Link>

        {/* Kad Profil Utama gaya Threads */}
        <div className="bg-[#0b1222] border border-slate-800/80 rounded-3xl overflow-hidden">
          <div className="p-6 sm:p-8 space-y-5">
            {/* Baris Atas: Nama & Handle di Kiri, Avatar Besar di Kanan */}
            <div className="flex items-start justify-between gap-4">
              <div className="space-y-1 min-w-0">
                <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight text-white break-words">
                  {displayName}
                </h1>
                <p className="text-sm text-gray-400">@{handleName}</p>
              </div>

              {profile?.avatar_url ? (
                <img
                  src={profile.avatar_url}
                  alt={displayName}
                  className="w-20 h-20 sm:w-24 sm:h-24 rounded-full object-cover border-2 border-slate-700 shrink-0"
                />
              ) : (
                <div className="w-20 h-20 sm:w-24 sm:h-24 rounded-full bg-cyan-500/20 text-cyan-400 flex items-center justify-center font-bold text-2xl border-2 border-cyan-500/30 shrink-0">
                  {displayName.charAt(0).toUpperCase()}
                </div>
              )}
            </div>

            {/* Bio */}
            {profile?.bio && (
              <p className="text-sm text-gray-200 leading-relaxed whitespace-pre-line max-w-3xl">
                {profile.bio}
              </p>
            )}

            {/* Pill Badges gaya Threads */}
            <div className="flex flex-wrap items-center gap-2">
              <span
                className={`text-xs font-medium px-3 py-1 rounded-full border ${
                  isLecturer
                    ? "bg-amber-500/15 text-amber-300 border-amber-500/30"
                    : "bg-cyan-500/15 text-cyan-300 border-cyan-500/30"
                }`}
              >
                {isLecturer ? t.lecturer : t.student}
              </span>

              {universityName && (
                <span className="text-xs font-medium px-3 py-1 rounded-full border border-slate-700/80 bg-[#11192c] text-gray-200">
                  🎓 {universityName}
                </span>
              )}

              {profile?.faculty && (
                <span className="text-xs font-medium px-3 py-1 rounded-full border border-slate-700/80 bg-[#11192c] text-gray-300">
                  {profile.faculty}
                </span>
              )}

              {profile?.course && (
                <span className="text-xs font-medium px-3 py-1 rounded-full border border-slate-700/80 bg-[#11192c] text-gray-300">
                  {profile.course}
                </span>
              )}
            </div>

            {/* Statistik Ringkas sebaris */}
            <div className="flex items-center justify-between text-xs sm:text-sm text-gray-400 pt-1">
              <p>
                <span className="text-white font-semibold">{notes.length}</span>{" "}
                {t.notesCountLabel}
                <span className="mx-2 text-slate-600">•</span>
                <span className="text-white font-semibold">
                  {posts.length}
                </span>{" "}
                {t.postsCountLabel}
                <span className="mx-2 text-slate-600">•</span>
                <span className="text-white font-semibold">
                  {replies.length}
                </span>{" "}
                {t.repliesCountLabel}
              </p>
            </div>
          </div>

          {/* Bar Tab: Tukar kandungan di bawah tanpa keluar halaman */}
          <div className="grid grid-cols-3 border-b border-t border-slate-800/80 text-sm font-semibold">
            {(
              [
                { key: "threads", label: t.tabThreads },
                { key: "replies", label: t.tabReplies },
                { key: "notes", label: t.tabNotes },
              ] as { key: TabKey; label: string }[]
            ).map((tab) => (
              <button
                key={tab.key}
                onClick={() => setActiveTab(tab.key)}
                className={`py-3.5 text-center transition-colors relative cursor-pointer ${
                  activeTab === tab.key
                    ? "text-white"
                    : "text-gray-500 hover:text-gray-300"
                }`}
              >
                {tab.label}
                {activeTab === tab.key && (
                  <span className="absolute bottom-0 left-0 right-0 h-[2px] bg-white rounded-full" />
                )}
              </button>
            ))}
          </div>

          {/* Kandungan Tab — Setiap item boleh ditekan terus ke destinasi */}
          <div className="divide-y divide-slate-800/80">
            {/* TAB: THREADS */}
            {activeTab === "threads" &&
              (posts.length === 0 ? (
                <div className="py-12 text-center text-sm text-gray-500">
                  {t.emptyThreads}
                </div>
              ) : (
                posts.map((p) => (
                  <Link
                    key={p.id}
                    href={`/dashboard/forum#post-${p.id}`}
                    className="flex gap-3.5 p-5 sm:p-6 hover:bg-slate-900/40 transition-colors cursor-pointer"
                  >
                    {profile?.avatar_url ? (
                      <img
                        src={profile.avatar_url}
                        alt={displayName}
                        className="w-10 h-10 rounded-full object-cover border border-slate-700 shrink-0"
                      />
                    ) : (
                      <div className="w-10 h-10 rounded-full bg-cyan-500/20 text-cyan-400 flex items-center justify-center font-bold text-sm border border-cyan-500/30 shrink-0">
                        {displayName.charAt(0).toUpperCase()}
                      </div>
                    )}

                    <div className="flex-1 min-w-0 space-y-1.5">
                      <div className="flex items-center gap-2">
                        <span className="text-sm font-bold text-white truncate">
                          {displayName}
                        </span>
                        <span className="text-xs text-gray-500 shrink-0">
                          {formatTimeAgo(p.created_at)}
                        </span>
                      </div>
                      <h3 className="text-sm sm:text-base font-bold text-white">
                        {p.title}
                      </h3>
                      <p className="text-sm text-gray-300 leading-relaxed whitespace-pre-line">
                        {p.content}
                      </p>
                      {p.tags && p.tags.length > 0 && (
                        <div className="flex flex-wrap gap-1.5 pt-1">
                          {p.tags.map((tag: string) => (
                            <span
                              key={tag}
                              className="text-xs text-cyan-400 font-medium"
                            >
                              #{tag}
                            </span>
                          ))}
                        </div>
                      )}
                    </div>
                  </Link>
                ))
              ))}

            {/* TAB: REPLIES */}
            {activeTab === "replies" &&
              (replies.length === 0 ? (
                <div className="py-12 text-center text-sm text-gray-500">
                  {t.emptyReplies}
                </div>
              ) : (
                replies.map((r) => (
                  <Link
                    key={r.id}
                    href={
                      r.post_id
                        ? `/dashboard/forum#post-${r.post_id}`
                        : "/dashboard/forum"
                    }
                    className="flex gap-3.5 p-5 sm:p-6 hover:bg-slate-900/40 transition-colors cursor-pointer"
                  >
                    {profile?.avatar_url ? (
                      <img
                        src={profile.avatar_url}
                        alt={displayName}
                        className="w-10 h-10 rounded-full object-cover border border-slate-700 shrink-0"
                      />
                    ) : (
                      <div className="w-10 h-10 rounded-full bg-cyan-500/20 text-cyan-400 flex items-center justify-center font-bold text-sm border border-cyan-500/30 shrink-0">
                        {displayName.charAt(0).toUpperCase()}
                      </div>
                    )}

                    <div className="flex-1 min-w-0 space-y-1.5">
                      <div className="flex items-center gap-2">
                        <span className="text-sm font-bold text-white truncate">
                          {displayName}
                        </span>
                        <span className="text-xs text-gray-500 shrink-0">
                          {formatTimeAgo(r.created_at)}
                        </span>
                      </div>
                      {r.forum_posts?.title && (
                        <p className="text-xs text-cyan-400 font-medium">
                          {t.replyingOn} {r.forum_posts.title}
                        </p>
                      )}
                      <p className="text-sm text-gray-300 leading-relaxed whitespace-pre-line">
                        {r.content}
                      </p>
                    </div>
                  </Link>
                ))
              ))}

            {/* TAB: NOTES */}
            {activeTab === "notes" &&
              (notes.length === 0 ? (
                <div className="py-12 text-center text-sm text-gray-500">
                  {t.emptyNotes}
                </div>
              ) : (
                notes.map((n) => {
                  const rawImg =
                    n.thumbnail_url ||
                    n.cover_url ||
                    n.image_url ||
                    n.preview_url ||
                    (typeof n.file_url === "string" &&
                    /\.(png|jpe?g|webp|gif)(\?.*)?$/i.test(n.file_url)
                      ? n.file_url
                      : null);

                  return (
                    <Link
                      key={n.id}
                      href={`/dashboard/notes/${n.id}`}
                      className="flex items-start gap-4 p-5 sm:p-6 hover:bg-slate-900/40 transition-colors cursor-pointer group"
                    >
                      {/* Gambar / Thumbnail Nota */}
                      {rawImg ? (
                        <img
                          src={rawImg}
                          alt={n.title || "Note"}
                          className="w-24 h-16 sm:w-32 sm:h-20 rounded-xl object-cover border border-slate-700/80 shrink-0 bg-slate-900"
                        />
                      ) : (
                        <div className="w-24 h-16 sm:w-32 sm:h-20 rounded-xl border border-slate-700/80 bg-[#11192c] flex flex-col items-center justify-center shrink-0 text-cyan-400">
                          <svg
                            className="w-6 h-6"
                            fill="none"
                            stroke="currentColor"
                            viewBox="0 0 24 24"
                          >
                            <path
                              strokeLinecap="round"
                              strokeLinejoin="round"
                              strokeWidth="1.8"
                              d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z"
                            />
                          </svg>
                          <span className="text-[10px] font-semibold mt-1 text-gray-400">
                            {n.file_type?.toUpperCase() || "NOTE"}
                          </span>
                        </div>
                      )}

                      {/* Maklumat Nota */}
                      <div className="flex-1 min-w-0 space-y-1">
                        <h3 className="text-sm sm:text-base font-bold text-white group-hover:text-cyan-400 transition-colors">
                          {n.title || n.subject || "Note"}
                        </h3>
                        {n.description && (
                          <p className="text-xs sm:text-sm text-gray-400 line-clamp-2">
                            {n.description}
                          </p>
                        )}
                        <div className="flex items-center gap-2 text-[11px] text-gray-500 pt-0.5">
                          {n.subject && (
                            <>
                              <span className="text-cyan-400/90 font-medium">
                                {n.subject}
                              </span>
                              <span>•</span>
                            </>
                          )}
                          <span>{formatTimeAgo(n.created_at)}</span>
                        </div>
                      </div>
                    </Link>
                  );
                })
              ))}
          </div>
        </div>
      </div>
    </div>
  );
}
