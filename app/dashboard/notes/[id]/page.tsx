"use client";

import { useState, useEffect, useRef } from "react";
import { useParams, useRouter } from "next/navigation";
import { supabase } from "@/lib/supabase";
import { useSettings } from "@/app/SettingsContext";

interface NoteDetail {
  id: string;
  title: string;
  description?: string;
  description_ms?: string | null;
  description_en?: string | null;
  field?: string;
  subject?: string;
  file_url: string;
  thumbnail_url?: string | null;
  created_at: string;
  university_id?: string;
  faculty_id?: string;
  user_id?: string;
  views?: number;
  likes_count?: number;
  profiles?: { full_name?: string; username?: string } | null;
}

interface CommentItem {
  id: string;
  user_id?: string | null;
  user_name: string;
  rating: number;
  comment: string;
  created_at: string;
}

export default function NoteDetailPage() {
  const params = useParams();
  const id = params?.id as string;
  const router = useRouter();
  const { language } = useSettings();

  const [note, setNote] = useState<NoteDetail | null>(null);
  const [relatedNotes, setRelatedNotes] = useState<NoteDetail[]>([]);
  const [loading, setLoading] = useState(true);
  const [currentUserId, setCurrentUserId] = useState<string | null>(null);

  // Status AI Description Auto-Generate & Translate
  const [aiDescMs, setAiDescMs] = useState<string>("");
  const [aiDescEn, setAiDescEn] = useState<string>("");
  const [generatingDesc, setGeneratingDesc] = useState(false);

  // Status Interaksi (Like, Bookmark, Download, Fullscreen, Description)
  const [isLiked, setIsLiked] = useState(false);
  const [likesCount, setLikesCount] = useState(0);
  const [isBookmarked, setIsBookmarked] = useState(false);
  const [relatedBookmarks, setRelatedBookmarks] = useState<
    Record<string, boolean>
  >({});
  const [isDownloading, setIsDownloading] = useState(false);
  const [showFullDesc, setShowFullDesc] = useState(false);

  // Popover Share
  const [showShareMenu, setShowShareMenu] = useState(false);
  const [copied, setCopied] = useState(false);
  const [platformCopied, setPlatformCopied] = useState<
    "tiktok" | "instagram" | null
  >(null);

  // Ref untuk Fullscreen Viewer
  const viewerContainerRef = useRef<HTMLDivElement>(null);

  // Komen & Rating
  const [rating, setRating] = useState(0);
  const [hoverRating, setHoverRating] = useState(0);
  const [commentText, setCommentText] = useState("");
  const [comments, setComments] = useState<CommentItem[]>([]);
  const [submittingComment, setSubmittingComment] = useState(false);
  const [commentSort, setCommentSort] = useState<"newest" | "highest">(
    "newest",
  );

  const MAX_COMMENT_LENGTH = 500;

  const t = {
    ms: {
      back: "Kembali ke Cari Nota",
      download: "Muat Turun",
      downloading: "Memuat turun...",
      like: "Suka",
      likes: "suka",
      share: "Kongsi",
      bookmark: "Simpan",
      copyLink: "Salin Pautan",
      linkCopied: "Disalin!",
      socialCopied: "Pautan disalin!",
      relatedNotes: "Anda mungkin juga suka",
      commentsHeader: "Penilaian & Komen",
      reviewsCount: "ulasan",
      yourRating: "Nilaian Anda:",
      ratingLabels: [
        "",
        "Kurang membantu",
        "Agak asas",
        "Boleh tahan",
        "Sangat bagus!",
        "Sangat membantu & lengkap!",
      ],
      quickTagsLabel: "Tag pantas:",
      quickTags: [
        "Nota ringkas & padat",
        "Senang faham",
        "Susunan kemas",
        "Sangat membantu untuk exam",
      ],
      writeComment: "Tulis komen anda mengenai nota ini...",
      submitComment: "Hantar Komen",
      submitting: "Menghantar...",
      submitHint: "Pilih bintang & tulis ulasan untuk menghantar",
      noComments: "Belum ada komen. Jadilah yang pertama memberi penilaian!",
      sortNewest: "Terkini",
      sortHighest: "Rating Tertinggi",
      deleteComment: "Padam",
      justNow: "Baru sebentar tadi",
      minsAgo: "minit lepas",
      hoursAgo: "jam lepas",
      daysAgo: "hari lepas",
      views: "views",
      uploadedBy: "Dimuat naik oleh",
      on: "pada",
      fullDesc: "Deskripsi penuh",
      lessDesc: "Tutup deskripsi",
      generatingSummary: "AI sedang menjana ringkasan nota...",
      print: "Cetak",
      fullscreen: "Skrin Penuh",
      loginRequired:
        "Sila log masuk terlebih dahulu untuk menggunakan fungsi ini.",
    },
    en: {
      back: "Back to Search Notes",
      download: "Download",
      downloading: "Downloading...",
      like: "Like",
      likes: "likes",
      share: "Share",
      bookmark: "Bookmark",
      copyLink: "Copy Link",
      linkCopied: "Copied!",
      socialCopied: "Link copied!",
      relatedNotes: "You might also like",
      commentsHeader: "Ratings & Comments",
      reviewsCount: "reviews",
      yourRating: "Your Rating:",
      ratingLabels: [
        "",
        "Not very helpful",
        "A bit basic",
        "Good enough",
        "Very good!",
        "Super helpful & complete!",
      ],
      quickTagsLabel: "Quick tags:",
      quickTags: [
        "Concise & clear",
        "Easy to understand",
        "Well organized",
        "Great for exam prep",
      ],
      writeComment: "Write your review about this note...",
      submitComment: "Submit Comment",
      submitting: "Submitting...",
      submitHint: "Select a star rating & write a review to submit",
      noComments: "No comments yet. Be the first to rate!",
      sortNewest: "Newest",
      sortHighest: "Highest Rated",
      deleteComment: "Delete",
      justNow: "Just now",
      minsAgo: "mins ago",
      hoursAgo: "hours ago",
      daysAgo: "days ago",
      views: "views",
      uploadedBy: "Uploaded by",
      on: "on",
      fullDesc: "Full description",
      lessDesc: "Show less",
      generatingSummary: "AI is generating note summary...",
      print: "Print",
      fullscreen: "Fullscreen",
      loginRequired: "Please log in first to use this feature.",
    },
  }[language];

  useEffect(() => {
    if (id) {
      fetchCurrentUser();
      fetchNoteDetail();
      fetchComments();
      checkLikeStatus();
      checkBookmarkStatus();
      incrementViewCount();
    }
  }, [id]);

  const fetchCurrentUser = async () => {
    const { data } = await supabase.auth.getUser();
    setCurrentUserId(data?.user?.id || null);
  };

  const incrementViewCount = async () => {
    try {
      await supabase.rpc("increment_note_views", { note_id: id });
    } catch (e) {
      // Abaikan jika fungsi RPC belum wujud
    }
  };

  const generateBilingualDescription = async (noteData: NoteDetail) => {
    if (noteData.description_ms && noteData.description_en) {
      setAiDescMs(noteData.description_ms);
      setAiDescEn(noteData.description_en);
      return;
    }

    setGeneratingDesc(true);
    try {
      const response = await fetch("/api/generate-note-summary", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          noteId: noteData.id,
          title: noteData.title,
          subject: noteData.subject,
          field: noteData.field,
          fileUrl: noteData.file_url,
          existingDescription: noteData.description,
        }),
      });

      if (response.ok) {
        const result = await response.json();
        if (result.description_ms && result.description_en) {
          setAiDescMs(result.description_ms);
          setAiDescEn(result.description_en);

          await supabase
            .from("notes")
            .update({
              description_ms: result.description_ms,
              description_en: result.description_en,
            })
            .eq("id", noteData.id);
        }
      }
    } catch (err) {
      console.error("Ralat menjana ringkasan AI:", err);
    } finally {
      setGeneratingDesc(false);
    }
  };

  const fetchNoteDetail = async () => {
    setLoading(true);
    try {
      let { data, error } = await supabase
        .from("notes")
        .select("*, profiles(*)")
        .eq("id", id)
        .maybeSingle();

      if (error || !data) {
        const { data: singleNote } = await supabase
          .from("notes")
          .select("*")
          .eq("id", id)
          .maybeSingle();

        if (singleNote) {
          let profileData = null;
          if (singleNote.user_id) {
            const { data: prof } = await supabase
              .from("profiles")
              .select("*")
              .eq("id", singleNote.user_id)
              .maybeSingle();
            profileData = prof;
          }
          data = { ...singleNote, profiles: profileData };
        }
      }

      if (data) {
        const typedNote = data as NoteDetail;
        setNote(typedNote);
        setLikesCount(typedNote.likes_count || 0);
        setAiDescMs(typedNote.description_ms || "");
        setAiDescEn(typedNote.description_en || "");
        fetchRelatedNotes(typedNote.field || "", typedNote.id);
        generateBilingualDescription(typedNote);
      }
    } catch (err) {
      console.error("Ralat memuatkan nota:", err);
    } finally {
      setLoading(false);
    }
  };

  const fetchRelatedNotes = async (field: string, currentId: string) => {
    try {
      let query = supabase
        .from("notes")
        .select("*")
        .neq("id", currentId)
        .limit(6);

      if (field) {
        query = query.eq("field", field);
      }

      const { data } = await query;
      if (data) {
        setRelatedNotes(data as NoteDetail[]);
        checkRelatedBookmarks(data.map((n) => n.id));
      }
    } catch (e) {
      setRelatedNotes([]);
    }
  };

  const checkLikeStatus = async () => {
    try {
      const { data: userData } = await supabase.auth.getUser();
      if (!userData?.user) return;

      const { data } = await supabase
        .from("note_likes")
        .select("*")
        .eq("user_id", userData.user.id)
        .eq("note_id", id)
        .maybeSingle();

      setIsLiked(!!data);
    } catch (e) {
      setIsLiked(false);
    }
  };

  const checkBookmarkStatus = async () => {
    try {
      const { data: userData } = await supabase.auth.getUser();
      if (!userData?.user) return;

      const { data } = await supabase
        .from("bookmarks")
        .select("*")
        .eq("user_id", userData.user.id)
        .eq("note_id", id)
        .maybeSingle();

      setIsBookmarked(!!data);
    } catch (e) {
      setIsBookmarked(false);
    }
  };

  const checkRelatedBookmarks = async (noteIds: string[]) => {
    try {
      const { data: userData } = await supabase.auth.getUser();
      if (!userData?.user || noteIds.length === 0) return;

      const { data } = await supabase
        .from("bookmarks")
        .select("note_id")
        .eq("user_id", userData.user.id)
        .in("note_id", noteIds);

      if (data) {
        const map: Record<string, boolean> = {};
        data.forEach((b) => {
          map[b.note_id] = true;
        });
        setRelatedBookmarks(map);
      }
    } catch (e) {
      // Abaikan
    }
  };

  const fetchComments = async () => {
    try {
      const { data } = await supabase
        .from("note_comments")
        .select("*")
        .eq("note_id", id)
        .order("created_at", { ascending: false });

      if (data) setComments(data as CommentItem[]);
    } catch (e) {
      setComments([]);
    }
  };

  // Fungsi Butang Download
  const handleDownload = async () => {
    if (!note?.file_url) return;
    setIsDownloading(true);
    try {
      const response = await fetch(note.file_url);
      const blob = await response.blob();
      const blobUrl = window.URL.createObjectURL(blob);
      const ext = note.file_url.split(".").pop()?.split("?")[0] || "pdf";
      const safeTitle = note.title.replace(/[^a-z0-9]/gi, "_").toLowerCase();

      const link = document.createElement("a");
      link.href = blobUrl;
      link.download = `${safeTitle}.${ext}`;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      window.URL.revokeObjectURL(blobUrl);
    } catch (error) {
      window.open(note.file_url, "_blank");
    } finally {
      setIsDownloading(false);
    }
  };

  // Fungsi Butang Like (Hati)
  const toggleLike = async () => {
    const { data: userData } = await supabase.auth.getUser();
    if (!userData?.user) {
      alert(t.loginRequired);
      return;
    }

    if (isLiked) {
      const nextCount = Math.max(0, likesCount - 1);
      setIsLiked(false);
      setLikesCount(nextCount);

      await supabase
        .from("note_likes")
        .delete()
        .eq("user_id", userData.user.id)
        .eq("note_id", id);

      await supabase
        .from("notes")
        .update({ likes_count: nextCount })
        .eq("id", id);
    } else {
      const nextCount = likesCount + 1;
      setIsLiked(true);
      setLikesCount(nextCount);

      await supabase
        .from("note_likes")
        .insert([{ user_id: userData.user.id, note_id: id }]);

      await supabase
        .from("notes")
        .update({ likes_count: nextCount })
        .eq("id", id);
    }
  };

  // Fungsi Butang Bookmark / Simpan Nota
  const toggleBookmark = async (targetNoteId = id, isRelated = false) => {
    const { data: userData } = await supabase.auth.getUser();
    if (!userData?.user) {
      alert(t.loginRequired);
      return;
    }

    const currentlySaved = isRelated
      ? !!relatedBookmarks[targetNoteId]
      : isBookmarked;

    if (currentlySaved) {
      await supabase
        .from("bookmarks")
        .delete()
        .eq("user_id", userData.user.id)
        .eq("note_id", targetNoteId);

      if (isRelated) {
        setRelatedBookmarks((prev) => ({ ...prev, [targetNoteId]: false }));
      } else {
        setIsBookmarked(false);
      }
    } else {
      await supabase
        .from("bookmarks")
        .insert([{ user_id: userData.user.id, note_id: targetNoteId }]);

      if (isRelated) {
        setRelatedBookmarks((prev) => ({ ...prev, [targetNoteId]: true }));
      } else {
        setIsBookmarked(true);
      }
    }
  };

  // Fungsi Copy Link Share
  const handleCopyLink = () => {
    navigator.clipboard.writeText(window.location.href);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  // Fungsi Share ke Instagram & TikTok
  const handleShareSocialWithCopy = (platform: "instagram" | "tiktok") => {
    navigator.clipboard.writeText(
      `${note?.title || "StudyShare"}\n${window.location.href}`,
    );
    setPlatformCopied(platform);
    const targetUrl =
      platform === "instagram"
        ? "https://www.instagram.com/"
        : "https://www.tiktok.com/upload";

    setTimeout(() => {
      setPlatformCopied(null);
      window.open(targetUrl, "_blank", "noopener,noreferrer");
    }, 600);
  };

  // Fungsi Fullscreen Viewer
  const handleFullscreen = () => {
    if (!viewerContainerRef.current) return;
    if (!document.fullscreenElement) {
      viewerContainerRef.current.requestFullscreen().catch(() => {});
    } else {
      document.exitFullscreen().catch(() => {});
    }
  };

  // Fungsi Tambah Quick Tag ke dalam Kotak Ulasan
  const handleAppendQuickTag = (tag: string) => {
    setCommentText((prev) => {
      if (prev.includes(tag)) return prev;
      const separator = prev.trim().length > 0 ? " • " : "";
      const combined = `${prev.trim()}${separator}${tag}`;
      return combined.slice(0, MAX_COMMENT_LENGTH);
    });
    if (rating === 0) setRating(5);
  };

  const handleAddComment = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!commentText.trim() || rating === 0) return;

    setSubmittingComment(true);
    const { data: userData } = await supabase.auth.getUser();
    const userName =
      userData?.user?.user_metadata?.full_name ||
      userData?.user?.email?.split("@")[0] ||
      "Pengguna";

    const newCommentObj = {
      note_id: id,
      user_id: userData?.user?.id || null,
      user_name: userName,
      rating: rating,
      comment: commentText.trim(),
    };

    try {
      const { data } = await supabase
        .from("note_comments")
        .insert([newCommentObj])
        .select()
        .single();

      if (data) {
        setComments([data, ...comments]);
      } else {
        setComments([
          {
            id: Date.now().toString(),
            user_id: userData?.user?.id || null,
            user_name: userName,
            rating,
            comment: commentText.trim(),
            created_at: new Date().toISOString(),
          },
          ...comments,
        ]);
      }
    } catch (err) {
      setComments([
        {
          id: Date.now().toString(),
          user_id: userData?.user?.id || null,
          user_name: userName,
          rating,
          comment: commentText.trim(),
          created_at: new Date().toISOString(),
        },
        ...comments,
      ]);
    }

    setCommentText("");
    setRating(0);
    setSubmittingComment(false);
  };

  const handleDeleteComment = async (commentId: string) => {
    setComments((prev) => prev.filter((c) => c.id !== commentId));
    try {
      await supabase.from("note_comments").delete().eq("id", commentId);
    } catch (e) {
      // Abaikan jika komen hanya disimpan lokal
    }
  };

  // Format Masa Relatif untuk Komen
  const formatRelativeTime = (dateString: string) => {
    const diffMs = Date.now() - new Date(dateString).getTime();
    const diffMins = Math.floor(diffMs / 60000);
    if (diffMins < 1) return t.justNow;
    if (diffMins < 60) return `${diffMins} ${t.minsAgo}`;
    const diffHours = Math.floor(diffMins / 60);
    if (diffHours < 24) return `${diffHours} ${t.hoursAgo}`;
    const diffDays = Math.floor(diffHours / 24);
    if (diffDays < 7) return `${diffDays} ${t.daysAgo}`;
    return new Date(dateString).toLocaleDateString(
      language === "ms" ? "ms-MY" : "en-US",
      { year: "numeric", month: "short", day: "numeric" },
    );
  };

  const renderDocumentViewer = (url: string, title: string) => {
    if (!url) return null;
    const ext = url.split(".").pop()?.split("?")[0].toLowerCase() || "";

    if (["png", "jpg", "jpeg", "webp", "gif"].includes(ext)) {
      return (
        <img
          src={url}
          alt={title}
          className="max-h-full max-w-full object-contain mx-auto p-4"
        />
      );
    }

    if (ext === "pdf") {
      return (
        <iframe
          src={`https://docs.google.com/gview?url=${encodeURIComponent(url)}&embedded=true`}
          className="w-full h-full border-0"
          title={title}
        />
      );
    }

    return (
      <iframe
        src={`https://view.officeapps.live.com/op/embed.aspx?src=${encodeURIComponent(url)}`}
        className="w-full h-full border-0"
        title={title}
      />
    );
  };

  const renderRelatedThumbnail = (rel: NoteDetail, ext: string) => {
    const cleanExt = ext.toLowerCase();

    if (rel.thumbnail_url) {
      return (
        <img
          src={rel.thumbnail_url}
          alt={rel.title}
          className="w-full h-full object-cover"
        />
      );
    }

    if (["png", "jpg", "jpeg", "webp", "gif"].includes(cleanExt)) {
      return (
        <img
          src={rel.file_url}
          alt={rel.title}
          className="w-full h-full object-cover"
        />
      );
    }

    const previewSrc =
      cleanExt === "pdf"
        ? `https://docs.google.com/gview?url=${encodeURIComponent(rel.file_url)}&embedded=true`
        : `https://view.officeapps.live.com/op/embed.aspx?src=${encodeURIComponent(rel.file_url)}`;

    return (
      <div className="w-full h-full bg-white relative overflow-hidden pointer-events-none select-none">
        <iframe
          src={previewSrc}
          title={rel.title}
          scrolling="no"
          tabIndex={-1}
          className="w-[420px] h-[540px] origin-top-left scale-[0.19] border-0 pointer-events-none"
        />
      </div>
    );
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-[#080d1a] text-white flex items-center justify-center">
        <p className="text-gray-400 font-medium">Memuatkan dokumen...</p>
      </div>
    );
  }

  if (!note) {
    return (
      <div className="min-h-screen bg-[#080d1a] text-white flex flex-col items-center justify-center p-6 space-y-4">
        <p className="text-gray-400 font-semibold text-lg">
          Nota tidak dijumpai.
        </p>
        <button
          onClick={() => router.push("/dashboard/search")}
          className="px-5 py-2.5 bg-cyan-400 hover:bg-cyan-300 text-slate-950 font-bold rounded-xl text-sm transition-colors cursor-pointer"
        >
          {t.back}
        </button>
      </div>
    );
  }

  const authorName =
    note.profiles?.username || note.profiles?.full_name || "StudyShare User";
  const formattedDate = new Date(note.created_at).toLocaleDateString(
    language === "ms" ? "ms-MY" : "en-US",
    { year: "numeric", month: "short", day: "2-digit" },
  );

  // Pengiraan Statistik Rating
  const averageRating =
    comments.length > 0
      ? (
          comments.reduce((acc, item) => acc + item.rating, 0) / comments.length
        ).toFixed(1)
      : "0.0";

  const ratingDistribution = [5, 4, 3, 2, 1].map((star) => {
    const count = comments.filter((c) => c.rating === star).length;
    const percentage =
      comments.length > 0 ? Math.round((count / comments.length) * 100) : 0;
    return { star, count, percentage };
  });

  const sortedComments = [...comments].sort((a, b) => {
    if (commentSort === "highest") return b.rating - a.rating;
    return new Date(b.created_at).getTime() - new Date(a.created_at).getTime();
  });

  const activeStarValue = hoverRating || rating;

  const fallbackDescMs = `Nota pembelajaran bagi topik "${note.title}" (${note.subject || note.field || "Umum"}). Dikongsi untuk rujukan pelajar di StudyShare.`;
  const fallbackDescEn = `Study notes covering "${note.title}" (${note.subject || note.field || "General"}). Shared for student reference on StudyShare.`;

  const descriptionText =
    language === "ms"
      ? aiDescMs || note.description || fallbackDescMs
      : aiDescEn || note.description || fallbackDescEn;

  return (
    <div className="min-h-screen bg-[#080d1a] text-white flex flex-col">
      {/* Top Breadcrumb Bar */}
      <div className="bg-[#0c1427] border-b border-slate-800/80 px-6 py-2.5 flex items-center justify-between">
        <button
          onClick={() => router.push("/dashboard/search")}
          className="flex items-center gap-2 text-xs font-medium text-gray-400 hover:text-white transition-colors cursor-pointer"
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
          {t.back}
        </button>

        {note.field && (
          <span className="text-[11px] font-semibold px-2.5 py-0.5 rounded-full bg-cyan-500/10 text-cyan-400 border border-cyan-500/20">
            {note.field}
          </span>
        )}
      </div>

      {/* Badan Utama: Layout 2 Kolum Ala-Scribd */}
      <div className="flex-1 flex flex-col lg:flex-row overflow-hidden">
        {/* Kolum Kiri/Tengah */}
        <div className="flex-1 overflow-y-auto p-4 sm:p-6 lg:px-8 space-y-5">
          {/* 1. Bahagian Maklumat Dokumen */}
          <div className="space-y-2">
            <div className="flex flex-wrap items-baseline gap-x-3 gap-y-1">
              <h1 className="text-xl sm:text-2xl font-extrabold text-white tracking-tight">
                {note.title}
              </h1>
              <div className="flex items-center gap-2 text-xs text-gray-400">
                <span className="inline-flex items-center gap-1 text-rose-400 font-semibold">
                  <svg
                    className="w-3.5 h-3.5"
                    fill="currentColor"
                    viewBox="0 0 24 24"
                  >
                    <path d="M12 21.35l-1.45-1.32C5.4 15.36 2 12.28 2 8.5 2 5.42 4.42 3 7.5 3c1.74 0 3.41.81 4.5 2.09C13.09 3.81 14.76 3 16.5 3 19.58 3 22 5.42 22 8.5c0 3.78-3.4 6.86-8.55 11.54L12 21.35z" />
                  </svg>
                  {likesCount} {t.likes}
                </span>
                <span>•</span>
                <span>
                  {note.views || 0} {t.views}
                </span>
              </div>
            </div>

            {/* Deskripsi AI Dwibahasa */}
            <div className="text-xs sm:text-sm text-gray-300 leading-relaxed max-w-4xl">
              {generatingDesc ? (
                <span className="text-cyan-400/80 italic animate-pulse">
                  {t.generatingSummary}
                </span>
              ) : (
                <>
                  <span className={showFullDesc ? "" : "line-clamp-1 inline"}>
                    {descriptionText}
                  </span>{" "}
                  <button
                    onClick={() => setShowFullDesc(!showFullDesc)}
                    className="text-cyan-400 hover:text-cyan-300 font-semibold underline underline-offset-2 text-xs ml-1 cursor-pointer"
                  >
                    {showFullDesc ? t.lessDesc : t.fullDesc}
                  </button>
                </>
              )}
            </div>

            {/* Maklumat Uploader */}
            <p className="text-xs text-gray-400">
              {t.uploadedBy}{" "}
              <span className="text-gray-200 font-semibold underline decoration-slate-600 underline-offset-2">
                {authorName}
              </span>{" "}
              {t.on} {formattedDate}
            </p>
          </div>

          {/* 2. Bar Tindakan Utama */}
          <div className="flex flex-wrap items-center justify-between gap-3 pt-2 pb-3 border-b border-slate-800/90">
            {/* Kumpulan Kiri: Download, Like (Hati), Share, Bookmark */}
            <div className="flex items-center gap-2.5">
              {/* Butang Download */}
              <button
                onClick={handleDownload}
                disabled={isDownloading}
                className="flex items-center gap-2 bg-[#10b981] hover:bg-[#059669] disabled:opacity-60 text-slate-950 font-bold px-5 py-2.5 rounded-full text-xs sm:text-sm transition-all shadow-md cursor-pointer"
              >
                <svg
                  className="w-4 h-4 stroke-[2.5]"
                  fill="none"
                  stroke="currentColor"
                  viewBox="0 0 24 24"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-4l-4 4m0 0l-4-4m4 4V4"
                  />
                </svg>
                <span>{isDownloading ? t.downloading : t.download}</span>
              </button>

              {/* Butang Like (Hati) */}
              <button
                onClick={toggleLike}
                title={t.like}
                className={`w-10 h-10 rounded-xl flex items-center justify-center border transition-all cursor-pointer ${
                  isLiked
                    ? "bg-rose-500/20 border-rose-500 text-rose-400"
                    : "bg-[#1e293b]/90 hover:bg-slate-700 border-slate-700/80 text-gray-300 hover:text-white"
                }`}
              >
                <svg
                  className="w-4 h-4"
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
              </button>

              {/* Butang Share & Popover Menu */}
              <div className="relative">
                <button
                  onClick={() => setShowShareMenu(!showShareMenu)}
                  title={t.share}
                  className="w-10 h-10 rounded-xl flex items-center justify-center bg-[#00e5ff] hover:bg-[#33ebff] text-slate-950 shadow-[0_0_12px_rgba(0,229,255,0.35)] transition-all cursor-pointer"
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
                      d="M8.684 13.342C8.886 12.938 9 12.482 9 12c0-.482-.114-.938-.316-1.342m0 2.684a3 3 0 110-2.684m0 2.684l6.632 3.316m-6.632-6l6.632-3.316m0 0a3 3 0 105.367-2.684 3 3 0 00-5.367 2.684zm0 9.316a3 3 0 105.368 2.684 3 3 0 00-5.368-2.684z"
                    />
                  </svg>
                </button>

                {showShareMenu && (
                  <div className="absolute left-0 mt-2 w-56 bg-[#0f172a] text-white rounded-2xl shadow-2xl p-2 z-50 border border-slate-700">
                    <a
                      href={`https://wa.me/?text=${encodeURIComponent(note.title + " - " + window.location.href)}`}
                      target="_blank"
                      rel="noreferrer"
                      className="flex items-center gap-3 p-2.5 hover:bg-slate-800 rounded-xl font-medium text-xs text-gray-200 transition-colors"
                    >
                      WhatsApp
                    </a>

                    <button
                      onClick={() => handleShareSocialWithCopy("instagram")}
                      className="w-full flex items-center justify-between p-2.5 hover:bg-slate-800 rounded-xl font-medium text-xs text-gray-200 text-left transition-colors cursor-pointer"
                    >
                      <span>Instagram</span>
                      {platformCopied === "instagram" && (
                        <span className="text-emerald-400 font-bold text-[10px]">
                          {t.socialCopied}
                        </span>
                      )}
                    </button>

                    <a
                      href={`https://www.threads.net/intent/post?text=${encodeURIComponent(note.title + "\n" + window.location.href)}`}
                      target="_blank"
                      rel="noreferrer"
                      className="flex items-center gap-3 p-2.5 hover:bg-slate-800 rounded-xl font-medium text-xs text-gray-200 transition-colors"
                    >
                      Threads
                    </a>

                    <button
                      onClick={() => handleShareSocialWithCopy("tiktok")}
                      className="w-full flex items-center justify-between p-2.5 hover:bg-slate-800 rounded-xl font-medium text-xs text-gray-200 text-left transition-colors cursor-pointer"
                    >
                      <span>TikTok</span>
                      {platformCopied === "tiktok" && (
                        <span className="text-emerald-400 font-bold text-[10px]">
                          {t.socialCopied}
                        </span>
                      )}
                    </button>

                    <a
                      href={`https://www.facebook.com/sharer/sharer.php?u=${encodeURIComponent(window.location.href)}`}
                      target="_blank"
                      rel="noreferrer"
                      className="flex items-center gap-3 p-2.5 hover:bg-slate-800 rounded-xl font-medium text-xs text-gray-200 transition-colors"
                    >
                      Facebook
                    </a>

                    <a
                      href={`https://www.linkedin.com/sharing/share-offsite/?url=${encodeURIComponent(window.location.href)}`}
                      target="_blank"
                      rel="noreferrer"
                      className="flex items-center gap-3 p-2.5 hover:bg-slate-800 rounded-xl font-medium text-xs text-gray-200 transition-colors"
                    >
                      LinkedIn
                    </a>

                    <div className="my-1 border-t border-slate-800" />

                    <button
                      onClick={handleCopyLink}
                      className="w-full flex items-center justify-between p-2.5 hover:bg-slate-800 rounded-xl font-medium text-xs text-gray-200 text-left transition-colors cursor-pointer"
                    >
                      <span>{t.copyLink}</span>
                      {copied && (
                        <span className="text-emerald-400 font-bold">
                          {t.linkCopied}
                        </span>
                      )}
                    </button>
                  </div>
                )}
              </div>

              {/* Butang Bookmark */}
              <button
                onClick={() => toggleBookmark(id, false)}
                title={t.bookmark}
                className={`w-10 h-10 rounded-full flex items-center justify-center border transition-all cursor-pointer ${
                  isBookmarked
                    ? "bg-cyan-500/20 border-cyan-400 text-cyan-400"
                    : "bg-[#1e293b]/90 hover:bg-slate-700 border-slate-700/80 text-gray-300 hover:text-white"
                }`}
              >
                <svg
                  className="w-4 h-4"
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

            {/* Kumpulan Kanan: Print & Fullscreen */}
            <div className="flex items-center gap-1.5 text-gray-400">
              <button
                onClick={() => window.open(note.file_url, "_blank")}
                title={t.print}
                className="p-2 rounded-lg hover:bg-slate-800 hover:text-white transition-colors cursor-pointer"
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
                    d="M17 17h2a2 2 0 002-2v-4a2 2 0 00-2-2H5a2 2 0 00-2 2v4a2 2 0 002 2h2m2 4h6a2 2 0 002-2v-4a2 2 0 00-2-2H9a2 2 0 00-2 2v4a2 2 0 002 2zm8-12V5a2 2 0 00-2-2H9a2 2 0 00-2 2v4h10z"
                  />
                </svg>
              </button>

              <button
                onClick={handleFullscreen}
                title={t.fullscreen}
                className="p-2 rounded-lg hover:bg-slate-800 hover:text-white transition-colors cursor-pointer"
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
                    d="M4 8V4m0 0h4M4 4l5 5m11-1V4m0 0h-4m4 0l-5 5M4 16v4m0 0h4m-4 0l5-5m11 5l-5-5m5 5v-4m0 4h-4"
                  />
                </svg>
              </button>
            </div>
          </div>

          {/* 3. Viewer Dokumen Utama */}
          <div
            ref={viewerContainerRef}
            className="w-full h-[640px] bg-[#0c1427] border border-slate-800 rounded-2xl overflow-hidden shadow-2xl relative"
          >
            {renderDocumentViewer(note.file_url, note.title)}
          </div>

          {/* 4. Seksyen Komen & Penilaian Bintang (UX Dipertingkatkan) */}
          <div className="bg-[#0c1427]/80 border border-slate-800 rounded-2xl p-6 space-y-6">
            {/* Header & Ringkasan Rating */}
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-6 pb-5 border-b border-slate-800/80">
              <div>
                <h3 className="text-lg font-bold text-white">
                  {t.commentsHeader}
                </h3>
                <div className="flex items-center gap-3 mt-2">
                  <span className="text-3xl font-extrabold text-white">
                    {averageRating}
                  </span>
                  <div>
                    <div className="flex items-center gap-0.5 text-yellow-400">
                      {[1, 2, 3, 4, 5].map((star) => (
                        <svg
                          key={star}
                          className={`w-4 h-4 ${
                            Math.round(Number(averageRating)) >= star
                              ? "fill-yellow-400 text-yellow-400"
                              : "text-gray-600"
                          }`}
                          viewBox="0 0 24 24"
                          stroke="currentColor"
                          strokeWidth="2"
                        >
                          <path
                            strokeLinecap="round"
                            strokeLinejoin="round"
                            d="M11.049 2.927c.3-.921 1.603-.921 1.902 0l1.519 4.674a1 1 0 00.95.69h4.915c.969 0 1.371 1.24.588 1.81l-3.976 2.888a1 1 0 00-.363 1.118l1.518 4.674c.3.922-.755 1.688-1.538 1.118l-3.976-2.888a1 1 0 00-1.176 0l-3.976 2.888c-.783.57-1.838-.197-1.538-1.118l1.518-4.674a1 1 0 00-.363-1.118l-3.976-2.888c-.784-.57-.38-1.81.588-1.81h4.914a1 1 0 00.951-.69l1.519-4.674z"
                          />
                        </svg>
                      ))}
                    </div>
                    <p className="text-xs text-gray-400 mt-0.5">
                      {comments.length} {t.reviewsCount}
                    </p>
                  </div>
                </div>
              </div>

              {/* Bar Pecahan Bintang (5★ - 1★) */}
              <div className="flex-1 max-w-xs space-y-1.5">
                {ratingDistribution.map((row) => (
                  <div
                    key={row.star}
                    className="flex items-center gap-2 text-xs text-gray-400"
                  >
                    <span className="w-6 font-semibold text-gray-300">
                      {row.star}★
                    </span>
                    <div className="flex-1 h-2 bg-slate-800 rounded-full overflow-hidden">
                      <div
                        className="h-full bg-yellow-400 rounded-full transition-all duration-300"
                        style={{ width: `${row.percentage}%` }}
                      />
                    </div>
                    <span className="w-8 text-right text-[11px]">
                      {row.count}
                    </span>
                  </div>
                ))}
              </div>
            </div>

            {/* Borang Tulis Ulasan */}
            <form onSubmit={handleAddComment} className="space-y-4">
              <div>
                <div className="flex items-center justify-between mb-2">
                  <label className="block text-xs font-semibold text-gray-400">
                    {t.yourRating}
                  </label>
                  {activeStarValue > 0 && (
                    <span className="text-xs font-semibold text-yellow-400">
                      {t.ratingLabels[activeStarValue]}
                    </span>
                  )}
                </div>

                <div className="flex items-center gap-1.5">
                  {[1, 2, 3, 4, 5].map((star) => (
                    <button
                      key={star}
                      type="button"
                      onClick={() => setRating(star)}
                      onMouseEnter={() => setHoverRating(star)}
                      onMouseLeave={() => setHoverRating(0)}
                      className="p-1 focus:outline-none transition-transform hover:scale-110 cursor-pointer"
                    >
                      <svg
                        className={`w-7 h-7 transition-colors ${
                          activeStarValue >= star
                            ? "text-yellow-400 fill-yellow-400"
                            : "text-gray-600 hover:text-gray-400"
                        }`}
                        viewBox="0 0 24 24"
                        stroke="currentColor"
                        strokeWidth="2"
                      >
                        <path
                          strokeLinecap="round"
                          strokeLinejoin="round"
                          d="M11.049 2.927c.3-.921 1.603-.921 1.902 0l1.519 4.674a1 1 0 00.95.69h4.915c.969 0 1.371 1.24.588 1.81l-3.976 2.888a1 1 0 00-.363 1.118l1.518 4.674c.3.922-.755 1.688-1.538 1.118l-3.976-2.888a1 1 0 00-1.176 0l-3.976 2.888c-.783.57-1.838-.197-1.538-1.118l1.518-4.674a1 1 0 00-.363-1.118l-3.976-2.888c-.784-.57-.38-1.81.588-1.81h4.914a1 1 0 00.951-.69l1.519-4.674z"
                        />
                      </svg>
                    </button>
                  ))}
                </div>
              </div>

              {/* Tag Pantas (Quick Review Chips) */}
              <div className="flex flex-wrap items-center gap-2">
                <span className="text-[11px] font-medium text-gray-500">
                  {t.quickTagsLabel}
                </span>
                {t.quickTags.map((tag) => (
                  <button
                    key={tag}
                    type="button"
                    onClick={() => handleAppendQuickTag(tag)}
                    className="text-[11px] px-2.5 py-1 rounded-full bg-slate-800/90 hover:bg-cyan-500/20 text-gray-300 hover:text-cyan-300 border border-slate-700 hover:border-cyan-500/40 transition-colors cursor-pointer"
                  >
                    + {tag}
                  </button>
                ))}
              </div>

              {/* Kotak Teks Ulasan + Pengiraan Aksara */}
              <div className="relative">
                <textarea
                  value={commentText}
                  onChange={(e) =>
                    setCommentText(e.target.value.slice(0, MAX_COMMENT_LENGTH))
                  }
                  placeholder={t.writeComment}
                  rows={3}
                  className="w-full bg-[#080d1a] border border-slate-800 rounded-xl p-3.5 pb-7 text-sm text-white placeholder-gray-500 focus:outline-none focus:border-cyan-400 transition-colors"
                />
                <span className="absolute bottom-2.5 right-3.5 text-[11px] text-gray-500">
                  {commentText.length} / {MAX_COMMENT_LENGTH}
                </span>
              </div>

              {/* Butang Hantar & Petunjuk Interaktif */}
              <div className="flex flex-wrap items-center gap-3">
                <button
                  type="submit"
                  disabled={
                    submittingComment || rating === 0 || !commentText.trim()
                  }
                  className="px-5 py-2.5 bg-cyan-400 hover:bg-cyan-300 text-slate-950 font-bold rounded-xl text-xs disabled:opacity-40 disabled:cursor-not-allowed transition-colors cursor-pointer"
                >
                  {submittingComment ? t.submitting : t.submitComment}
                </button>

                {(rating === 0 || !commentText.trim()) && (
                  <span className="text-xs text-gray-500">{t.submitHint}</span>
                )}
              </div>
            </form>

            {/* Penapis & Senarai Komen */}
            <div className="border-t border-slate-800/80 pt-5 space-y-4">
              {comments.length > 0 && (
                <div className="flex items-center justify-end gap-2">
                  <button
                    type="button"
                    onClick={() => setCommentSort("newest")}
                    className={`text-xs px-3 py-1 rounded-lg font-medium transition-colors cursor-pointer ${
                      commentSort === "newest"
                        ? "bg-cyan-500/20 text-cyan-400 border border-cyan-500/30"
                        : "text-gray-400 hover:text-white"
                    }`}
                  >
                    {t.sortNewest}
                  </button>
                  <button
                    type="button"
                    onClick={() => setCommentSort("highest")}
                    className={`text-xs px-3 py-1 rounded-lg font-medium transition-colors cursor-pointer ${
                      commentSort === "highest"
                        ? "bg-cyan-500/20 text-cyan-400 border border-cyan-500/30"
                        : "text-gray-400 hover:text-white"
                    }`}
                  >
                    {t.sortHighest}
                  </button>
                </div>
              )}

              {sortedComments.length === 0 ? (
                <p className="text-xs text-gray-500 italic">{t.noComments}</p>
              ) : (
                sortedComments.map((c) => {
                  const initial = (c.user_name || "P").charAt(0).toUpperCase();
                  const isOwnComment =
                    currentUserId && c.user_id === currentUserId;

                  return (
                    <div
                      key={c.id}
                      className="bg-[#080d1a]/60 p-4 rounded-xl border border-slate-800/70 flex gap-3.5"
                    >
                      {/* Avatar Inisial */}
                      <div className="w-9 h-9 rounded-full bg-gradient-to-br from-cyan-500/30 to-emerald-500/30 border border-cyan-500/30 flex items-center justify-center text-xs font-extrabold text-cyan-300 flex-shrink-0">
                        {initial}
                      </div>

                      <div className="flex-1 min-w-0">
                        <div className="flex items-center justify-between gap-2">
                          <div className="flex items-center gap-2">
                            <span className="text-xs font-bold text-white">
                              {c.user_name}
                            </span>
                            <span className="text-[11px] text-gray-500">
                              • {formatRelativeTime(c.created_at)}
                            </span>
                          </div>

                          {isOwnComment && (
                            <button
                              type="button"
                              onClick={() => handleDeleteComment(c.id)}
                              className="text-[11px] text-rose-400 hover:text-rose-300 font-medium cursor-pointer"
                            >
                              {t.deleteComment}
                            </button>
                          )}
                        </div>

                        <div className="flex text-yellow-400 my-1.5">
                          {[...Array(c.rating)].map((_, i) => (
                            <svg
                              key={i}
                              className="w-3.5 h-3.5 fill-yellow-400"
                              viewBox="0 0 24 24"
                            >
                              <path d="M12 .587l3.668 7.431 8.2 1.192-5.934 5.784 1.399 8.165L12 18.896l-7.333 3.858 1.399-8.165-5.934-5.784 8.2-1.192z" />
                            </svg>
                          ))}
                        </div>

                        <p className="text-xs sm:text-sm text-gray-300 leading-relaxed break-words">
                          {c.comment}
                        </p>
                      </div>
                    </div>
                  );
                })
              )}
            </div>
          </div>
        </div>

        {/* Sidebar Kanan: "You might also like" */}
        <div className="w-full lg:w-80 bg-[#0c1427]/60 border-t lg:border-t-0 lg:border-l border-slate-800 p-4 sm:p-5 overflow-y-auto">
          <h3 className="text-sm font-bold text-white mb-4">
            {t.relatedNotes}
          </h3>
          <div className="space-y-5">
            {relatedNotes.map((rel) => {
              const ext =
                rel.file_url.split(".").pop()?.split("?")[0]?.toUpperCase() ||
                "DOC";
              const isRelSaved = !!relatedBookmarks[rel.id];

              return (
                <div
                  key={rel.id}
                  onClick={() => router.push(`/dashboard/notes/${rel.id}`)}
                  className="flex gap-3.5 items-start p-2 hover:bg-[#080d1a]/90 border border-transparent hover:border-slate-800 rounded-xl cursor-pointer transition-all group"
                >
                  {/* Thumbnail Pratonton Dokumen */}
                  <div className="relative flex-shrink-0 pb-1.5">
                    <div className="w-20 h-26 bg-white border border-slate-700/80 rounded-md overflow-hidden relative shadow-md z-10">
                      {renderRelatedThumbnail(rel, ext)}
                      <span className="absolute top-1 left-1 bg-slate-900/95 text-[8px] font-extrabold text-white px-1.5 py-0.5 rounded shadow">
                        {ext}
                      </span>
                    </div>
                    <div className="absolute bottom-0.5 left-1 right-1 h-2 bg-slate-300/80 rounded-b-sm z-0" />
                    <div className="absolute bottom-0 left-2 right-2 h-2 bg-slate-400/60 rounded-b-sm -z-10" />
                  </div>

                  {/* Info Nota Berkaitan */}
                  <div className="flex-1 min-w-0 pt-0.5">
                    <div className="flex items-center justify-between gap-1">
                      <p className="text-xs text-gray-400 font-medium">
                        {rel.views || 0} {t.views}
                      </p>
                      <button
                        onClick={(e) => {
                          e.stopPropagation();
                          toggleBookmark(rel.id, true);
                        }}
                        className={`p-1 rounded hover:bg-slate-800 transition-colors cursor-pointer ${
                          isRelSaved
                            ? "text-cyan-400"
                            : "text-gray-400 hover:text-white"
                        }`}
                      >
                        <svg
                          className="w-4 h-4"
                          fill={isRelSaved ? "currentColor" : "none"}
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

                    <h4 className="text-sm font-bold text-white line-clamp-3 group-hover:text-cyan-400 transition-colors mt-1 leading-snug">
                      {rel.title}
                    </h4>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
}
