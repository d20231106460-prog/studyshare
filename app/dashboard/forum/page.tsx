"use client";

import { useState, useEffect, useRef } from "react";
import { supabase } from "@/lib/supabase";
import { useSettings } from "@/app/SettingsContext";

interface ProfileInfo {
  id: string;
  name?: string;
  username?: string;
  avatar_url?: string;
  role?: string;
}

interface Reply {
  id: string;
  post_id: string;
  user_id?: string | null;
  author_name: string;
  author_role: string;
  author_avatar?: string | null;
  content: string;
  attachment_url?: string | null;
  attachment_type?: "image" | "video" | "file" | string | null;
  attachment_name?: string | null;
  is_verified_answer: boolean;
  created_at: string;
}

interface Post {
  id: string;
  user_id: string;
  author_name: string;
  author_role: string;
  author_avatar?: string | null;
  title: string;
  content: string;
  linked_note: string | null;
  tags: string[];
  upvotes: number;
  is_verified: boolean;
  created_at: string;
  forum_replies?: Reply[];
}

export default function ForumPage() {
  const { language } = useSettings();
  const [posts, setPosts] = useState<Post[]>([]);
  const [profilesMap, setProfilesMap] = useState<Record<string, ProfileInfo>>(
    {},
  );
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedFilter, setSelectedFilter] = useState("All");

  // Kamus Terjemahan Dwibahasa (MS / EN)
  const t = {
    ms: {
      pageTitle: "Forum Perbincangan",
      badge: "Komuniti & Soal Jawab Akademik",
      subtitle:
        "Tanya soalan, bincang topik kuliah, dan dapatkan jawapan yang disahkan daripada rakan & pensyarah.",
      askBtn: "Tanya Soalan",
      tabAll: "Semua Perbincangan",
      tabUnanswered: "Belum Terjawab",
      tabVerified: "Disahkan Pensyarah",
      tabLecturer: "Oleh Pensyarah",
      searchPlaceholder: "Cari perbincangan, soalan, #tags...",
      loadingText: "Memuatkan perbincangan dari pangkalan data...",
      emptyTitle: "Tiada perbincangan ditemui",
      emptyDesc: "Cuba padam carian/penapis atau mulakan perbincangan baharu!",
      showAllBtn: "Papar Semua Perbincangan",
      verifiedSolution: "✓ Penyelesaian Disahkan",
      linkedNote: "Nota Berkaitan:",
      upvote: "Undi",
      responses: "Jawapan",
      closeThread: "Tutup Perbincangan ↑",
      openThread: "Buka & Balas →",
      repliesHeader: "Jawapan & Perbincangan",
      lecturerVerified: "✓ Disahkan Pensyarah",
      noReplies: "Belum ada jawapan lagi. Tulis jawapan anda di bawah.",
      replyPlaceholder: "Tulis jawapan atau komen anda...",
      attachTooltip: "Lampirkan gambar, video, atau fail",
      downloadFile: "Muat Turun Fail",
      sendBtn: "Hantar",
      editBtn: "Edit",
      deleteBtn: "Padam",
      saveEditBtn: "Kemaskini",
      cancelEditBtn: "Batal",
      removeAttachmentBtn: "Buang Lampiran",
      replaceAttachmentBtn: "Ganti Gambar / Fail",
      confirmDeleteReply: "Adakah anda pasti mahu memadam balasan ini?",
      insightsTitle: "Statistik Forum",
      activeDiscussions: "Perbincangan Aktif",
      verifiedSolutions: "Penyelesaian Disahkan",
      loggedInAs: "Log masuk sebagai",
      guest: "Tetamu",
      studentRole: "Pelajar",
      lecturerRole: "Pensyarah",
      trendingTitle: "Tag Akademik Popular",
      resetBtn: "Set Semula",
      noTags:
        "Belum ada hashtags. Tambah hashtags semasa mencipta soalan baharu!",
      modalTitle: "Tanya Soalan Baharu",
      labelTitle: "Tajuk Soalan *",
      placeholderTitle: "Contoh: Macam mana nak selesaikan Normalization 3NF?",
      labelDesc: "Penerangan Terperinci *",
      placeholderDesc: "Terangkan bahagian yang anda kurang faham...",
      labelNote: "Pautan Nota Berkaitan (Pilihan)",
      placeholderNote: "Contoh: Introduction to Database Systems - Chapter 4",
      labelTags: "Hashtags (Pisahkan dengan koma)",
      placeholderTags: "Contoh: DatabaseSystems, Semester4, SQL",
      cancelBtn: "Batal",
      submittingBtn: "Menghantar...",
      submitBtn: "Hantar Soalan",
      alertPostFail: "Gagal menghantar soalan: ",
      alertReplyFail: "Gagal membalas: ",
      alertUploadFail: "Gagal memuat naik lampiran: ",
      alertUpdateReplyFail: "Gagal mengemas kini balasan: ",
      alertDeleteReplyFail: "Gagal memadam balasan: ",
    },
    en: {
      pageTitle: "Discussion Forum",
      badge: "Community & Academic Q&A",
      subtitle:
        "Ask questions, discuss lecture topics, and get verified answers from peers & lecturers.",
      askBtn: "Ask a Question",
      tabAll: "All Threads",
      tabUnanswered: "Unanswered",
      tabVerified: "Lecturer Verified",
      tabLecturer: "By Lecturers",
      searchPlaceholder: "Search discussion, questions, #tags...",
      loadingText: "Loading discussions from database...",
      emptyTitle: "No discussions found",
      emptyDesc: "Try clearing your search/filters or start a new discussion!",
      showAllBtn: "Show All Threads",
      verifiedSolution: "✓ Verified Solution",
      linkedNote: "Linked Note:",
      upvote: "Upvote",
      responses: "Responses",
      closeThread: "Close Discussion ↑",
      openThread: "Open & Reply →",
      repliesHeader: "Answers & Discussion",
      lecturerVerified: "✓ Lecturer Verified",
      noReplies: "No replies yet. Write your answer below.",
      replyPlaceholder: "Write your answer or comment...",
      attachTooltip: "Attach image, video, or file",
      downloadFile: "Download File",
      sendBtn: "Send",
      editBtn: "Edit",
      deleteBtn: "Delete",
      saveEditBtn: "Update",
      cancelEditBtn: "Cancel",
      removeAttachmentBtn: "Remove Attachment",
      replaceAttachmentBtn: "Replace Image / File",
      confirmDeleteReply: "Are you sure you want to delete this reply?",
      insightsTitle: "Forum Insights",
      activeDiscussions: "Active Discussions",
      verifiedSolutions: "Verified Solutions",
      loggedInAs: "Logged in as",
      guest: "Guest",
      studentRole: "Student",
      lecturerRole: "Lecturer",
      trendingTitle: "Trending Academic Tags",
      resetBtn: "Reset",
      noTags: "No hashtags yet. Add hashtags when creating a new question!",
      modalTitle: "Ask a New Question",
      labelTitle: "Question Title *",
      placeholderTitle: "e.g., How do I resolve 3NF Normalization?",
      labelDesc: "Detailed Description *",
      placeholderDesc: "Explain the part you need help with...",
      labelNote: "Linked Note (Optional)",
      placeholderNote: "e.g., Introduction to Database Systems - Chapter 4",
      labelTags: "Hashtags (Comma separated)",
      placeholderTags: "e.g., DatabaseSystems, Semester4, SQL",
      cancelBtn: "Cancel",
      submittingBtn: "Submitting...",
      submitBtn: "Submit Question",
      alertPostFail: "Failed to submit question: ",
      alertReplyFail: "Failed to post reply: ",
      alertUploadFail: "Failed to upload attachment: ",
      alertUpdateReplyFail: "Failed to update reply: ",
      alertDeleteReplyFail: "Failed to delete reply: ",
    },
  }[language];

  // Maklumat pengguna semasa
  const [currentUser, setCurrentUser] = useState<{
    id: string;
    name: string;
    role: string;
    avatar: string | null;
  } | null>(null);

  // State untuk Modal "Ask a Question"
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [newTitle, setNewTitle] = useState("");
  const [newContent, setNewContent] = useState("");
  const [newLinkedNote, setNewLinkedNote] = useState("");
  const [newTags, setNewTags] = useState("");
  const [submitting, setSubmitting] = useState(false);

  // State untuk buka Thread, Balas Komen & Muat Naik Media/Fail
  const [activePostId, setActivePostId] = useState<string | null>(null);
  const [replyText, setReplyText] = useState("");
  const [replyFile, setReplyFile] = useState<File | null>(null);
  const [replyPreviewUrl, setReplyPreviewUrl] = useState<string | null>(null);
  const [sendingReply, setSendingReply] = useState(false);
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  // State untuk Edit & Delete Reply
  const [editingReplyId, setEditingReplyId] = useState<string | null>(null);
  const [editReplyText, setEditReplyText] = useState("");
  const [editKeepAttachment, setEditKeepAttachment] = useState(true);
  const [editNewFile, setEditNewFile] = useState<File | null>(null);
  const [updatingReply, setUpdatingReply] = useState(false);
  const editFileInputRef = useRef<HTMLInputElement | null>(null);

  // 1. Dapatkan maklumat pengguna yang sedang log masuk dari jadual 'profiles'
  useEffect(() => {
    const fetchUser = async () => {
      const {
        data: { user },
      } = await supabase.auth.getUser();
      if (user) {
        const { data: profile } = await supabase
          .from("profiles")
          .select("*")
          .eq("id", user.id)
          .single();

        const resolvedName =
          profile?.name ||
          profile?.full_name ||
          user.user_metadata?.full_name ||
          user.user_metadata?.name ||
          profile?.username ||
          user.email?.split("@")[0] ||
          "Student";

        setCurrentUser({
          id: user.id,
          name: resolvedName,
          role: profile?.role || user.user_metadata?.role || "Student",
          avatar: profile?.avatar_url || user.user_metadata?.avatar_url || null,
        });
      }
    };
    fetchUser();
    fetchPosts();
  }, []);

  // 2. Muat turun semua perbincangan, komen & profil pengguna terkini
  const fetchPosts = async () => {
    setLoading(true);
    const { data, error } = await supabase
      .from("forum_posts")
      .select("*, forum_replies(*)")
      .order("created_at", { ascending: false });

    if (!error && data) {
      const sortedPosts = data.map((p: any) => ({
        ...p,
        forum_replies: (p.forum_replies || []).sort(
          (a: Reply, b: Reply) =>
            new Date(a.created_at).getTime() - new Date(b.created_at).getTime(),
        ),
      }));
      setPosts(sortedPosts as Post[]);

      const userIds = new Set<string>();
      data.forEach((p: any) => {
        if (p.user_id) userIds.add(p.user_id);
        p.forum_replies?.forEach((r: any) => {
          if (r.user_id) userIds.add(r.user_id);
        });
      });

      if (userIds.size > 0) {
        const { data: profilesData } = await supabase
          .from("profiles")
          .select("id, name, username, avatar_url, role")
          .in("id", Array.from(userIds));

        if (profilesData) {
          const map: Record<string, ProfileInfo> = {};
          profilesData.forEach((prof: ProfileInfo) => {
            map[prof.id] = prof;
          });
          setProfilesMap(map);
        }
      }
    }
    setLoading(false);
  };

  const getAuthorDisplay = (
    userId?: string | null,
    fallbackName?: string,
    fallbackAvatar?: string | null,
    fallbackRole?: string,
  ) => {
    const prof = userId ? profilesMap[userId] : undefined;
    return {
      name: prof?.name || prof?.username || fallbackName || "User",
      avatar: prof?.avatar_url || fallbackAvatar || null,
      role: prof?.role || fallbackRole || "Student",
    };
  };

  // Fungsi muat naik fail ke bucket 'forum-attachments'
  const uploadAttachmentFile = async (file: File) => {
    const fileExt = file.name.split(".").pop();
    const uniqueName = `${Date.now()}_${Math.random().toString(36).substring(2, 8)}.${fileExt}`;
    const filePath = `replies/${uniqueName}`;

    const { error: uploadError } = await supabase.storage
      .from("forum-attachments")
      .upload(filePath, file);

    if (uploadError) {
      throw uploadError;
    }

    const { data: urlData } = supabase.storage
      .from("forum-attachments")
      .getPublicUrl(filePath);

    let type: "image" | "video" | "file" = "file";
    if (file.type.startsWith("image/")) type = "image";
    else if (file.type.startsWith("video/")) type = "video";

    return {
      url: urlData.publicUrl,
      type,
      name: file.name,
    };
  };

  // 3. Cipta Soalan Baharu dalam Supabase
  const handleCreatePost = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newTitle.trim() || !newContent.trim()) return;
    setSubmitting(true);

    const tagsArray = newTags
      .split(",")
      .map((t) => t.trim().replace(/^#/, ""))
      .filter(Boolean);

    const isLecturer = currentUser?.role?.toLowerCase() === "lecturer";

    const { error } = await supabase.from("forum_posts").insert([
      {
        user_id: currentUser?.id,
        author_name: currentUser?.name || "Anonymous",
        author_role: isLecturer ? "Lecturer" : "Student",
        author_avatar: currentUser?.avatar || null,
        title: newTitle.trim(),
        content: newContent.trim(),
        linked_note: newLinkedNote.trim() || null,
        tags: tagsArray,
        is_verified: isLecturer,
      },
    ]);

    if (!error) {
      setNewTitle("");
      setNewContent("");
      setNewLinkedNote("");
      setNewTags("");
      setIsModalOpen(false);
      await fetchPosts();
    } else {
      alert(t.alertPostFail + error.message);
    }
    setSubmitting(false);
  };

  // 4. Tambah Upvote terus ke pangkalan data
  const handleUpvote = async (post: Post) => {
    const updatedVotes = post.upvotes + 1;
    setPosts((prev) =>
      prev.map((p) => (p.id === post.id ? { ...p, upvotes: updatedVotes } : p)),
    );

    await supabase
      .from("forum_posts")
      .update({ upvotes: updatedVotes })
      .eq("id", post.id);
  };

  // Pengurusan Fail Lampiran Baru
  const handleFileSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setReplyFile(file);

    if (file.type.startsWith("image/") || file.type.startsWith("video/")) {
      setReplyPreviewUrl(URL.createObjectURL(file));
    } else {
      setReplyPreviewUrl(null);
    }
  };

  const clearSelectedFile = () => {
    setReplyFile(null);
    setReplyPreviewUrl(null);
    if (fileInputRef.current) fileInputRef.current.value = "";
  };

  // 5. Hantar Balasan / Jawapan beserta Lampiran Media/Fail ke Supabase
  const handleAddReply = async (postId: string) => {
    if (!replyText.trim() && !replyFile) return;
    setSendingReply(true);

    let attachmentUrl: string | null = null;
    let attachmentType: "image" | "video" | "file" | null = null;
    let attachmentName: string | null = null;

    if (replyFile) {
      try {
        const uploaded = await uploadAttachmentFile(replyFile);
        attachmentUrl = uploaded.url;
        attachmentType = uploaded.type;
        attachmentName = uploaded.name;
      } catch (err: any) {
        alert(t.alertUploadFail + err.message);
        setSendingReply(false);
        return;
      }
    }

    const isLecturer = currentUser?.role?.toLowerCase() === "lecturer";

    const { error } = await supabase.from("forum_replies").insert([
      {
        post_id: postId,
        user_id: currentUser?.id,
        author_name: currentUser?.name || "Student",
        author_role: isLecturer ? "Lecturer" : "Student",
        author_avatar: currentUser?.avatar || null,
        content: replyText.trim(),
        attachment_url: attachmentUrl,
        attachment_type: attachmentType,
        attachment_name: attachmentName,
        is_verified_answer: isLecturer,
      },
    ]);

    if (!error && isLecturer) {
      await supabase
        .from("forum_posts")
        .update({ is_verified: true })
        .eq("id", postId);
    }

    if (!error) {
      setReplyText("");
      clearSelectedFile();
      await fetchPosts();
    } else {
      alert(t.alertReplyFail + error.message);
    }
    setSendingReply(false);
  };

  // 6. Mula Edit Balasan
  const startEditingReply = (rep: Reply) => {
    setEditingReplyId(rep.id);
    setEditReplyText(rep.content || "");
    setEditKeepAttachment(true);
    setEditNewFile(null);
  };

  // 7. Simpan Perubahan Edit & Update Balasan
  const handleUpdateReply = async (rep: Reply) => {
    if (
      !editReplyText.trim() &&
      !editNewFile &&
      (!rep.attachment_url || !editKeepAttachment)
    ) {
      return;
    }
    setUpdatingReply(true);

    const updatePayload: any = {
      content: editReplyText.trim(),
    };

    if (editNewFile) {
      try {
        const uploaded = await uploadAttachmentFile(editNewFile);
        updatePayload.attachment_url = uploaded.url;
        updatePayload.attachment_type = uploaded.type;
        updatePayload.attachment_name = uploaded.name;
      } catch (err: any) {
        alert(t.alertUploadFail + err.message);
        setUpdatingReply(false);
        return;
      }
    } else if (!editKeepAttachment) {
      updatePayload.attachment_url = null;
      updatePayload.attachment_type = null;
      updatePayload.attachment_name = null;
    }

    const { error } = await supabase
      .from("forum_replies")
      .update(updatePayload)
      .eq("id", rep.id);

    if (!error) {
      setEditingReplyId(null);
      setEditReplyText("");
      setEditNewFile(null);
      await fetchPosts();
    } else {
      alert(t.alertUpdateReplyFail + error.message);
    }
    setUpdatingReply(false);
  };

  // 8. Padam Balasan
  const handleDeleteReply = async (replyId: string) => {
    if (!window.confirm(t.confirmDeleteReply)) return;

    const { error } = await supabase
      .from("forum_replies")
      .delete()
      .eq("id", replyId);

    if (!error) {
      await fetchPosts();
    } else {
      alert(t.alertDeleteReplyFail + error.message);
    }
  };

  // Penapisan Carian, Tag & Tab
  const filteredPosts = posts.filter((post) => {
    const query = searchQuery.toLowerCase().replace(/^#/, "");
    const author = getAuthorDisplay(
      post.user_id,
      post.author_name,
      post.author_avatar,
      post.author_role,
    );

    const matchesSearch =
      post.title.toLowerCase().includes(query) ||
      post.content.toLowerCase().includes(query) ||
      author.name.toLowerCase().includes(query) ||
      post.tags?.some((tag) => tag.toLowerCase().includes(query));

    if (selectedFilter === "Verified") return matchesSearch && post.is_verified;
    if (selectedFilter === "Lecturer")
      return matchesSearch && author.role.toLowerCase() === "lecturer";
    if (selectedFilter === "Unanswered")
      return (
        matchesSearch &&
        (!post.forum_replies || post.forum_replies.length === 0)
      );
    return matchesSearch;
  });

  // Kira Trending Academic Tags secara automatik daripada pangkalan data
  const trendingTags = Object.entries(
    posts.reduce((acc: Record<string, number>, post) => {
      post.tags?.forEach((tag) => {
        const cleanTag = tag.trim();
        if (cleanTag) {
          acc[cleanTag] = (acc[cleanTag] || 0) + 1;
        }
      });
      return acc;
    }, {}),
  )
    .sort((a, b) => b[1] - a[1])
    .slice(0, 8);

  const formatTime = (dateString: string) => {
    const date = new Date(dateString);
    return date.toLocaleDateString(language === "ms" ? "ms-MY" : "en-US", {
      day: "numeric",
      month: "short",
      hour: "2-digit",
      minute: "2-digit",
    });
  };

  const formatRoleLabel = (role?: string) => {
    if (!role) return t.studentRole;
    return role.toLowerCase() === "lecturer" ? t.lecturerRole : t.studentRole;
  };

  return (
    <div className="min-h-screen bg-[#090e1a] text-white p-6 md:p-8">
      {/* Header Section */}
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4 mb-8">
        <div>
          <div className="flex items-center gap-2.5 mb-1">
            <h1 className="text-3xl font-extrabold tracking-tight text-white">
              {t.pageTitle}
            </h1>
            <span className="text-xs bg-cyan-500/10 text-cyan-400 border border-cyan-500/20 px-2.5 py-0.5 rounded-full font-medium">
              {t.badge}
            </span>
          </div>
          <p className="text-slate-400 text-sm">{t.subtitle}</p>
        </div>
        <button
          onClick={() => setIsModalOpen(true)}
          className="bg-gradient-to-r from-cyan-500 to-blue-600 hover:from-cyan-400 hover:to-blue-500 text-slate-950 font-bold px-5 py-2.5 rounded-xl shadow-[0_0_20px_rgba(6,182,212,0.3)] transition cursor-pointer flex items-center gap-2 text-sm"
        >
          <span>+</span> {t.askBtn}
        </button>
      </div>

      {/* Filter & Search Bar */}
      <div className="flex flex-col lg:flex-row gap-4 justify-between items-stretch lg:items-center mb-6 bg-[#0f1626]/60 p-3 rounded-2xl border border-slate-800/80">
        <div className="flex flex-wrap gap-2">
          {[
            { id: "All", label: t.tabAll },
            { id: "Unanswered", label: t.tabUnanswered },
            { id: "Verified", label: t.tabVerified },
            { id: "Lecturer", label: t.tabLecturer },
          ].map((tab) => (
            <button
              key={tab.id}
              onClick={() => setSelectedFilter(tab.id)}
              className={`px-4 py-1.5 text-xs font-semibold rounded-lg transition cursor-pointer ${
                selectedFilter === tab.id
                  ? "bg-cyan-500 text-slate-950 shadow-md"
                  : "bg-slate-800/60 text-slate-300 hover:bg-slate-800"
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>
        <div className="relative flex-1 max-w-md">
          <input
            type="text"
            placeholder={t.searchPlaceholder}
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full bg-[#0d1322] border border-slate-700/60 rounded-xl px-4 py-2 pl-10 text-sm text-white placeholder-slate-400 focus:outline-none focus:border-cyan-500/70"
          />
          <span className="absolute left-3.5 top-2.5 text-slate-400 text-sm">
            🔍
          </span>
        </div>
      </div>

      {/* Main Content Layout */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Thread Feed (Left 2 Columns) */}
        <div className="lg:col-span-2 space-y-4">
          {loading ? (
            <div className="bg-[#0f1626] border border-slate-800 rounded-2xl p-12 text-center text-slate-400 text-sm">
              {t.loadingText}
            </div>
          ) : filteredPosts.length === 0 ? (
            <div className="bg-[#0f1626] border border-slate-800 rounded-2xl p-12 text-center">
              <p className="text-slate-300 font-semibold mb-1">
                {t.emptyTitle}
              </p>
              <p className="text-slate-500 text-xs mb-4">{t.emptyDesc}</p>
              <button
                onClick={() => {
                  setSearchQuery("");
                  setSelectedFilter("All");
                }}
                className="bg-cyan-500/10 text-cyan-400 border border-cyan-500/30 px-4 py-2 rounded-xl text-xs font-semibold hover:bg-cyan-500/20 transition cursor-pointer"
              >
                {t.showAllBtn}
              </button>
            </div>
          ) : (
            filteredPosts.map((post) => {
              const repliesCount = post.forum_replies?.length || 0;
              const isExpanded = activePostId === post.id;
              const postAuthor = getAuthorDisplay(
                post.user_id,
                post.author_name,
                post.author_avatar,
                post.author_role,
              );
              const isPostLecturer =
                postAuthor.role.toLowerCase() === "lecturer";

              return (
                <div
                  key={post.id}
                  className="bg-[#0f1626] border border-slate-800/80 rounded-2xl p-5 hover:border-slate-700/80 transition flex flex-col gap-3"
                >
                  {/* Author Info */}
                  <div className="flex items-center justify-between gap-2 text-xs">
                    <div className="flex items-center gap-2.5">
                      {postAuthor.avatar ? (
                        <img
                          src={postAuthor.avatar}
                          alt={postAuthor.name}
                          className="w-8 h-8 rounded-full object-cover border border-cyan-500/40 shrink-0"
                        />
                      ) : (
                        <div
                          className={`w-8 h-8 rounded-full flex items-center justify-center font-bold text-slate-950 text-xs shrink-0 ${
                            isPostLecturer ? "bg-amber-400" : "bg-cyan-400"
                          }`}
                        >
                          {postAuthor.name?.[0]?.toUpperCase() || "U"}
                        </div>
                      )}
                      <div>
                        <span className="font-semibold text-slate-200">
                          {postAuthor.name}
                        </span>
                        <span
                          className={`ml-2 px-2 py-0.5 rounded text-[10px] font-bold ${
                            isPostLecturer
                              ? "bg-amber-500/10 text-amber-400 border border-amber-500/20"
                              : "bg-blue-500/10 text-blue-400"
                          }`}
                        >
                          {formatRoleLabel(postAuthor.role)}
                        </span>
                      </div>
                      <span className="text-slate-500">
                        • {formatTime(post.created_at)}
                      </span>
                    </div>

                    {post.is_verified && (
                      <span className="bg-emerald-500/10 text-emerald-400 border border-emerald-500/20 px-2.5 py-0.5 rounded-full text-[10px] font-bold flex items-center gap-1">
                        {t.verifiedSolution}
                      </span>
                    )}
                  </div>

                  {/* Title & Content */}
                  <div>
                    <h3
                      onClick={() => {
                        setActivePostId(isExpanded ? null : post.id);
                        clearSelectedFile();
                        setEditingReplyId(null);
                      }}
                      className="text-base font-bold text-white hover:text-cyan-400 transition cursor-pointer mb-1"
                    >
                      {post.title}
                    </h3>
                    <p className="text-slate-300 text-xs sm:text-sm leading-relaxed whitespace-pre-line">
                      {post.content}
                    </p>
                  </div>

                  {/* Linked Note */}
                  {post.linked_note && (
                    <div className="inline-flex items-center gap-2 bg-slate-900/70 border border-slate-800 rounded-lg px-3 py-1.5 text-xs text-cyan-400 w-fit">
                      <span>📄</span>
                      <span className="text-slate-400">{t.linkedNote}</span>
                      <span className="font-medium">{post.linked_note}</span>
                    </div>
                  )}

                  {/* Tags */}
                  {post.tags && post.tags.length > 0 && (
                    <div className="flex flex-wrap gap-1.5">
                      {post.tags.map((tag, i) => (
                        <button
                          key={i}
                          onClick={() => setSearchQuery(tag)}
                          className="text-[10px] bg-slate-800 hover:bg-slate-700 text-slate-300 px-2 py-0.5 rounded-md font-medium cursor-pointer transition"
                        >
                          #{tag}
                        </button>
                      ))}
                    </div>
                  )}

                  {/* Interaction Bar */}
                  <div className="flex items-center justify-between border-t border-slate-800/60 pt-3 mt-1 text-xs text-slate-400">
                    <div className="flex items-center gap-4">
                      <button
                        onClick={() => handleUpvote(post)}
                        className="flex items-center gap-1.5 bg-slate-800/50 hover:bg-slate-800 px-3 py-1 rounded-lg transition text-slate-200 cursor-pointer"
                      >
                        <span className="text-cyan-400">▲</span>
                        <span className="font-semibold">
                          {t.upvote} {post.upvotes}
                        </span>
                      </button>
                      <button
                        onClick={() => {
                          setActivePostId(isExpanded ? null : post.id);
                          clearSelectedFile();
                          setEditingReplyId(null);
                        }}
                        className="flex items-center gap-1 hover:text-white transition cursor-pointer"
                      >
                        💬 {repliesCount} {t.responses}
                      </button>
                    </div>
                    <button
                      onClick={() => {
                        setActivePostId(isExpanded ? null : post.id);
                        clearSelectedFile();
                        setEditingReplyId(null);
                      }}
                      className="text-cyan-400 hover:text-cyan-300 font-semibold cursor-pointer text-xs"
                    >
                      {isExpanded ? t.closeThread : t.openThread}
                    </button>
                  </div>

                  {/* Ruangan Jawapan & Komen (Apabila Thread Dibuka) */}
                  {isExpanded && (
                    <div className="mt-3 pt-4 border-t border-slate-800 space-y-3 bg-[#0b101d] p-4 rounded-xl">
                      <h4 className="text-xs font-bold text-slate-300 uppercase tracking-wider">
                        {t.repliesHeader} ({repliesCount})
                      </h4>

                      {post.forum_replies && post.forum_replies.length > 0 ? (
                        <div className="space-y-2.5">
                          {post.forum_replies.map((rep) => {
                            const repAuthor = getAuthorDisplay(
                              rep.user_id,
                              rep.author_name,
                              rep.author_avatar,
                              rep.author_role,
                            );
                            const isRepLecturer =
                              repAuthor.role.toLowerCase() === "lecturer";

                            // Semak sama ada komen ini milik pengguna semasa (melalui user_id atau nama profil)
                            const isOwner = Boolean(
                              currentUser &&
                              ((rep.user_id &&
                                rep.user_id === currentUser.id) ||
                                repAuthor.name.toLowerCase() ===
                                  currentUser.name.toLowerCase()),
                            );
                            const isEditingThis = editingReplyId === rep.id;

                            return (
                              <div
                                key={rep.id}
                                className={`p-3 rounded-xl border text-xs ${
                                  isRepLecturer
                                    ? "bg-emerald-950/20 border-emerald-500/30"
                                    : "bg-[#131b2e] border-slate-800"
                                }`}
                              >
                                <div className="flex items-center justify-between gap-2 mb-1.5">
                                  <div className="flex items-center gap-2 flex-wrap">
                                    {repAuthor.avatar ? (
                                      <img
                                        src={repAuthor.avatar}
                                        alt={repAuthor.name}
                                        className="w-6 h-6 rounded-full object-cover border border-slate-700"
                                      />
                                    ) : (
                                      <div className="w-6 h-6 rounded-full bg-cyan-500/20 text-cyan-300 flex items-center justify-center font-bold text-[10px]">
                                        {repAuthor.name?.[0]?.toUpperCase() ||
                                          "U"}
                                      </div>
                                    )}
                                    <span className="font-bold text-white">
                                      {repAuthor.name}
                                    </span>
                                    <span
                                      className={`px-1.5 py-0.5 rounded text-[10px] font-bold ${
                                        isRepLecturer
                                          ? "bg-amber-500/20 text-amber-300"
                                          : "bg-slate-700 text-slate-300"
                                      }`}
                                    >
                                      {formatRoleLabel(repAuthor.role)}
                                    </span>
                                    <span className="text-[10px] text-slate-500">
                                      • {formatTime(rep.created_at)}
                                    </span>
                                  </div>

                                  <div className="flex items-center gap-2 shrink-0">
                                    {isRepLecturer && (
                                      <span className="text-[10px] text-emerald-400 font-semibold">
                                        {t.lecturerVerified}
                                      </span>
                                    )}

                                    {/* Butang Edit & Delete */}
                                    {isOwner && !isEditingThis && (
                                      <div className="flex items-center gap-1">
                                        <button
                                          type="button"
                                          onClick={() => startEditingReply(rep)}
                                          className="text-[11px] bg-slate-800/80 hover:bg-cyan-500/20 text-slate-300 hover:text-cyan-400 px-2 py-0.5 rounded-md transition cursor-pointer"
                                        >
                                          ✏️ {t.editBtn}
                                        </button>
                                        <button
                                          type="button"
                                          onClick={() =>
                                            handleDeleteReply(rep.id)
                                          }
                                          className="text-[11px] bg-slate-800/80 hover:bg-rose-500/20 text-slate-300 hover:text-rose-400 px-2 py-0.5 rounded-md transition cursor-pointer"
                                        >
                                          🗑️ {t.deleteBtn}
                                        </button>
                                      </div>
                                    )}
                                  </div>
                                </div>

                                {/* Mod Edit & Update Komen */}
                                {isEditingThis ? (
                                  <div className="pl-8 space-y-2.5 mt-2">
                                    <textarea
                                      rows={2}
                                      value={editReplyText}
                                      onChange={(e) =>
                                        setEditReplyText(e.target.value)
                                      }
                                      placeholder={t.replyPlaceholder}
                                      className="w-full bg-[#0c1220] border border-cyan-500/50 rounded-xl px-3 py-2 text-xs text-white focus:outline-none"
                                    />

                                    {/* Pilihan buang atau ganti lampiran semasa Edit */}
                                    <div className="flex flex-wrap items-center justify-between gap-2 bg-slate-900/80 border border-slate-700/80 rounded-lg px-3 py-2 text-[11px]">
                                      <span className="text-slate-300 truncate max-w-[240px]">
                                        {editNewFile
                                          ? `🆕 ${editNewFile.name}`
                                          : rep.attachment_url &&
                                              editKeepAttachment
                                            ? `📎 ${rep.attachment_name || "Attachment"}`
                                            : "Tiada lampiran"}
                                      </span>

                                      <div className="flex items-center gap-2">
                                        <input
                                          ref={editFileInputRef}
                                          type="file"
                                          accept="image/*,video/*,.pdf,.doc,.docx,.ppt,.pptx,.xls,.xlsx,.zip,.txt"
                                          onChange={(e) => {
                                            const f = e.target.files?.[0];
                                            if (f) setEditNewFile(f);
                                          }}
                                          className="hidden"
                                        />
                                        <button
                                          type="button"
                                          onClick={() =>
                                            editFileInputRef.current?.click()
                                          }
                                          className="text-cyan-400 hover:underline cursor-pointer font-semibold"
                                        >
                                          {t.replaceAttachmentBtn}
                                        </button>

                                        {(editNewFile ||
                                          (rep.attachment_url &&
                                            editKeepAttachment)) && (
                                          <button
                                            type="button"
                                            onClick={() => {
                                              setEditNewFile(null);
                                              setEditKeepAttachment(false);
                                            }}
                                            className="text-rose-400 hover:underline cursor-pointer"
                                          >
                                            {t.removeAttachmentBtn}
                                          </button>
                                        )}
                                      </div>
                                    </div>

                                    <div className="flex items-center justify-end gap-2">
                                      <button
                                        type="button"
                                        onClick={() => {
                                          setEditingReplyId(null);
                                          setEditNewFile(null);
                                        }}
                                        className="px-3 py-1 rounded-lg bg-slate-800 text-slate-300 hover:bg-slate-700 text-[11px] font-semibold cursor-pointer"
                                      >
                                        {t.cancelEditBtn}
                                      </button>
                                      <button
                                        type="button"
                                        disabled={updatingReply}
                                        onClick={() => handleUpdateReply(rep)}
                                        className="px-3.5 py-1 rounded-lg bg-cyan-500 hover:bg-cyan-400 text-slate-950 text-[11px] font-bold cursor-pointer disabled:opacity-50"
                                      >
                                        {updatingReply ? "..." : t.saveEditBtn}
                                      </button>
                                    </div>
                                  </div>
                                ) : (
                                  <>
                                    {rep.content && (
                                      <p className="text-slate-300 leading-relaxed pl-8 whitespace-pre-line">
                                        {rep.content}
                                      </p>
                                    )}

                                    {/* Paparan Lampiran Media / Fail dalam Komen */}
                                    {rep.attachment_url && (
                                      <div className="mt-2.5 pl-8">
                                        {rep.attachment_type === "image" && (
                                          <a
                                            href={rep.attachment_url}
                                            target="_blank"
                                            rel="noopener noreferrer"
                                          >
                                            <img
                                              src={rep.attachment_url}
                                              alt={
                                                rep.attachment_name ||
                                                "Attachment"
                                              }
                                              className="max-h-64 rounded-xl border border-slate-700/80 object-contain bg-black/30 hover:opacity-95 transition"
                                            />
                                          </a>
                                        )}

                                        {rep.attachment_type === "video" && (
                                          <video
                                            src={rep.attachment_url}
                                            controls
                                            className="max-h-64 w-full max-w-md rounded-xl border border-slate-700/80 bg-black"
                                          />
                                        )}

                                        {rep.attachment_type === "file" && (
                                          <a
                                            href={rep.attachment_url}
                                            target="_blank"
                                            rel="noopener noreferrer"
                                            className="inline-flex items-center gap-2.5 bg-slate-800/80 hover:bg-slate-800 border border-slate-700 rounded-xl px-3.5 py-2 text-xs text-cyan-400 transition"
                                          >
                                            <span>📎</span>
                                            <span className="font-medium text-slate-200 truncate max-w-[220px]">
                                              {rep.attachment_name ||
                                                t.downloadFile}
                                            </span>
                                            <span className="text-[10px] text-cyan-400 font-bold">
                                              ↗
                                            </span>
                                          </a>
                                        )}
                                      </div>
                                    )}
                                  </>
                                )}
                              </div>
                            );
                          })}
                        </div>
                      ) : (
                        <p className="text-xs text-slate-500">{t.noReplies}</p>
                      )}

                      {/* Pratonton Fail / Gambar / Video Sebelum Dihantar */}
                      {replyFile && (
                        <div className="flex items-center justify-between bg-[#141d31] border border-cyan-500/40 rounded-xl p-2.5 text-xs">
                          <div className="flex items-center gap-3 overflow-hidden">
                            {replyPreviewUrl &&
                            replyFile.type.startsWith("image/") ? (
                              <img
                                src={replyPreviewUrl}
                                alt="Preview"
                                className="w-10 h-10 rounded-lg object-cover shrink-0"
                              />
                            ) : replyPreviewUrl &&
                              replyFile.type.startsWith("video/") ? (
                              <video
                                src={replyPreviewUrl}
                                className="w-10 h-10 rounded-lg object-cover shrink-0"
                              />
                            ) : (
                              <span className="text-lg">📄</span>
                            )}
                            <div className="truncate">
                              <p className="text-slate-200 font-medium truncate">
                                {replyFile.name}
                              </p>
                              <p className="text-[10px] text-slate-400">
                                {(replyFile.size / 1024 / 1024).toFixed(2)} MB
                              </p>
                            </div>
                          </div>
                          <button
                            type="button"
                            onClick={clearSelectedFile}
                            className="text-slate-400 hover:text-rose-400 px-2 py-1 cursor-pointer font-bold"
                          >
                            ✕
                          </button>
                        </div>
                      )}

                      {/* Kotak Input Balas Komen + Butang Lampiran Media/Fail */}
                      <div className="flex items-center gap-2 pt-2">
                        <input
                          ref={fileInputRef}
                          type="file"
                          accept="image/*,video/*,.pdf,.doc,.docx,.ppt,.pptx,.xls,.xlsx,.zip,.txt"
                          onChange={handleFileSelect}
                          className="hidden"
                        />

                        <button
                          type="button"
                          onClick={() => fileInputRef.current?.click()}
                          title={t.attachTooltip}
                          className="bg-[#141d31] hover:bg-slate-800 border border-slate-700 text-slate-300 hover:text-cyan-400 p-2 rounded-xl text-sm transition cursor-pointer shrink-0"
                        >
                          📎
                        </button>

                        <input
                          type="text"
                          value={replyText}
                          onChange={(e) => setReplyText(e.target.value)}
                          onKeyDown={(e) =>
                            e.key === "Enter" && handleAddReply(post.id)
                          }
                          placeholder={t.replyPlaceholder}
                          className="flex-1 bg-[#141d31] border border-slate-700 rounded-xl px-3.5 py-2 text-xs text-white placeholder-slate-400 focus:outline-none focus:border-cyan-400"
                        />

                        <button
                          onClick={() => handleAddReply(post.id)}
                          disabled={
                            sendingReply || (!replyText.trim() && !replyFile)
                          }
                          className="bg-cyan-500 hover:bg-cyan-400 text-slate-950 font-bold px-4 py-2 rounded-xl text-xs transition cursor-pointer disabled:opacity-50 shrink-0"
                        >
                          {sendingReply ? "..." : t.sendBtn}
                        </button>
                      </div>
                    </div>
                  )}
                </div>
              );
            })
          )}
        </div>

        {/* Sidebar Info (Right 1 Column) */}
        <div className="space-y-4">
          <div className="bg-[#0f1626] border border-slate-800 p-5 rounded-2xl">
            <h4 className="text-sm font-bold text-white mb-4">
              {t.insightsTitle}
            </h4>
            <div className="space-y-3 text-xs">
              <div className="flex justify-between items-center">
                <span className="text-slate-400">{t.activeDiscussions}</span>
                <span className="font-bold text-white">{posts.length}</span>
              </div>
              <div className="flex justify-between items-center">
                <span className="text-slate-400">{t.verifiedSolutions}</span>
                <span className="font-bold text-emerald-400">
                  {posts.filter((p) => p.is_verified).length}
                </span>
              </div>
              <div className="flex justify-between items-center gap-2">
                <span className="text-slate-400 shrink-0">{t.loggedInAs}</span>
                <div className="flex items-center gap-1.5 truncate">
                  {currentUser?.avatar && (
                    <img
                      src={currentUser.avatar}
                      alt="Me"
                      className="w-4 h-4 rounded-full object-cover shrink-0"
                    />
                  )}
                  <span className="font-semibold text-cyan-400 truncate">
                    {currentUser?.name || t.guest} (
                    {formatRoleLabel(currentUser?.role)})
                  </span>
                </div>
              </div>
            </div>
          </div>

          {/* Trending Academic Tags (Dinamik dari Supabase) */}
          <div className="bg-[#0f1626] border border-slate-800 p-5 rounded-2xl">
            <div className="flex items-center justify-between mb-3">
              <h4 className="text-sm font-bold text-white">
                {t.trendingTitle}
              </h4>
              {searchQuery && (
                <button
                  onClick={() => setSearchQuery("")}
                  className="text-[11px] text-cyan-400 hover:underline cursor-pointer"
                >
                  {t.resetBtn}
                </button>
              )}
            </div>

            {trendingTags.length === 0 ? (
              <p className="text-xs text-slate-500">{t.noTags}</p>
            ) : (
              <div className="flex flex-wrap gap-1.5">
                {trendingTags.map(([tag, count]) => {
                  const isSelected =
                    searchQuery.toLowerCase().replace(/^#/, "") ===
                    tag.toLowerCase();
                  return (
                    <button
                      key={tag}
                      onClick={() => setSearchQuery(isSelected ? "" : tag)}
                      className={`text-[11px] px-2.5 py-1 rounded-md cursor-pointer transition flex items-center gap-1.5 ${
                        isSelected
                          ? "bg-cyan-500 text-slate-950 font-bold"
                          : "bg-slate-800 hover:bg-slate-700 text-slate-300"
                      }`}
                    >
                      <span>#{tag}</span>
                      <span
                        className={`text-[10px] ${
                          isSelected ? "text-slate-900" : "text-slate-500"
                        }`}
                      >
                        ({count})
                      </span>
                    </button>
                  );
                })}
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Modal Cipta Soalan Baharu */}
      {isModalOpen && (
        <div className="fixed inset-0 z-50 bg-black/70 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-[#0f1626] border border-slate-700 rounded-2xl w-full max-w-lg p-6 shadow-2xl">
            <div className="flex justify-between items-center mb-4">
              <h2 className="text-lg font-bold text-white">{t.modalTitle}</h2>
              <button
                onClick={() => setIsModalOpen(false)}
                className="text-slate-400 hover:text-white cursor-pointer"
              >
                ✕
              </button>
            </div>

            <form onSubmit={handleCreatePost} className="space-y-4 text-sm">
              <div>
                <label className="block text-xs font-semibold text-slate-300 mb-1">
                  {t.labelTitle}
                </label>
                <input
                  type="text"
                  required
                  value={newTitle}
                  onChange={(e) => setNewTitle(e.target.value)}
                  placeholder={t.placeholderTitle}
                  className="w-full bg-[#090e1a] border border-slate-700 rounded-xl px-3.5 py-2.5 text-white focus:outline-none focus:border-cyan-400"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-300 mb-1">
                  {t.labelDesc}
                </label>
                <textarea
                  required
                  rows={4}
                  value={newContent}
                  onChange={(e) => setNewContent(e.target.value)}
                  placeholder={t.placeholderDesc}
                  className="w-full bg-[#090e1a] border border-slate-700 rounded-xl px-3.5 py-2.5 text-white focus:outline-none focus:border-cyan-400"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-300 mb-1">
                  {t.labelNote}
                </label>
                <input
                  type="text"
                  value={newLinkedNote}
                  onChange={(e) => setNewLinkedNote(e.target.value)}
                  placeholder={t.placeholderNote}
                  className="w-full bg-[#090e1a] border border-slate-700 rounded-xl px-3.5 py-2 text-white focus:outline-none focus:border-cyan-400"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-300 mb-1">
                  {t.labelTags}
                </label>
                <input
                  type="text"
                  value={newTags}
                  onChange={(e) => setNewTags(e.target.value)}
                  placeholder={t.placeholderTags}
                  className="w-full bg-[#090e1a] border border-slate-700 rounded-xl px-3.5 py-2 text-white focus:outline-none focus:border-cyan-400"
                />
              </div>

              <div className="flex justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setIsModalOpen(false)}
                  className="px-4 py-2 rounded-xl bg-slate-800 text-slate-300 text-xs font-semibold hover:bg-slate-700 cursor-pointer"
                >
                  {t.cancelBtn}
                </button>
                <button
                  type="submit"
                  disabled={submitting}
                  className="px-5 py-2 rounded-xl bg-cyan-500 hover:bg-cyan-400 text-slate-950 text-xs font-bold cursor-pointer disabled:opacity-50"
                >
                  {submitting ? t.submittingBtn : t.submitBtn}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
