"use client";

import { useState, useEffect, Suspense } from "react";
import { useSearchParams, useRouter } from "next/navigation";
import { supabase } from "@/lib/supabase";
import { useSettings } from "@/app/SettingsContext";

interface University {
  id: string;
  name: string;
}

interface Faculty {
  id: string;
  name: string;
}

interface Note {
  id: string;
  title: string;
  field: string;
  subject: string;
  file_url: string;
  thumbnail_url?: string | null;
  created_at: string;
  university_id: string;
  faculty_id: string;
  user_id: string;
  views?: number;
  likes?: number;
  privacy?: "public" | "university" | string | null;
  universities?: { name: string } | null;
  faculties?: { name: string } | null;
  profiles?: { full_name?: string; username?: string } | null;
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

  // 1. Jika fail gambar
  if (["png", "jpg", "jpeg", "webp", "gif", "svg"].includes(ext)) {
    return (
      <img
        src={url}
        alt={title}
        className="w-full h-full object-cover object-top rounded-xl group-hover:scale-105 transition-transform duration-300"
      />
    );
  }

  // 2. Jika fail PDF (Papar muka surat 1 sahaja & sorokkan scrollbar)
  if (ext === "pdf") {
    return (
      <div className="w-full h-full relative overflow-hidden bg-white flex items-center justify-center pointer-events-none select-none">
        <iframe
          src={`${url}#page=1&toolbar=0&navpanes=0&scrollbar=0&view=Fit`}
          className="w-[106%] h-[115%] -mr-4 -mb-4 border-0 pointer-events-none overflow-hidden"
          scrolling="no"
          title={title}
          loading="lazy"
        />
      </div>
    );
  }

  // 3. Jika fail PPTX, DOCX, XLSX atau lain-lain
  const badgeColor = ["pptx", "ppt"].includes(ext)
    ? "text-orange-400 border-orange-500/30 bg-orange-500/10"
    : ["docx", "doc"].includes(ext)
      ? "text-blue-400 border-blue-500/30 bg-blue-500/10"
      : "text-cyan-400 border-cyan-500/30 bg-cyan-500/10";

  return (
    <div className="w-full h-full bg-[#080d1a] border border-slate-700/60 rounded-lg p-4 flex flex-col justify-between shadow-inner group-hover:bg-[#0b1224] transition-colors">
      <div className="flex items-center justify-between">
        <div className="space-y-1.5 w-2/3">
          <div className="w-full h-2 bg-slate-700/80 rounded-full"></div>
          <div className="w-2/3 h-1.5 bg-slate-800 rounded-full"></div>
        </div>
        <span
          className={`text-[9px] font-black px-2 py-0.5 rounded border uppercase ${badgeColor}`}
        >
          {ext || "DOC"}
        </span>
      </div>

      <div className="text-center py-2 px-1">
        <span className="text-xs font-extrabold tracking-wide text-slate-200 uppercase line-clamp-3">
          {title}
        </span>
      </div>

      <div className="space-y-1.5">
        <div className="w-full h-1.5 bg-slate-800/90 rounded-full"></div>
        <div className="w-4/5 h-1.5 bg-slate-800/60 rounded-full"></div>
      </div>
    </div>
  );
}

function SearchContent() {
  const { language } = useSettings();
  const searchParams = useSearchParams();
  const router = useRouter();
  const initialField = searchParams.get("field") || "";

  const [notes, setNotes] = useState<Note[]>([]);
  const [loading, setLoading] = useState(true);
  const [currentUserId, setCurrentUserId] = useState<string | null>(null);
  const [currentUserUniId, setCurrentUserUniId] = useState<string | null>(null);
  const [bookmarkedIds, setBookmarkedIds] = useState<string[]>([]);
  const [likedIds, setLikedIds] = useState<string[]>([]);
  const [copiedNoteId, setCopiedNoteId] = useState<string | null>(null);

  const [searchTerm, setSearchTerm] = useState("");
  const [selectedUniversity, setSelectedUniversity] = useState("");
  const [selectedFaculty, setSelectedFaculty] = useState("");
  const [selectedField, setSelectedField] = useState(initialField);
  const [sortBy, setSortBy] = useState("latest");

  const [currentPage, setCurrentPage] = useState(1);
  const NOTES_PER_PAGE = 8;

  const [universities, setUniversities] = useState<University[]>([]);
  const [faculties, setFaculties] = useState<Faculty[]>([]);

  // Kamus Bahasa
  const t = {
    ms: {
      title: "Cari Nota",
      subtitle:
        "Cari dan muat turun bahan pembelajaran mengikut tajuk, universiti, fakulti atau bidang.",
      searchPlaceholder: "Cari tajuk nota atau subjek...",
      labelUni: "Universiti",
      allUni: "Semua Universiti",
      labelFaculty: "Fakulti",
      allFaculty: "Semua Fakulti",
      selectUniFirst: "Pilih Universiti dahulu",
      labelField: "Bidang",
      allFields: "Semua Bidang",
      labelSort: "Susun Mengikut",
      sortLatest: "Terbaharu",
      sortOldest: "Terlama",
      sortTitleAsc: "Tajuk (A-Z)",
      sortTitleDesc: "Tajuk (Z-A)",
      loadingText: "Memuatkan senarai nota...",
      noNotes: "Tiada nota dijumpai mengikut penapis yang dipilih.",
      by: "by",
      defaultUser: "StudyShare User",
      views: "views",
      likeTitle: "Suka Nota Ini",
      unlikeTitle: "Batal Suka",
      likeLoginAlert: "Sila log masuk untuk menyukai nota.",
      shareTitle: "Kongsi Nota",
      copiedText: "Pautan Di-copy!",
      bookmarkLoginAlert: "Sila log masuk untuk menyimpan penanda buku.",
      removeBookmarkTitle: "Padam Penanda Buku",
      addBookmarkTitle: "Simpan ke Penanda Buku",
    },
    en: {
      title: "Search Notes",
      subtitle:
        "Find and download learning materials by title, university, faculty, or field.",
      searchPlaceholder: "Search note title or subject...",
      labelUni: "University",
      allUni: "All Universities",
      labelFaculty: "Faculty",
      allFaculty: "All Faculties",
      selectUniFirst: "Select University first",
      labelField: "Field",
      allFields: "All Fields",
      labelSort: "Sort By",
      sortLatest: "Latest",
      sortOldest: "Oldest",
      sortTitleAsc: "Title (A-Z)",
      sortTitleDesc: "Title (Z-A)",
      loadingText: "Loading notes list...",
      noNotes: "No notes found matching selected filters.",
      by: "by",
      defaultUser: "StudyShare User",
      views: "views",
      likeTitle: "Like this note",
      unlikeTitle: "Unlike",
      likeLoginAlert: "Please log in to like notes.",
      shareTitle: "Share Note",
      copiedText: "Link Copied!",
      bookmarkLoginAlert: "Please log in to save bookmarks.",
      removeBookmarkTitle: "Remove Bookmark",
      addBookmarkTitle: "Save to Bookmarks",
    },
  }[language];

  const fieldsList = [
    {
      key: "Sains Komputer",
      label:
        language === "en" ? "Computer Science & IT" : "Sains Komputer & TM",
    },
    {
      key: "Kejuruteraan",
      label:
        language === "en"
          ? "Engineering & Architecture"
          : "Kejuruteraan & Alam Bina",
    },
    {
      key: "Matematik",
      label:
        language === "en"
          ? "Mathematics & Science"
          : "Matematik & Sains Gunaan",
    },
    {
      key: "Perniagaan",
      label:
        language === "en" ? "Business & Management" : "Perniagaan & Pengurusan",
    },
    {
      key: "Sains Kesihatan",
      label:
        language === "en"
          ? "Health Sciences & Medicine"
          : "Sains Kesihatan & Perubatan",
    },
    {
      key: "Sains Sosial",
      label:
        language === "en"
          ? "Social Sciences & Psychology"
          : "Sains Sosial & Psikologi",
    },
    {
      key: "Pendidikan",
      label:
        language === "en" ? "Education & Languages" : "Pendidikan & Bahasa",
    },
    {
      key: "Undang-Undang",
      label: language === "en" ? "Law & Syariah" : "Undang-Undang & Syariah",
    },
    {
      key: "Seni Kreatif",
      label:
        language === "en" ? "Creative Arts & Media" : "Seni Kreatif & Media",
    },
    {
      key: "Pertanian",
      label:
        language === "en" ? "Agriculture & Biotech" : "Pertanian & Bio-Tek",
    },
    {
      key: "Hospitaliti",
      label:
        language === "en" ? "Hospitality & Culinary" : "Hospitaliti & Kuliner",
    },
    {
      key: "Pengajian Islam",
      label: language === "en" ? "Islamic Studies" : "Pengajian Islam",
    },
  ];

  useEffect(() => {
    if (initialField) {
      setSelectedField(initialField);
    }
  }, [initialField]);

  useEffect(() => {
    fetchCurrentUser();
    fetchUniversities();
    fetchAllNotes();
    fetchUserBookmarks();
    fetchUserLikes();
  }, []);

  useEffect(() => {
    async function fetchFaculties() {
      if (!selectedUniversity) {
        setFaculties([]);
        setSelectedFaculty("");
        return;
      }
      const { data } = await supabase
        .from("faculties")
        .select("*")
        .eq("university_id", selectedUniversity)
        .order("name", { ascending: true });

      if (data) setFaculties(data);
    }
    fetchFaculties();
  }, [selectedUniversity]);

  useEffect(() => {
    setCurrentPage(1);
  }, [searchTerm, selectedUniversity, selectedFaculty, selectedField, sortBy]);

  async function fetchCurrentUser() {
    try {
      const {
        data: { user },
      } = await supabase.auth.getUser();

      if (user) {
        setCurrentUserId(user.id);
        const { data: prof } = await supabase
          .from("profiles")
          .select("university_id")
          .eq("id", user.id)
          .single();

        if (prof?.university_id) {
          setCurrentUserUniId(prof.university_id);
        }
      }
    } catch {
      // Abaikan jika pengguna belum log masuk
    }
  }

  async function fetchUniversities() {
    const { data } = await supabase
      .from("universities")
      .select("*")
      .order("name", { ascending: true });
    if (data) setUniversities(data);
  }

  async function fetchAllNotes() {
    setLoading(true);
    try {
      const { data: notesData, error: notesError } = await supabase
        .from("notes")
        .select("*, profiles(*)")
        .order("created_at", { ascending: false });

      if (notesError) {
        const { data: fallbackNotes } = await supabase
          .from("notes")
          .select("*")
          .order("created_at", { ascending: false });

        if (fallbackNotes && fallbackNotes.length > 0) {
          const uIds = Array.from(
            new Set(fallbackNotes.map((n) => n.user_id).filter(Boolean)),
          );
          const { data: profs } = await supabase
            .from("profiles")
            .select("*")
            .in("id", uIds);

          const profMap: Record<string, any> = {};
          if (profs)
            profs.forEach((p) => {
              profMap[p.id] = p;
            });

          const formattedFallback = fallbackNotes.map((n) => ({
            ...n,
            profiles: profMap[n.user_id] || null,
          }));
          setNotes(formattedFallback);
          return;
        }
      }

      if (notesData) {
        setNotes(notesData as Note[]);
      }
    } catch (err) {
      console.error("Ralat Sistem:", err);
    } finally {
      setLoading(false);
    }
  }

  async function fetchUserBookmarks() {
    const { data: userData } = await supabase.auth.getUser();
    if (!userData?.user) return;

    const { data, error } = await supabase
      .from("bookmarks")
      .select("note_id")
      .eq("user_id", userData.user.id);

    if (!error && data) {
      setBookmarkedIds(data.map((item) => item.note_id));
    }
  }

  async function fetchUserLikes() {
    try {
      const { data: userData } = await supabase.auth.getUser();
      if (!userData?.user) return;

      const { data, error } = await supabase
        .from("note_likes")
        .select("note_id")
        .eq("user_id", userData.user.id);

      if (!error && data) {
        setLikedIds(data.map((item) => item.note_id));
      }
    } catch {
      // Abaikan jika jadual note_likes belum dicipta
    }
  }

  // Tambah +1 views di Database dan teruskan navigasi
  const handleCardClick = async (noteId: string, currentViews?: number) => {
    const newViews = (currentViews || 0) + 1;

    try {
      const { error } = await supabase.rpc("increment_note_views", {
        note_id: noteId,
      });

      if (error) {
        await supabase
          .from("notes")
          .update({ views: newViews })
          .eq("id", noteId);
      }
    } catch (e) {
      await supabase.from("notes").update({ views: newViews }).eq("id", noteId);
    }

    router.push(`/dashboard/notes/${noteId}`);
  };

  // Function Like / Unlike Nota
  const toggleLike = async (
    noteId: string,
    currentLikes: number,
    e: React.MouseEvent,
  ) => {
    e.stopPropagation();

    const { data: userData } = await supabase.auth.getUser();
    if (!userData?.user) {
      alert(t.likeLoginAlert);
      return;
    }

    const userId = userData.user.id;
    const isLiked = likedIds.includes(noteId);
    const updatedCount = isLiked
      ? Math.max(0, currentLikes - 1)
      : currentLikes + 1;

    // 1. Kemaskini UI serta-merta
    if (isLiked) {
      setLikedIds((prev) => prev.filter((id) => id !== noteId));
    } else {
      setLikedIds((prev) => [...prev, noteId]);
    }

    setNotes((prevNotes) =>
      prevNotes.map((n) =>
        n.id === noteId ? { ...n, likes: updatedCount } : n,
      ),
    );

    // 2. Simpan ke Supabase secara selamat
    try {
      if (isLiked) {
        await supabase
          .from("note_likes")
          .delete()
          .eq("user_id", userId)
          .eq("note_id", noteId);
      } else {
        await supabase
          .from("note_likes")
          .insert([{ user_id: userId, note_id: noteId }]);
      }

      await supabase
        .from("notes")
        .update({ likes: updatedCount })
        .eq("id", noteId);
    } catch (err) {
      console.error("Ralat simpan like:", err);
    }
  };

  // Function Share Quick Link
  const handleShareNote = (
    noteId: string,
    title: string,
    e: React.MouseEvent,
  ) => {
    e.stopPropagation();
    const shareUrl = `${window.location.origin}/dashboard/notes/${noteId}`;

    if (navigator.share) {
      navigator
        .share({
          title: title,
          url: shareUrl,
        })
        .catch(() => {});
    } else {
      navigator.clipboard.writeText(shareUrl);
      setCopiedNoteId(noteId);
      setTimeout(() => setCopiedNoteId(null), 2000);
    }
  };

  const getFileType = (url: string) => {
    if (!url) return "FILE";
    const ext = url.split(".").pop()?.split("?")[0].toUpperCase();
    return ext || "FILE";
  };

  const formatViews = (viewsCount?: number) => {
    const count = viewsCount || 0;
    if (count >= 1000) {
      return (count / 1000).toFixed(1).replace(/\.0$/, "") + "K";
    }
    return count.toString();
  };

  const toggleBookmark = async (noteId: string, e: React.MouseEvent) => {
    e.stopPropagation();

    const { data: userData } = await supabase.auth.getUser();
    if (!userData?.user) {
      alert(t.bookmarkLoginAlert);
      return;
    }

    const userId = userData.user.id;
    const isBookmarked = bookmarkedIds.includes(noteId);

    if (isBookmarked) {
      const { error } = await supabase
        .from("bookmarks")
        .delete()
        .eq("user_id", userId)
        .eq("note_id", noteId);

      if (!error) {
        setBookmarkedIds((prev) => prev.filter((id) => id !== noteId));
      }
    } else {
      const { error } = await supabase
        .from("bookmarks")
        .insert([{ user_id: userId, note_id: noteId }]);

      if (!error) {
        setBookmarkedIds((prev) => [...prev, noteId]);
      }
    }
  };

  const filteredNotes = notes
    .filter((note) => {
      const titleMatch = (note.title || "")
        .toLowerCase()
        .includes(searchTerm.toLowerCase());
      const subjectMatch = (note.subject || "")
        .toLowerCase()
        .includes(searchTerm.toLowerCase());
      const matchesSearch = titleMatch || subjectMatch;

      const matchesUniversity =
        !selectedUniversity || note.university_id === selectedUniversity;

      const matchesFaculty =
        !selectedFaculty || note.faculty_id === selectedFaculty;

      const matchesField =
        !selectedField ||
        (note.field || "").toLowerCase().includes(selectedField.toLowerCase());

      // Tapisan Privasi: public, nota sendiri, atau universiti yang sama
      const matchesPrivacy =
        !note.privacy ||
        note.privacy === "public" ||
        note.user_id === currentUserId ||
        Boolean(currentUserUniId && note.university_id === currentUserUniId);

      return (
        matchesSearch &&
        matchesUniversity &&
        matchesFaculty &&
        matchesField &&
        matchesPrivacy
      );
    })
    .sort((a, b) => {
      if (sortBy === "latest") {
        return (
          new Date(b.created_at).getTime() - new Date(a.created_at).getTime()
        );
      }
      if (sortBy === "oldest") {
        return (
          new Date(a.created_at).getTime() - new Date(b.created_at).getTime()
        );
      }
      if (sortBy === "title-asc") {
        return (a.title || "").localeCompare(b.title || "");
      }
      if (sortBy === "title-desc") {
        return (b.title || "").localeCompare(a.title || "");
      }
      return 0;
    });

  const totalPages = Math.ceil(filteredNotes.length / NOTES_PER_PAGE) || 1;
  const startIndex = (currentPage - 1) * NOTES_PER_PAGE;
  const displayedNotes = filteredNotes.slice(
    startIndex,
    startIndex + NOTES_PER_PAGE,
  );

  const handlePageChange = (page: number) => {
    if (page >= 1 && page <= totalPages) {
      setCurrentPage(page);
      window.scrollTo({ top: 0, behavior: "smooth" });
    }
  };

  return (
    <main className="p-6 lg:p-8">
      <div className="max-w-7xl mx-auto space-y-6">
        <div>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-white tracking-tight">
            {t.title}
          </h1>
          <p className="text-sm text-gray-400 mt-1">{t.subtitle}</p>
        </div>

        <div className="relative">
          <svg
            className="w-5 h-5 absolute left-4 top-1/2 -translate-y-1/2 text-gray-400"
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
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="w-full bg-[#0c1427]/80 border border-slate-800 rounded-2xl pl-12 pr-4 py-3 text-sm text-white placeholder-gray-500 focus:outline-none focus:border-cyan-400 transition-colors shadow-lg"
          />
        </div>

        {/* Dropdown Filters */}
        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-4">
          <div>
            <label className="block text-[11px] font-bold text-gray-400 mb-1.5 uppercase tracking-wider">
              {t.labelUni}
            </label>
            <select
              value={selectedUniversity}
              onChange={(e) => setSelectedUniversity(e.target.value)}
              className="w-full bg-[#0c1427]/80 border border-slate-800 rounded-xl px-4 py-2.5 text-sm text-white focus:outline-none focus:border-cyan-400 transition-colors cursor-pointer"
            >
              <option value="" className="bg-[#0c1427]">
                {t.allUni}
              </option>
              {universities.map((uni) => (
                <option key={uni.id} value={uni.id} className="bg-[#0c1427]">
                  {uni.name}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="block text-[11px] font-bold text-gray-400 mb-1.5 uppercase tracking-wider">
              {t.labelFaculty}
            </label>
            <select
              value={selectedFaculty}
              onChange={(e) => setSelectedFaculty(e.target.value)}
              disabled={!selectedUniversity}
              className="w-full bg-[#0c1427]/80 border border-slate-800 rounded-xl px-4 py-2.5 text-sm text-white focus:outline-none focus:border-cyan-400 transition-colors disabled:opacity-50 disabled:cursor-not-allowed cursor-pointer"
            >
              <option value="" className="bg-[#0c1427]">
                {selectedUniversity ? t.allFaculty : t.selectUniFirst}
              </option>
              {faculties.map((fac) => (
                <option key={fac.id} value={fac.id} className="bg-[#0c1427]">
                  {fac.name}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="block text-[11px] font-bold text-gray-400 mb-1.5 uppercase tracking-wider">
              {t.labelField}
            </label>
            <select
              value={selectedField}
              onChange={(e) => setSelectedField(e.target.value)}
              className="w-full bg-[#0c1427]/80 border border-slate-800 rounded-xl px-4 py-2.5 text-sm text-white focus:outline-none focus:border-cyan-400 transition-colors cursor-pointer"
            >
              <option value="" className="bg-[#0c1427]">
                {t.allFields}
              </option>
              {fieldsList.map((f) => (
                <option key={f.key} value={f.key} className="bg-[#0c1427]">
                  {f.label}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="block text-[11px] font-bold text-gray-400 mb-1.5 uppercase tracking-wider">
              {t.labelSort}
            </label>
            <select
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value)}
              className="w-full bg-[#0c1427]/80 border border-slate-800 rounded-xl px-4 py-2.5 text-sm text-white focus:outline-none focus:border-cyan-400 transition-colors cursor-pointer"
            >
              <option value="latest" className="bg-[#0c1427]">
                {t.sortLatest}
              </option>
              <option value="oldest" className="bg-[#0c1427]">
                {t.sortOldest}
              </option>
              <option value="title-asc" className="bg-[#0c1427]">
                {t.sortTitleAsc}
              </option>
              <option value="title-desc" className="bg-[#0c1427]">
                {t.sortTitleDesc}
              </option>
            </select>
          </div>
        </div>

        {loading ? (
          <div className="p-12 text-center text-gray-400 font-medium">
            {t.loadingText}
          </div>
        ) : displayedNotes.length === 0 ? (
          <div className="p-12 text-center text-gray-400 bg-[#0c1427]/40 border border-slate-800 rounded-3xl">
            {t.noNotes}
          </div>
        ) : (
          <>
            <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6 pt-2">
              {displayedNotes.map((note) => {
                const isBookmarked = bookmarkedIds.includes(note.id);
                const isLiked = likedIds.includes(note.id);
                const likesCount = note.likes || 0;

                const authorName =
                  note.profiles?.username ||
                  note.profiles?.full_name ||
                  t.defaultUser;

                const fileType = getFileType(note.file_url);

                return (
                  <div
                    key={note.id}
                    onClick={() => handleCardClick(note.id, note.views)}
                    className="bg-[#0c1427]/90 border border-slate-800 hover:border-cyan-500/50 rounded-2xl p-4 flex flex-col justify-between group transition-all duration-300 hover:-translate-y-1 shadow-xl relative overflow-hidden cursor-pointer"
                  >
                    <div>
                      {/* THUMBNAIL */}
                      <div className="w-full h-48 bg-[#050914] border border-slate-800/80 rounded-xl mb-3.5 relative overflow-hidden flex items-center justify-center p-0">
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

                        <span className="absolute top-2.5 left-2.5 bg-slate-950/80 backdrop-blur-md text-cyan-400 text-[10px] font-black px-2 py-0.5 rounded border border-cyan-500/30 uppercase z-10">
                          {fileType}
                        </span>
                      </div>

                      {/* TAJUK NOTA */}
                      <h3 className="font-bold text-white text-base tracking-tight line-clamp-2 group-hover:text-cyan-400 transition-colors mb-1">
                        {note.title}
                      </h3>

                      {/* AUTHOR */}
                      <p className="text-xs text-gray-400 font-medium line-clamp-1 mb-1">
                        {t.by}{" "}
                        <span className="text-gray-200 font-semibold">
                          {authorName}
                        </span>
                      </p>

                      {/* VIEWS SAHAJA */}
                      <p className="text-[11px] text-gray-500 font-medium mb-3">
                        {formatViews(note.views)} {t.views}
                      </p>
                    </div>

                    {/* ACTIONS BAR (Like, Share & Bookmark) */}
                    <div className="pt-3 border-t border-slate-800/80 flex items-center justify-end">
                      <div className="flex items-center gap-2">
                        {/* Like (Love) Button */}
                        <button
                          onClick={(e) => toggleLike(note.id, likesCount, e)}
                          className={`px-2.5 py-2 rounded-lg border text-xs font-bold transition-all flex items-center gap-1.5 cursor-pointer ${
                            isLiked
                              ? "bg-rose-500/20 border-rose-500/50 text-rose-400 shadow-sm shadow-rose-500/10"
                              : "bg-slate-800/80 border-slate-700/80 text-gray-300 hover:text-rose-400 hover:border-rose-500/40"
                          }`}
                          title={isLiked ? t.unlikeTitle : t.likeTitle}
                        >
                          <svg
                            className="w-3.5 h-3.5 transition-transform active:scale-125"
                            fill={isLiked ? "currentColor" : "none"}
                            stroke="currentColor"
                            viewBox="0 0 24 24"
                          >
                            <path
                              strokeLinecap="round"
                              strokeLinejoin="round"
                              strokeWidth="2"
                              d="M4.318 6.318a4.5 4.5 0 000 6.364L12 20.364l7.682-7.682a4.5 4.5 0 00-6.364-6.364L12 7.636l-1.318-1.318a4.5 4.5 0 00-6.364 0z"
                            />
                          </svg>
                          {likesCount > 0 && (
                            <span className="text-[11px]">
                              {formatViews(likesCount)}
                            </span>
                          )}
                        </button>

                        {/* Share Button */}
                        <button
                          onClick={(e) =>
                            handleShareNote(note.id, note.title, e)
                          }
                          className="p-2 text-slate-950 bg-cyan-400 hover:bg-cyan-300 rounded-lg text-xs font-bold transition-colors flex items-center gap-1 shadow-md shadow-cyan-500/20 cursor-pointer relative"
                          title={t.shareTitle}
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
                              d="M8.684 13.342C8.886 12.938 9 12.482 9 12c0-.482-.114-.938-.316-1.342m0 2.684a3 3 0 110-2.684m0 2.684l6.632 3.316m-6.632-6l6.632-3.316m0 0a3 3 0 105.367-2.684 3 3 0 00-5.367 2.684zm0 9.316a3 3 0 105.368 2.684 3 3 0 00-5.368-2.684z"
                            />
                          </svg>
                          {copiedNoteId === note.id && (
                            <span className="absolute -top-8 right-0 bg-slate-900 text-cyan-400 text-[10px] px-2 py-1 rounded shadow border border-slate-700 whitespace-nowrap">
                              {t.copiedText}
                            </span>
                          )}
                        </button>

                        {/* Bookmark Button */}
                        <button
                          onClick={(e) => toggleBookmark(note.id, e)}
                          className={`p-2 rounded-full border transition-colors flex items-center justify-center cursor-pointer ${
                            isBookmarked
                              ? "bg-cyan-500/20 border-cyan-400 text-cyan-400"
                              : "bg-slate-800/80 border-slate-700/80 text-gray-300 hover:text-white hover:bg-slate-700"
                          }`}
                          title={
                            isBookmarked
                              ? t.removeBookmarkTitle
                              : t.addBookmarkTitle
                          }
                        >
                          <svg
                            className="w-3.5 h-3.5"
                            fill={isBookmarked ? "currentColor" : "none"}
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
                  </div>
                );
              })}
            </div>

            {/* Pagination */}
            {totalPages > 1 && (
              <div className="flex items-center justify-center gap-2 pt-8 pb-4">
                <button
                  onClick={() => handlePageChange(currentPage - 1)}
                  disabled={currentPage === 1}
                  className="p-2.5 rounded-xl border border-slate-800 bg-[#0c1427]/80 text-gray-400 hover:text-white hover:bg-slate-800 disabled:opacity-30 disabled:cursor-not-allowed transition-all cursor-pointer"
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
                      d="M15 19l-7-7 7-7"
                    />
                  </svg>
                </button>

                {Array.from({ length: totalPages }, (_, index) => {
                  const pageNum = index + 1;
                  const isActive = currentPage === pageNum;

                  return (
                    <button
                      key={pageNum}
                      onClick={() => handlePageChange(pageNum)}
                      className={`w-9 h-9 rounded-xl font-bold text-xs transition-all cursor-pointer ${
                        isActive
                          ? "bg-[#1e1b4b] text-cyan-400 border border-cyan-500/50 shadow-lg shadow-cyan-500/10"
                          : "bg-[#0c1427]/60 text-gray-400 hover:text-white hover:bg-slate-800 border border-slate-800/80"
                      }`}
                    >
                      {pageNum}
                    </button>
                  );
                })}

                <button
                  onClick={() => handlePageChange(currentPage + 1)}
                  disabled={currentPage === totalPages}
                  className="p-2.5 rounded-xl border border-slate-800 bg-[#0c1427]/80 text-gray-400 hover:text-white hover:bg-slate-800 disabled:opacity-30 disabled:cursor-not-allowed transition-all cursor-pointer"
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
                      d="M9 5l7 7-7 7"
                    />
                  </svg>
                </button>
              </div>
            )}
          </>
        )}
      </div>
    </main>
  );
}

export default function SearchPage() {
  return (
    <Suspense
      fallback={
        <div className="p-12 text-center text-gray-400">Loading...</div>
      }
    >
      <SearchContent />
    </Suspense>
  );
}
