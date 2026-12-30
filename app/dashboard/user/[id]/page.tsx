"use client";

import { useState, useEffect } from "react";
import { useParams } from "next/navigation";
import Link from "next/link";
import { supabase } from "@/lib/supabase";
import { useSettings } from "@/app/SettingsContext";

export default function PublicUserProfilePage() {
  const params = useParams();
  const userId = params?.id as string;
  const { language } = useSettings();

  const [profile, setProfile] = useState<any>(null);
  const [notes, setNotes] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  const formatRoleBadge = (role?: string) => {
    const r = (role || "student").toLowerCase();
    if (r === "lecturer" || r === "pensyarah") {
      return language === "en" ? "LECTURER" : "PENSYARAH";
    }
    return language === "en" ? "STUDENT" : "PELAJAR";
  };

  useEffect(() => {
    if (!userId) return;
    async function fetchPublicProfile() {
      setLoading(true);
      const { data: profData } = await supabase
        .from("profiles")
        .select("id, name, username, university, avatar_url, role")
        .eq("id", userId)
        .single();

      const { data: notesData } = await supabase
        .from("notes")
        .select("id, title, subject, field, views, likes, created_at")
        .eq("user_id", userId)
        .order("created_at", { ascending: false });

      if (profData) setProfile(profData);
      if (notesData) setNotes(notesData);
      setLoading(false);
    }
    fetchPublicProfile();
  }, [userId]);

  if (loading) {
    return (
      <div className="p-8 text-center text-slate-400 text-sm">
        {language === "ms" ? "Memuatkan profil..." : "Loading profile..."}
      </div>
    );
  }

  if (!profile) {
    return (
      <div className="p-8 text-center space-y-3">
        <p className="text-slate-300 font-semibold">
          {language === "ms" ? "Profil tidak ditemui." : "Profile not found."}
        </p>
        <Link
          href="/dashboard/forum"
          className="text-xs text-cyan-400 hover:underline"
        >
          ← {language === "ms" ? "Kembali ke Forum" : "Back to Forum"}
        </Link>
      </div>
    );
  }

  const isLecturer = (profile.role || "").toLowerCase() === "lecturer";

  return (
    <main className="p-6 lg:p-8 max-w-5xl mx-auto space-y-6">
      <Link
        href="/dashboard/forum"
        className="inline-flex items-center gap-2 text-xs text-slate-400 hover:text-cyan-400 transition"
      >
        ← {language === "ms" ? "Kembali ke Forum" : "Back to Forum"}
      </Link>

      {/* Profile Header Card */}
      <div className="p-6 sm:p-8 rounded-3xl bg-[#0c1427]/80 border border-slate-800 flex flex-col sm:flex-row items-center gap-6">
        <div className="w-24 h-24 rounded-full bg-slate-800 border-2 border-cyan-500/40 overflow-hidden shrink-0 flex items-center justify-center">
          {profile.avatar_url ? (
            <img
              src={profile.avatar_url}
              alt={profile.name}
              className="w-full h-full object-cover"
            />
          ) : (
            <span className="text-2xl font-bold text-cyan-400">
              {profile.name?.[0]?.toUpperCase() || "U"}
            </span>
          )}
        </div>

        <div className="text-center sm:text-left">
          <div className="flex items-center justify-center sm:justify-start gap-3 flex-wrap">
            <h1 className="text-2xl font-extrabold text-white">
              {profile.name || profile.username || "Pengguna"}
            </h1>
            <span
              className={`px-2.5 py-0.5 rounded-md text-[10px] font-bold uppercase tracking-wider border ${
                isLecturer
                  ? "bg-amber-500/15 text-amber-400 border-amber-500/30"
                  : "bg-cyan-950 text-cyan-400 border-cyan-800/50"
              }`}
            >
              {formatRoleBadge(profile.role)}
            </span>
          </div>

          {profile.username && (
            <p className="text-xs text-cyan-400 mt-1">@{profile.username}</p>
          )}

          <p className="text-sm text-slate-300 mt-2">
            🏛️{" "}
            {profile.university ||
              (language === "ms"
                ? "Universiti tidak dinyatakan"
                : "University not specified")}
          </p>
        </div>
      </div>

      {/* Shared Notes */}
      <div className="p-6 rounded-3xl bg-[#0c1427]/80 border border-slate-800">
        <h2 className="text-sm font-bold text-white mb-4">
          {language === "ms"
            ? `Nota Dikongsikan (${notes.length})`
            : `Shared Notes (${notes.length})`}
        </h2>

        {notes.length > 0 ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            {notes.map((note) => (
              <div
                key={note.id}
                className="p-4 rounded-2xl bg-[#090e1a] border border-slate-800 space-y-1.5"
              >
                <h3 className="text-sm font-bold text-white line-clamp-1">
                  {note.title}
                </h3>
                <p className="text-xs text-cyan-400">
                  {note.subject} • {note.field}
                </p>
                <p className="text-[11px] text-slate-500">
                  {note.views || 0} views • {note.likes || 0} likes
                </p>
              </div>
            ))}
          </div>
        ) : (
          <p className="text-xs text-slate-500">
            {language === "ms"
              ? "Belum ada nota dikongsikan lagi."
              : "No notes shared yet."}
          </p>
        )}
      </div>
    </main>
  );
}
