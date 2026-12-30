"use client";

import { useState, useEffect } from "react";
import { supabase } from "@/lib/supabase";
import { useSettings } from "@/app/SettingsContext";

export default function ProfilePage() {
  const { language } = useSettings();

  // State Modal & Form Edit
  const [isEditModalOpen, setIsEditModalOpen] = useState(false);
  const [editName, setEditName] = useState("");
  const [editUniversity, setEditUniversity] = useState("");
  const [editUsername, setEditUsername] = useState("");
  const [editAvatarUrl, setEditAvatarUrl] = useState("");
  const [editPassword, setEditPassword] = useState("");
  const [uploadingAvatar, setUploadingAvatar] = useState(false);
  const [isUpdating, setIsUpdating] = useState(false);

  // State Data Supabase
  const [profile, setProfile] = useState<{
    name?: string;
    username?: string;
    email?: string;
    university?: string;
    avatar_url?: string;
    role?: string;
  } | null>(null);

  const [notes, setNotes] = useState<any[]>([]);
  const [stats, setStats] = useState({
    totalUploaded: 0,
    totalDownloads: 0,
    totalLikes: 0,
  });
  const [loading, setLoading] = useState(true);

  // Kamus Bahasa (Localization Dictionary)
  const t = {
    ms: {
      editProfile: "Edit Profil",
      studentRole: "Pelajar",
      uploadedNotesCard: "NOTA DIMUAT NAIK",
      totalDownloadsCard: "JUMLAH MUAT TURUN",
      totalLikesCard: "JUMLAH SUKA",
      myNotesTab: "Nota Saya",
      colTitle: "TAJUK NOTA",
      colSubject: "SUBJEK",
      colField: "BIDANG",
      colUploaded: "DIMUAT NAIK",
      colDownloads: "MUAT TURUN",
      loadingText: "Memuatkan...",
      loadingNotes: "Memuatkan nota...",
      noNotes: "Tiada nota ditemui di pangkalan data.",
      viewAllNotes: "Lihat Semua Nota",
      newUser: "Pengguna Baharu",
      updateUniFallback: "Sila kemaskini universiti",
      modalTitle: "Edit Profil",
      avatarLabel: "Gambar Profil",
      noAvatar: "Tiada",
      fullNameLabel: "Nama Penuh",
      fullNamePlaceholder: "Isi Nama Penuh Anda",
      usernameLabel: "Username",
      usernamePlaceholder: "Contoh: ",
      uniLabel: "Universiti / Institusi",
      uniPlaceholder: "Contoh: Universiti Pendidikan Sultan Idris",
      passwordLabel: "Katalaluan Baharu (Biarkan jika tidak tukar)",
      cancelBtn: "Batal",
      saveBtn: "Simpan Perubahan",
      savingBtn: "Menyimpan...",
      alertSuccess: "Profil berjaya dikemas kini!",
      alertUploadFail: "Gagal memuat naik gambar: ",
      alertUpdateFail: "Gagal mengemaskini profil: ",
    },
    en: {
      editProfile: "Edit Profile",
      studentRole: "Student",
      uploadedNotesCard: "NOTES UPLOADED",
      totalDownloadsCard: "TOTAL DOWNLOADS",
      totalLikesCard: "TOTAL LIKES",
      myNotesTab: "My Notes",
      colTitle: "NOTE TITLE",
      colSubject: "SUBJECT",
      colField: "FIELD",
      colUploaded: "UPLOADED DATE",
      colDownloads: "DOWNLOADS",
      loadingText: "Loading...",
      loadingNotes: "Loading notes...",
      noNotes: "No notes found in database.",
      viewAllNotes: "View All Notes",
      newUser: "New User",
      updateUniFallback: "Please update university",
      modalTitle: "Edit Profile",
      avatarLabel: "Profile Picture",
      noAvatar: "None",
      fullNameLabel: "Full Name",
      fullNamePlaceholder: "Enter your full name",
      usernameLabel: "Username",
      usernamePlaceholder: "Enter your username",
      uniLabel: "University / Institution",
      uniPlaceholder: "e.g. Sultan Idris Education University",
      passwordLabel: "New Password (Leave blank to keep current)",
      cancelBtn: "Cancel",
      saveBtn: "Save Changes",
      savingBtn: "Saving...",
      alertSuccess: "Profile updated successfully!",
      alertUploadFail: "Failed to upload avatar: ",
      alertUpdateFail: "Failed to update profile: ",
    },
  }[language];

  // Fungsi format paparan lencana role mengikut bahasa
  const formatRoleBadge = (role?: string) => {
    const r = (role || "student").toLowerCase();
    if (r === "pensyarah" || r === "lecturer") {
      return language === "en" ? "LECTURER" : "PENSYARAH";
    }
    if (r === "pelajar" || r === "student") {
      return language === "en" ? "STUDENT" : "PELAJAR";
    }
    return role?.toUpperCase() || (language === "en" ? "STUDENT" : "PELAJAR");
  };

  useEffect(() => {
    fetchUserData();
  }, []);

  async function fetchUserData() {
    try {
      setLoading(true);

      const {
        data: { user },
        error: authError,
      } = await supabase.auth.getUser();

      if (authError || !user) {
        console.error("Pengguna belum log masuk");
        return;
      }

      // Ambil data dari jadual 'profiles'
      const { data: profileData } = await supabase
        .from("profiles")
        .select("*")
        .eq("id", user.id)
        .single();

      const currentUsername =
        profileData?.username || user.user_metadata?.username || "";
      const currentName =
        profileData?.name ||
        profileData?.full_name ||
        user.user_metadata?.full_name ||
        user.user_metadata?.name ||
        currentUsername ||
        t.newUser;
      const currentUniversity = profileData?.university || t.updateUniFallback;
      const currentAvatar = profileData?.avatar_url || "";

      // Utamakan role dari profiles, jika tiada guna user_metadata dari pendaftaran
      const rawRole = (
        profileData?.role ||
        user.user_metadata?.role ||
        "student"
      ).toLowerCase();
      const currentRole =
        rawRole === "pensyarah" || rawRole === "lecturer"
          ? "lecturer"
          : "student";

      setProfile({
        name: currentName,
        username: currentUsername,
        email: user.email || "email@example.com",
        university: currentUniversity,
        avatar_url: currentAvatar,
        role: currentRole,
      });

      // Isikan borang awal
      setEditName(currentName);
      setEditUsername(currentUsername);
      setEditUniversity(
        currentUniversity === t.updateUniFallback ||
          currentUniversity === "Sila kemaskini universiti"
          ? ""
          : currentUniversity,
      );
      setEditAvatarUrl(currentAvatar);
      setEditPassword("••••••••");

      // Ambil nota milik pengguna
      const { data: notesData } = await supabase
        .from("notes")
        .select("*")
        .eq("user_id", user.id)
        .order("created_at", { ascending: false });

      if (notesData) {
        setNotes(notesData);

        setStats({
          totalUploaded: notesData.length,
          totalDownloads: notesData.reduce(
            (acc, item) => acc + (item.downloads || 0),
            0,
          ),
          totalLikes: notesData.reduce(
            (acc, item) => acc + (item.likes || 0),
            0,
          ),
        });
      }
    } catch (err) {
      console.error("Gagal mengambil data dari Supabase:", err);
    } finally {
      setLoading(false);
    }
  }

  // Muat Naik Gambar Profil ke Supabase Storage (Bucket 'avatars')
  const handleAvatarUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    try {
      setUploadingAvatar(true);
      if (!e.target.files || e.target.files.length === 0) return;

      const file = e.target.files[0];
      const fileExt = file.name.split(".").pop();
      const fileName = `${Math.random()}.${fileExt}`;
      const filePath = `avatars/${fileName}`;

      const { error: uploadError } = await supabase.storage
        .from("avatars")
        .upload(filePath, file);

      if (uploadError) throw uploadError;

      const { data } = supabase.storage.from("avatars").getPublicUrl(filePath);
      setEditAvatarUrl(data.publicUrl);
    } catch (error: any) {
      alert(t.alertUploadFail + error.message);
    } finally {
      setUploadingAvatar(false);
    }
  };

  // Simpan Maklumat Profil Baharu & Katalaluan ke Supabase
  const handleUpdateProfile = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsUpdating(true);

    try {
      const {
        data: { user },
      } = await supabase.auth.getUser();
      if (!user) return;

      // Normalisasikan role kepada 'lecturer' atau 'student' supaya mematuhi check constraint Supabase
      const rawRole = (
        profile?.role ||
        user.user_metadata?.role ||
        "student"
      ).toLowerCase();
      const roleToSave =
        rawRole === "pensyarah" || rawRole === "lecturer"
          ? "lecturer"
          : "student";

      // 1. Simpan/Kemaskini data profil baharu ke jadual 'profiles'
      const { error: profileError } = await supabase.from("profiles").upsert({
        id: user.id,
        name: editName,
        username: editUsername,
        university: editUniversity,
        avatar_url: editAvatarUrl,
        role: roleToSave,
      });

      if (profileError) throw profileError;

      // 2. Kemaskini Katalaluan (Password) dalam Supabase Auth jika diubah
      if (editPassword && editPassword !== "••••••••") {
        const { error: authError } = await supabase.auth.updateUser({
          password: editPassword,
        });
        if (authError) throw authError;
      }

      // 3. Kemaskini UI serta-merta selepas berjaya simpan
      setProfile({
        name: editName,
        username: editUsername,
        email: user.email || "",
        university: editUniversity,
        avatar_url: editAvatarUrl,
        role: roleToSave,
      });

      setIsEditModalOpen(false);
      alert(t.alertSuccess);
    } catch (err: any) {
      alert(t.alertUpdateFail + err.message);
    } finally {
      setIsUpdating(false);
    }
  };

  return (
    <main className="p-6 lg:p-8 max-w-7xl mx-auto space-y-6">
      {/* ================= SEKSYEN MAKLUMAT PENGGUNA ================= */}
      <div className="p-6 sm:p-8 rounded-3xl bg-[#0c1427]/80 border border-slate-800 backdrop-blur-md">
        <div className="flex flex-col sm:flex-row items-center sm:items-start justify-between gap-6">
          <div className="flex flex-col sm:flex-row items-center gap-5 text-center sm:text-left">
            <div className="w-24 h-24 sm:w-28 sm:h-28 rounded-full bg-slate-800 border-2 border-cyan-500/40 flex items-center justify-center shrink-0 shadow-lg shadow-cyan-500/10 overflow-hidden">
              {profile?.avatar_url ? (
                <img
                  src={profile.avatar_url}
                  alt="Avatar"
                  className="w-full h-full object-cover"
                />
              ) : (
                <svg
                  className="w-12 h-12 text-cyan-400"
                  fill="none"
                  stroke="currentColor"
                  viewBox="0 0 24 24"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth="1.5"
                    d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z"
                  />
                </svg>
              )}
            </div>

            <div>
              <div className="flex items-center gap-3 justify-center sm:justify-start flex-wrap">
                <h1 className="text-2xl sm:text-3xl font-extrabold text-white tracking-tight uppercase">
                  {loading ? t.loadingText : profile?.name}
                </h1>
                {profile?.role && (
                  <span className="px-2.5 py-0.5 rounded-md text-[10px] font-bold bg-cyan-950 text-cyan-400 border border-cyan-800/50 uppercase tracking-wider">
                    {formatRoleBadge(profile.role)}
                  </span>
                )}
              </div>

              {profile?.username && (
                <p className="text-xs text-cyan-400 mt-0.5">
                  @{profile.username}
                </p>
              )}

              <div className="mt-2 space-y-1 text-xs sm:text-sm text-gray-400">
                <div className="flex items-center justify-center sm:justify-start gap-2">
                  <svg
                    className="w-4 h-4 text-cyan-400 shrink-0"
                    fill="none"
                    stroke="currentColor"
                    viewBox="0 0 24 24"
                  >
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      strokeWidth="2"
                      d="M3 8l7.89 5.26a2 2 0 002.22 0L21 8M5 19h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z"
                    />
                  </svg>
                  <span>{profile?.email}</span>
                </div>

                <div className="flex items-center justify-center sm:justify-start gap-2">
                  <svg
                    className="w-4 h-4 text-cyan-400 shrink-0"
                    fill="none"
                    stroke="currentColor"
                    viewBox="0 0 24 24"
                  >
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      strokeWidth="2"
                      d="M19 21V5a2 2 0 00-2-2H7a2 2 0 00-2 2v16m14 0h2m-2 0h-5m-9 0H3m2 0h5M9 7h1m-1 4h1m4-4h1m-1 4h1m-5 10v-5a1 1 0 011-1h2a1 1 0 011 1v5m-4 0h4"
                    />
                  </svg>
                  <span>{profile?.university}</span>
                </div>
              </div>
            </div>
          </div>

          <button
            onClick={() => setIsEditModalOpen(true)}
            className="px-5 py-2.5 rounded-xl border border-slate-700 bg-slate-800/80 hover:bg-slate-800 hover:border-cyan-500/50 text-gray-200 hover:text-white text-xs font-bold transition-all shrink-0 cursor-pointer"
          >
            {t.editProfile}
          </button>
        </div>
      </div>

      {/* ================= KAD STATISTIK ================= */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-5">
        <div className="p-6 rounded-2xl bg-[#0c1427]/80 border border-slate-800">
          <span className="text-xs font-semibold text-gray-400 uppercase tracking-wider">
            {t.uploadedNotesCard}
          </span>
          <div className="text-3xl font-extrabold text-cyan-400 mt-2">
            {stats.totalUploaded}
          </div>
        </div>

        <div className="p-6 rounded-2xl bg-[#0c1427]/80 border border-slate-800">
          <span className="text-xs font-semibold text-gray-400 uppercase tracking-wider">
            {t.totalDownloadsCard}
          </span>
          <div className="text-3xl font-extrabold text-emerald-400 mt-2">
            {stats.totalDownloads}
          </div>
        </div>

        <div className="p-6 rounded-2xl bg-[#0c1427]/80 border border-slate-800">
          <span className="text-xs font-semibold text-gray-400 uppercase tracking-wider">
            {t.totalLikesCard}
          </span>
          <div className="text-3xl font-extrabold text-blue-400 mt-2">
            {stats.totalLikes}
          </div>
        </div>
      </div>

      {/* ================= JADUAL NOTA SAYA ================= */}
      <div className="p-6 sm:p-8 rounded-3xl bg-[#0c1427]/80 border border-slate-800">
        <div className="border-b border-slate-800 pb-4 mb-6 text-sm font-bold">
          <span className="text-cyan-400 relative pb-4 inline-block">
            {t.myNotesTab}
            <span className="absolute bottom-0 left-0 w-full h-0.5 bg-cyan-400 rounded-full"></span>
          </span>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead>
              <tr className="border-b border-slate-800 text-gray-400 uppercase tracking-wider">
                <th className="py-3 px-4">{t.colTitle}</th>
                <th className="py-3 px-4">{t.colSubject}</th>
                <th className="py-3 px-4">{t.colField}</th>
                <th className="py-3 px-4">{t.colUploaded}</th>
                <th className="py-3 px-4 text-right">{t.colDownloads}</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-800/60 text-gray-200">
              {notes.length > 0 ? (
                notes.map((note) => {
                  const subjectDisplay =
                    note.subject || note.subject_code || note.course || "-";
                  const fieldDisplay =
                    note.field || note.bidang || note.category || "-";

                  return (
                    <tr
                      key={note.id}
                      className="hover:bg-slate-900/50 transition-colors"
                    >
                      <td className="py-4 px-4 font-semibold text-white">
                        {note.title}
                      </td>
                      <td className="py-4 px-4 text-gray-400">
                        {subjectDisplay}
                      </td>
                      <td className="py-4 px-4 font-semibold text-cyan-400">
                        {fieldDisplay}
                      </td>
                      <td className="py-4 px-4 text-gray-400">
                        {note.created_at
                          ? new Date(note.created_at).toLocaleDateString(
                              language === "ms" ? "ms-MY" : "en-US",
                            )
                          : note.uploaded || "-"}
                      </td>
                      <td className="py-4 px-4 font-bold text-cyan-400 text-right">
                        {note.downloads || 0}
                      </td>
                    </tr>
                  );
                })
              ) : (
                <tr>
                  <td colSpan={5} className="py-8 text-center text-gray-500">
                    {loading ? t.loadingNotes : t.noNotes}
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>

        <div className="flex justify-end mt-6 pt-4 border-t border-slate-800/80">
          <a
            href="/dashboard/my-notes"
            className="px-5 py-2.5 rounded-xl border border-slate-700 bg-slate-800/80 hover:bg-slate-800 hover:border-cyan-500/50 text-gray-200 hover:text-white text-xs font-bold transition-all"
          >
            {t.viewAllNotes}
          </a>
        </div>
      </div>

      {/* ================= MODAL EDIT PROFIL ================= */}
      {isEditModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 backdrop-blur-sm p-4 overflow-y-auto">
          <div className="bg-[#0c1427] border border-slate-800 rounded-3xl p-6 sm:p-8 w-full max-w-md shadow-2xl relative my-8">
            <h2 className="text-xl font-bold text-white mb-6">
              {t.modalTitle}
            </h2>

            <form onSubmit={handleUpdateProfile} className="space-y-4">
              {/* Gambar Profil */}
              <div>
                <label className="block text-xs font-medium text-gray-400 mb-2">
                  {t.avatarLabel}
                </label>
                <div className="flex items-center gap-4">
                  <div className="w-16 h-16 rounded-full bg-slate-900 border border-slate-800 flex items-center justify-center overflow-hidden shrink-0">
                    {editAvatarUrl ? (
                      <img
                        src={editAvatarUrl}
                        alt="Preview"
                        className="w-full h-full object-cover"
                      />
                    ) : (
                      <span className="text-xs text-gray-500">
                        {t.noAvatar}
                      </span>
                    )}
                  </div>
                  <input
                    type="file"
                    accept="image/*"
                    onChange={handleAvatarUpload}
                    disabled={uploadingAvatar}
                    className="text-xs text-gray-400 file:mr-3 file:py-2 file:px-3 file:rounded-xl file:border-0 file:text-xs file:font-semibold file:bg-slate-800 file:text-cyan-400 hover:file:bg-slate-700 cursor-pointer"
                  />
                </div>
              </div>

              {/* Nama Penuh */}
              <div>
                <label className="block text-xs font-medium text-gray-400 mb-1">
                  {t.fullNameLabel}
                </label>
                <input
                  type="text"
                  value={editName}
                  onChange={(e) => setEditName(e.target.value)}
                  placeholder={t.fullNamePlaceholder}
                  className="w-full bg-slate-900 border border-slate-800 rounded-xl px-4 py-2.5 text-sm text-white focus:outline-none focus:border-cyan-500"
                  required
                />
              </div>

              {/* Username */}
              <div>
                <label className="block text-xs font-medium text-gray-400 mb-1">
                  {t.usernameLabel}
                </label>
                <input
                  type="text"
                  value={editUsername}
                  onChange={(e) => setEditUsername(e.target.value)}
                  placeholder={t.usernamePlaceholder}
                  className="w-full bg-slate-900 border border-slate-800 rounded-xl px-4 py-2.5 text-sm text-white focus:outline-none focus:border-cyan-500"
                  required
                />
              </div>

              {/* Universiti / Institusi */}
              <div>
                <label className="block text-xs font-medium text-gray-400 mb-1">
                  {t.uniLabel}
                </label>
                <input
                  type="text"
                  value={editUniversity}
                  onChange={(e) => setEditUniversity(e.target.value)}
                  placeholder={t.uniPlaceholder}
                  className="w-full bg-slate-900 border border-slate-800 rounded-xl px-4 py-2.5 text-sm text-white focus:outline-none focus:border-cyan-500"
                  required
                />
              </div>

              {/* Katalaluan / Password */}
              <div>
                <label className="block text-xs font-medium text-gray-400 mb-1">
                  {t.passwordLabel}
                </label>
                <input
                  type="password"
                  value={editPassword}
                  onChange={(e) => setEditPassword(e.target.value)}
                  className="w-full bg-slate-900 border border-slate-800 rounded-xl px-4 py-2.5 text-sm text-white focus:outline-none focus:border-cyan-500"
                />
              </div>

              <div className="flex items-center justify-end gap-3 pt-4 border-t border-slate-800 mt-6">
                <button
                  type="button"
                  onClick={() => setIsEditModalOpen(false)}
                  className="px-4 py-2 rounded-xl text-xs font-bold text-gray-400 hover:text-white transition cursor-pointer"
                >
                  {t.cancelBtn}
                </button>

                <button
                  type="submit"
                  disabled={isUpdating || uploadingAvatar}
                  className="px-5 py-2.5 rounded-xl bg-cyan-600 hover:bg-cyan-500 text-white text-xs font-bold transition shadow-lg shadow-cyan-600/20 disabled:opacity-50 cursor-pointer"
                >
                  {isUpdating ? t.savingBtn : t.saveBtn}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </main>
  );
}
