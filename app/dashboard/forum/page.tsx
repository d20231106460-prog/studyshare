"use client";

import { useState, useEffect, useRef } from "react";
import Link from "next/link";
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
  likes?: number;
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

interface ShareTarget {
  postId: string;
  authorName: string;
  authorRole: string;
  title: string;
  text: string;
  url: string;
}

const QUICK_EMOJIS = [
  "😀",
  "😂",
  "🥹",
  "😍",
  "🤔",
  "😭",
  "😅",
  "🤯",
  "👍",
  "👎",
  "👏",
  "🙌",
  "💪",
  "🙏",
  "❤️",
  "🔥",
  "✨",
  "💯",
  "🎉",
  "📚",
  "💡",
  "😩",
  "😮‍💨",
  "🫡",
];

export default function ForumPage() {
  const { language } = useSettings();
  const [posts, setPosts] = useState<Post[]>([]);
  const [profilesMap, setProfilesMap] = useState<Record<string, ProfileInfo>>(
    {},
  );
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedFilter, setSelectedFilter] = useState("All");
  const [openMenuPostId, setOpenMenuPostId] = useState<string | null>(null);

  // State untuk 1 user = 1 like & simpanan (post + comment)
  const [likedPostIds, setLikedPostIds] = useState<string[]>([]);
  const [likedReplyIds, setLikedReplyIds] = useState<string[]>([]);
  const [savedPostIds, setSavedPostIds] = useState<string[]>([]);
  const [savedReplyIds, setSavedReplyIds] = useState<string[]>([]);

  // State untuk Modal Share gaya Threads
  const [shareTarget, setShareTarget] = useState<ShareTarget | null>(null);
  const [shareFeedback, setShareFeedback] = useState<string | null>(null);
  const [generatingImage, setGeneratingImage] = useState(false);

  const t = {
    ms: {
      pageTitle: "Forum Perbincangan",
      badge: "Komuniti & Soal Jawab Akademik",
      subtitle:
        "Tanya soalan, bincang topik kuliah, dan dapatkan jawapan yang disahkan daripada rakan & pensyarah.",
      askBtn: "Tanya Soalan",
      tabAll: "Semua",
      tabUnanswered: "Belum Terjawab",
      tabVerified: "Disahkan Pensyarah",
      tabLecturer: "Oleh Pensyarah",
      tabSaved: "Disimpan",
      searchPlaceholder: "Cari perbincangan, soalan, #tags...",
      loadingText: "Memuatkan perbincangan...",
      emptyTitle: "Tiada perbincangan ditemui",
      emptyDesc: "Cuba padam carian/penapis atau mulakan perbincangan baharu!",
      emptySavedTitle: "Tiada simpanan lagi",
      emptySavedDesc:
        "Tekan ikon Save pada mana-mana post atau komen untuk rujukan kemudian.",
      savedRepliesHeading: "Komen Disimpan",
      viewThreadBtn: "Lihat Perbincangan →",
      showAllBtn: "Papar Semua",
      verifiedSolution: "✓ Disahkan",
      authorBadge: "Author",
      linkedNote: "Nota:",
      copyLink: "Salin pautan",
      linkCopied: "Pautan berjaya disalin!",
      embedCopied: "Kod embed berjaya disalin!",
      imageCopied: "Gambar disalin ke clipboard!",
      imageDownloaded: "Gambar berjaya dimuat turun!",
      shareTitle: "Kongsi",
      shareSocialHint: "Pautan disalin! Tampal (paste) di aplikasi tersebut.",
      saveTooltip: "Simpan",
      savedTooltip: "Disimpan",
      noReplies: "Belum ada balasan lagi. Jadilah yang pertama membalas!",
      replyPlaceholder: "Balas kepada",
      attachTooltip: "Lampirkan gambar, video, atau fail",
      emojiTooltip: "Tambah emoji",
      downloadFile: "Muat Turun Fail",
      sendBtn: "Hantar",
      editBtn: "Edit",
      deleteBtn: "Padam",
      saveEditBtn: "Kemaskini",
      cancelEditBtn: "Batal",
      removeAttachmentBtn: "Buang Lampiran",
      replaceAttachmentBtn: "Ganti Fail",
      confirmDeleteReply: "Adakah anda pasti mahu memadam balasan ini?",
      confirmDeletePost: "Adakah anda pasti mahu memadam pertanyaan ini?",
      editPostModalTitle: "Edit Pertanyaan",
      updatingBtn: "Mengemaskini...",
      updatePostBtn: "Kemaskini Soalan",
      insightsTitle: "Statistik Forum",
      activeDiscussions: "Perbincangan Aktif",
      verifiedSolutions: "Penyelesaian Disahkan",
      loggedInAs: "Log masuk sebagai",
      guest: "Tetamu",
      studentRole: "Pelajar",
      lecturerRole: "Pensyarah",
      trendingTitle: "Tag Popular",
      resetBtn: "Set Semula",
      noTags: "Belum ada hashtags.",
      modalTitle: "Tanya Soalan Baharu",
      labelTitle: "Tajuk Soalan *",
      placeholderTitle: "Tulis soalan anda di sini...",
      labelDesc: "Penerangan *",
      placeholderDesc: "Terangkan soalan anda dengan jelas...",
      labelNote: "Pautan Nota Berkaitan (Pilihan)",
      placeholderNote: "Masukkan tajuk nota berkaitan (jika ada)",
      labelTags: "Hashtags (Pisahkan dengan koma)",
      placeholderTags: "cth., exam, tugasan, tips",
      cancelBtn: "Batal",
      submittingBtn: "Menghantar...",
      submitBtn: "Hantar Soalan",
      alertPostFail: "Gagal menghantar soalan: ",
      alertUpdatePostFail: "Gagal mengemas kini soalan: ",
      alertDeletePostFail: "Gagal memadam soalan: ",
      alertReplyFail: "Gagal membalas: ",
      alertUploadFail: "Gagal memuat naik lampiran: ",
      alertUpdateReplyFail: "Gagal mengemas kini balasan: ",
      alertDeleteReplyFail: "Gagal memadam balasan: ",
      alertLoginLike: "Sila log masuk untuk menyukai.",
      alertLoginSave: "Sila log masuk untuk menyimpan.",
      alertSavePostFail: "Gagal simpan post: ",
      alertSaveReplyFail: "Gagal simpan komen: ",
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
      tabSaved: "Saved",
      searchPlaceholder: "Search discussion, questions, #tags...",
      loadingText: "Loading discussions...",
      emptyTitle: "No discussions found",
      emptyDesc: "Try clearing your search/filters or start a new discussion!",
      emptySavedTitle: "No saved items yet",
      emptySavedDesc:
        "Tap the Save icon on any post or comment to keep it for later.",
      savedRepliesHeading: "Saved Comments",
      viewThreadBtn: "View Thread →",
      showAllBtn: "Show All Threads",
      verifiedSolution: "✓ Verified",
      authorBadge: "Author",
      linkedNote: "Note:",
      copyLink: "Copy link",
      linkCopied: "Link copied!",
      embedCopied: "Embed code copied!",
      imageCopied: "Image copied to clipboard!",
      imageDownloaded: "Image downloaded!",
      shareTitle: "Share",
      shareSocialHint: "Link copied! Paste it in the app.",
      saveTooltip: "Save",
      savedTooltip: "Saved",
      noReplies: "No replies yet. Be the first to reply!",
      replyPlaceholder: "Reply to",
      attachTooltip: "Attach image, video, or file",
      emojiTooltip: "Add emoji",
      downloadFile: "Download File",
      sendBtn: "Reply",
      editBtn: "Edit",
      deleteBtn: "Delete",
      saveEditBtn: "Update",
      cancelEditBtn: "Cancel",
      removeAttachmentBtn: "Remove Attachment",
      replaceAttachmentBtn: "Replace File",
      confirmDeleteReply: "Are you sure you want to delete this reply?",
      confirmDeletePost: "Are you sure you want to delete this question?",
      editPostModalTitle: "Edit Question",
      updatingBtn: "Updating...",
      updatePostBtn: "Update Question",
      insightsTitle: "Forum Insights",
      activeDiscussions: "Active Discussions",
      verifiedSolutions: "Verified Solutions",
      loggedInAs: "Logged in as",
      guest: "Guest",
      studentRole: "Student",
      lecturerRole: "Lecturer",
      trendingTitle: "Trending Tags",
      resetBtn: "Reset",
      noTags: "No hashtags yet.",
      modalTitle: "Ask a New Question",
      labelTitle: "Question Title *",
      placeholderTitle: "Enter your question here...",
      labelDesc: "Description *",
      placeholderDesc: "Describe your question clearly...",
      labelNote: "Linked Note (Optional)",
      placeholderNote: "Enter related note title (if any)",
      labelTags: "Hashtags (Comma separated)",
      placeholderTags: "e.g., exam, assignment, tips",
      cancelBtn: "Cancel",
      submittingBtn: "Submitting...",
      submitBtn: "Submit Question",
      alertPostFail: "Failed to submit question: ",
      alertUpdatePostFail: "Failed to update question: ",
      alertDeletePostFail: "Failed to delete question: ",
      alertReplyFail: "Failed to post reply: ",
      alertUploadFail: "Failed to upload attachment: ",
      alertUpdateReplyFail: "Failed to update reply: ",
      alertDeleteReplyFail: "Failed to delete reply: ",
      alertLoginLike: "Please log in to like.",
      alertLoginSave: "Please log in to save.",
      alertSavePostFail: "Failed to save post: ",
      alertSaveReplyFail: "Failed to save comment: ",
    },
  }[language];

  const [currentUser, setCurrentUser] = useState<{
    id: string;
    name: string;
    role: string;
    avatar: string | null;
  } | null>(null);

  // Modal Ask Question state
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [newTitle, setNewTitle] = useState("");
  const [newContent, setNewContent] = useState("");
  const [newLinkedNote, setNewLinkedNote] = useState("");
  const [newTags, setNewTags] = useState("");
  const [submitting, setSubmitting] = useState(false);

  // Modal Edit Post state
  const [editingPost, setEditingPost] = useState<Post | null>(null);
  const [editPostTitle, setEditPostTitle] = useState("");
  const [editPostContent, setEditPostContent] = useState("");
  const [editPostLinkedNote, setEditPostLinkedNote] = useState("");
  const [editPostTags, setEditPostTags] = useState("");
  const [updatingPost, setUpdatingPost] = useState(false);

  // Thread & reply state
  const [activePostId, setActivePostId] = useState<string | null>(null);
  const [replyText, setReplyText] = useState("");
  const [replyFile, setReplyFile] = useState<File | null>(null);
  const [replyPreviewUrl, setReplyPreviewUrl] = useState<string | null>(null);
  const [sendingReply, setSendingReply] = useState(false);
  const [showEmojiPicker, setShowEmojiPicker] = useState(false);
  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const replyInputRef = useRef<HTMLTextAreaElement | null>(null);

  // Edit reply state
  const [editingReplyId, setEditingReplyId] = useState<string | null>(null);
  const [editReplyText, setEditReplyText] = useState("");
  const [editKeepAttachment, setEditKeepAttachment] = useState(true);
  const [editNewFile, setEditNewFile] = useState<File | null>(null);
  const [updatingReply, setUpdatingReply] = useState(false);
  const editFileInputRef = useRef<HTMLInputElement | null>(null);

  const formatRoleLabel = (role?: string) => {
    if (role?.toLowerCase() === "lecturer") return t.lecturerRole;
    return t.studentRole;
  };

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
          role: profile?.role || user.user_metadata?.role || "student",
          avatar: profile?.avatar_url || user.user_metadata?.avatar_url || null,
        });

        const [postLikesRes, replyLikesRes, savedPostsRes, savedRepliesRes] =
          await Promise.all([
            supabase
              .from("forum_post_likes")
              .select("post_id")
              .eq("user_id", user.id),
            supabase
              .from("forum_reply_likes")
              .select("reply_id")
              .eq("user_id", user.id),
            supabase
              .from("forum_saved_posts")
              .select("post_id")
              .eq("user_id", user.id),
            supabase
              .from("forum_saved_replies")
              .select("reply_id")
              .eq("user_id", user.id),
          ]);

        if (postLikesRes.data) {
          setLikedPostIds(postLikesRes.data.map((i: any) => i.post_id));
        }
        if (replyLikesRes.data) {
          setLikedReplyIds(replyLikesRes.data.map((i: any) => i.reply_id));
        }
        if (savedPostsRes.data) {
          setSavedPostIds(savedPostsRes.data.map((i: any) => i.post_id));
        }
        if (savedRepliesRes.data) {
          setSavedReplyIds(savedRepliesRes.data.map((i: any) => i.reply_id));
        }
      }
    };
    fetchUser();
    fetchPosts();
  }, []);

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
      role: prof?.role || fallbackRole || "student",
    };
  };

  const formatTimeAgo = (dateStr: string) => {
    const diffSec = Math.floor(
      (Date.now() - new Date(dateStr).getTime()) / 1000,
    );
    if (diffSec < 60) return language === "ms" ? "baru tadi" : "now";
    const diffMin = Math.floor(diffSec / 60);
    if (diffMin < 60) return `${diffMin}m`;
    const diffHr = Math.floor(diffMin / 60);
    if (diffHr < 24) return `${diffHr}h`;
    const diffDay = Math.floor(diffHr / 24);
    return `${diffDay}d`;
  };

  const uploadAttachmentFile = async (file: File) => {
    const fileExt = file.name.split(".").pop();
    const uniqueName = `${Date.now()}_${Math.random().toString(36).substring(2, 8)}.${fileExt}`;
    const filePath = `replies/${uniqueName}`;

    const { error: uploadError } = await supabase.storage
      .from("forum-attachments")
      .upload(filePath, file);

    if (uploadError) throw uploadError;

    const { data: urlData } = supabase.storage
      .from("forum-attachments")
      .getPublicUrl(filePath);

    let type: "image" | "video" | "file" = "file";
    if (file.type.startsWith("image/")) type = "image";
    else if (file.type.startsWith("video/")) type = "video";

    return { url: urlData.publicUrl, type, name: file.name };
  };

  const handleCreatePost = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newTitle.trim() || !newContent.trim()) return;
    setSubmitting(true);

    const tagsArray = newTags
      .split(",")
      .map((tag) => tag.trim().replace(/^#/, ""))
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

  // ================= EDIT, UPDATE & DELETE POST =================
  const startEditingPost = (post: Post) => {
    setEditingPost(post);
    setEditPostTitle(post.title);
    setEditPostContent(post.content);
    setEditPostLinkedNote(post.linked_note || "");
    setEditPostTags(post.tags ? post.tags.join(", ") : "");
    setOpenMenuPostId(null);
  };

  const handleUpdatePost = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingPost || !editPostTitle.trim() || !editPostContent.trim())
      return;
    setUpdatingPost(true);

    const tagsArray = editPostTags
      .split(",")
      .map((tag) => tag.trim().replace(/^#/, ""))
      .filter(Boolean);

    const { error } = await supabase
      .from("forum_posts")
      .update({
        title: editPostTitle.trim(),
        content: editPostContent.trim(),
        linked_note: editPostLinkedNote.trim() || null,
        tags: tagsArray,
      })
      .eq("id", editingPost.id);

    if (!error) {
      setEditingPost(null);
      await fetchPosts();
    } else {
      console.error("Update post error:", error);
      alert(t.alertUpdatePostFail + error.message);
    }
    setUpdatingPost(false);
  };

  const handleDeletePost = async (postId: string) => {
    setOpenMenuPostId(null);
    if (!window.confirm(t.confirmDeletePost)) return;

    const { error } = await supabase
      .from("forum_posts")
      .delete()
      .eq("id", postId);

    if (error) {
      console.error("Delete post error:", error);
      alert(t.alertDeletePostFail + error.message);
      return;
    }

    setPosts((prev) => prev.filter((p) => p.id !== postId));
    setSavedPostIds((prev) => prev.filter((id) => id !== postId));
    if (activePostId === postId) setActivePostId(null);
  };

  // Toggle Like / Unlike (1 user = 1 like) untuk POST
  const handleUpvote = async (post: Post) => {
    if (!currentUser) {
      alert(t.alertLoginLike);
      return;
    }

    const alreadyLiked = likedPostIds.includes(post.id);
    const updatedVotes = alreadyLiked
      ? Math.max(0, post.upvotes - 1)
      : post.upvotes + 1;

    setLikedPostIds((prev) =>
      alreadyLiked ? prev.filter((id) => id !== post.id) : [...prev, post.id],
    );
    setPosts((prev) =>
      prev.map((p) => (p.id === post.id ? { ...p, upvotes: updatedVotes } : p)),
    );

    if (alreadyLiked) {
      await supabase
        .from("forum_post_likes")
        .delete()
        .eq("post_id", post.id)
        .eq("user_id", currentUser.id);
    } else {
      await supabase
        .from("forum_post_likes")
        .insert([{ post_id: post.id, user_id: currentUser.id }]);
    }

    await supabase
      .from("forum_posts")
      .update({ upvotes: updatedVotes })
      .eq("id", post.id);
  };

  // Toggle Like / Unlike (1 user = 1 like) untuk REPLY
  const handleLikeReply = async (postId: string, reply: Reply) => {
    if (!currentUser) {
      alert(t.alertLoginLike);
      return;
    }

    const alreadyLiked = likedReplyIds.includes(reply.id);
    const updatedLikes = alreadyLiked
      ? Math.max(0, (reply.likes || 0) - 1)
      : (reply.likes || 0) + 1;

    setLikedReplyIds((prev) =>
      alreadyLiked ? prev.filter((id) => id !== reply.id) : [...prev, reply.id],
    );
    setPosts((prev) =>
      prev.map((p) => {
        if (p.id !== postId) return p;
        return {
          ...p,
          forum_replies: p.forum_replies?.map((r) =>
            r.id === reply.id ? { ...r, likes: updatedLikes } : r,
          ),
        };
      }),
    );

    if (alreadyLiked) {
      await supabase
        .from("forum_reply_likes")
        .delete()
        .eq("reply_id", reply.id)
        .eq("user_id", currentUser.id);
    } else {
      await supabase
        .from("forum_reply_likes")
        .insert([{ reply_id: reply.id, user_id: currentUser.id }]);
    }

    await supabase
      .from("forum_replies")
      .update({ likes: updatedLikes })
      .eq("id", reply.id);
  };

  // Toggle Save / Unsave POST ke Supabase
  const toggleSavePost = async (postId: string) => {
    if (!currentUser) {
      alert(t.alertLoginSave);
      return;
    }

    const alreadySaved = savedPostIds.includes(postId);
    setSavedPostIds((prev) =>
      alreadySaved ? prev.filter((id) => id !== postId) : [...prev, postId],
    );

    const { error } = alreadySaved
      ? await supabase
          .from("forum_saved_posts")
          .delete()
          .eq("post_id", postId)
          .eq("user_id", currentUser.id)
      : await supabase
          .from("forum_saved_posts")
          .insert([{ post_id: postId, user_id: currentUser.id }]);

    if (error) {
      console.error("Save post error:", error);
      alert(t.alertSavePostFail + error.message);
      setSavedPostIds((prev) =>
        alreadySaved ? [...prev, postId] : prev.filter((id) => id !== postId),
      );
    }
  };

  // Toggle Save / Unsave REPLY/COMMENT ke Supabase
  const toggleSaveReply = async (postId: string, replyId: string) => {
    if (!currentUser) {
      alert(t.alertLoginSave);
      return;
    }

    const alreadySaved = savedReplyIds.includes(replyId);
    setSavedReplyIds((prev) =>
      alreadySaved ? prev.filter((id) => id !== replyId) : [...prev, replyId],
    );

    const { error } = alreadySaved
      ? await supabase
          .from("forum_saved_replies")
          .delete()
          .eq("reply_id", replyId)
          .eq("user_id", currentUser.id)
      : await supabase
          .from("forum_saved_replies")
          .insert([
            { reply_id: replyId, post_id: postId, user_id: currentUser.id },
          ]);

    if (error) {
      console.error("Save reply error:", error);
      alert(t.alertSaveReplyFail + error.message);
      setSavedReplyIds((prev) =>
        alreadySaved ? [...prev, replyId] : prev.filter((id) => id !== replyId),
      );
    }
  };

  // ================= FUNGSI SHARE ALA THREADS =================
  const openShareModal = (post: Post, reply?: Reply) => {
    const baseUrl = `${window.location.origin}${window.location.pathname}`;
    const url = reply
      ? `${baseUrl}#reply-${reply.id}`
      : `${baseUrl}#post-${post.id}`;

    const postAuthor = getAuthorDisplay(
      post.user_id,
      post.author_name,
      post.author_avatar,
      post.author_role,
    );
    const repAuthor = reply
      ? getAuthorDisplay(
          reply.user_id,
          reply.author_name,
          reply.author_avatar,
          reply.author_role,
        )
      : null;

    setShareFeedback(null);
    setOpenMenuPostId(null);
    setShareTarget({
      postId: post.id,
      authorName: repAuthor ? repAuthor.name : postAuthor.name,
      authorRole: formatRoleLabel(repAuthor ? repAuthor.role : postAuthor.role),
      title: post.title,
      text: reply ? reply.content : post.content,
      url,
    });
  };

  const showTempFeedback = (msg: string) => {
    setShareFeedback(msg);
    setTimeout(() => setShareFeedback(null), 2800);
  };

  const handleCopyShareLink = () => {
    if (!shareTarget) return;
    navigator.clipboard.writeText(shareTarget.url);
    showTempFeedback(t.linkCopied);
  };

  const handleCopyEmbedCode = () => {
    if (!shareTarget) return;
    const embedHtml = `<blockquote class="studyshare-embed"><p><strong>${shareTarget.title}</strong></p><p>${shareTarget.text.slice(0, 200)}</p><a href="${shareTarget.url}">— ${shareTarget.authorName} di StudyShare</a></blockquote>`;
    navigator.clipboard.writeText(embedHtml);
    showTempFeedback(t.embedCopied);
  };

  const handleCopyAsImage = async () => {
    if (!shareTarget) return;
    setGeneratingImage(true);
    try {
      const canvas = document.createElement("canvas");
      const width = 900;
      const height = 460;
      canvas.width = width;
      canvas.height = height;
      const ctx = canvas.getContext("2d");
      if (!ctx) return;

      ctx.fillStyle = "#0b1120";
      ctx.fillRect(0, 0, width, height);

      ctx.strokeStyle = "#1e293b";
      ctx.lineWidth = 3;
      ctx.fillStyle = "#0f172a";
      ctx.beginPath();
      ctx.roundRect(36, 36, width - 72, height - 72, 24);
      ctx.fill();
      ctx.stroke();

      ctx.fillStyle = "#22d3ee";
      ctx.font = "bold 20px sans-serif";
      ctx.fillText("StudyShare Forum", 72, 86);

      ctx.fillStyle = "#f8fafc";
      ctx.font = "bold 24px sans-serif";
      ctx.fillText(shareTarget.authorName, 72, 136);

      ctx.fillStyle = "#94a3b8";
      ctx.font = "16px sans-serif";
      ctx.fillText(shareTarget.authorRole, 72, 164);

      ctx.fillStyle = "#ffffff";
      ctx.font = "bold 26px sans-serif";
      const titleLine =
        shareTarget.title.length > 52
          ? shareTarget.title.slice(0, 52) + "..."
          : shareTarget.title;
      ctx.fillText(titleLine, 72, 218);

      ctx.fillStyle = "#cbd5e1";
      ctx.font = "20px sans-serif";
      const words = shareTarget.text.replace(/\n/g, " ").split(" ");
      let line = "";
      let y = 262;
      let lineCount = 0;
      for (let i = 0; i < words.length; i++) {
        const testLine = line + words[i] + " ";
        if (ctx.measureText(testLine).width > width - 144 && line.length > 0) {
          ctx.fillText(line.trim(), 72, y);
          line = words[i] + " ";
          y += 30;
          lineCount++;
          if (lineCount >= 4) break;
        } else {
          line = testLine;
        }
      }
      if (lineCount < 4 && line.trim()) {
        ctx.fillText(line.trim(), 72, y);
      }

      ctx.fillStyle = "#64748b";
      ctx.font = "15px sans-serif";
      ctx.fillText(shareTarget.url.slice(0, 68), 72, height - 64);

      canvas.toBlob(async (blob) => {
        if (!blob) return;
        try {
          await navigator.clipboard.write([
            new ClipboardItem({ "image/png": blob }),
          ]);
          showTempFeedback(t.imageCopied);
        } catch {
          const downloadUrl = URL.createObjectURL(blob);
          const a = document.createElement("a");
          a.href = downloadUrl;
          a.download = `studyshare-${shareTarget.postId.slice(0, 8)}.png`;
          a.click();
          URL.revokeObjectURL(downloadUrl);
          showTempFeedback(t.imageDownloaded);
        }
      }, "image/png");
    } finally {
      setGeneratingImage(false);
    }
  };

  const handleSharePlatform = (
    platform:
      | "whatsapp"
      | "telegram"
      | "facebook"
      | "instagram_story"
      | "instagram_msg"
      | "tiktok",
  ) => {
    if (!shareTarget) return;
    const shareMessage = `${shareTarget.title} — StudyShare\n${shareTarget.url}`;
    const encodedUrl = encodeURIComponent(shareTarget.url);
    const encodedText = encodeURIComponent(shareMessage);

    if (platform === "whatsapp") {
      window.open(`https://wa.me/?text=${encodedText}`, "_blank");
    } else if (platform === "telegram") {
      window.open(
        `https://t.me/share/url?url=${encodedUrl}&text=${encodeURIComponent(shareTarget.title)}`,
        "_blank",
      );
    } else if (platform === "facebook") {
      window.open(
        `https://www.facebook.com/sharer/sharer.php?u=${encodedUrl}`,
        "_blank",
      );
    } else if (platform === "instagram_story" || platform === "instagram_msg") {
      navigator.clipboard.writeText(shareTarget.url);
      showTempFeedback(t.shareSocialHint);
      window.open("https://www.instagram.com/", "_blank");
    } else if (platform === "tiktok") {
      navigator.clipboard.writeText(shareTarget.url);
      showTempFeedback(t.shareSocialHint);
      window.open("https://www.tiktok.com/", "_blank");
    }
  };

  const handleReplyToAuthor = (postId: string, authorName: string) => {
    setActivePostId(postId);
    setReplyText(`@${authorName} `);
    setTimeout(() => {
      replyInputRef.current?.focus();
    }, 50);
  };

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
      setShowEmojiPicker(false);
      clearSelectedFile();
      await fetchPosts();
    } else {
      alert(t.alertReplyFail + error.message);
    }
    setSendingReply(false);
  };

  const startEditingReply = (rep: Reply) => {
    setEditingReplyId(rep.id);
    setEditReplyText(rep.content || "");
    setEditKeepAttachment(true);
    setEditNewFile(null);
  };

  const handleUpdateReply = async (rep: Reply) => {
    if (
      !editReplyText.trim() &&
      !editNewFile &&
      (!rep.attachment_url || !editKeepAttachment)
    ) {
      return;
    }
    setUpdatingReply(true);

    const updatePayload: any = { content: editReplyText.trim() };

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

  const handleDeleteReply = async (postId: string, replyId: string) => {
    if (!window.confirm(t.confirmDeleteReply)) return;

    const { error } = await supabase
      .from("forum_replies")
      .delete()
      .eq("id", replyId);

    if (error) {
      alert(t.alertDeleteReplyFail + error.message);
      return;
    }

    setPosts((prev) =>
      prev.map((p) => {
        if (p.id !== postId) return p;
        return {
          ...p,
          forum_replies: p.forum_replies?.filter((r) => r.id !== replyId),
        };
      }),
    );
    setSavedReplyIds((prev) => prev.filter((id) => id !== replyId));
  };

  // ================= FILTERING & TAGS =================
  const allTagsCount: Record<string, number> = {};
  posts.forEach((p) => {
    p.tags?.forEach((tag) => {
      allTagsCount[tag] = (allTagsCount[tag] || 0) + 1;
    });
  });
  const trendingTags = Object.entries(allTagsCount)
    .sort((a, b) => b[1] - a[1])
    .slice(0, 8);

  const filteredPosts = posts.filter((post) => {
    const matchesSearch =
      !searchQuery.trim() ||
      post.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
      post.content.toLowerCase().includes(searchQuery.toLowerCase()) ||
      post.tags?.some((tg) =>
        tg.toLowerCase().includes(searchQuery.toLowerCase().replace(/^#/, "")),
      );

    if (!matchesSearch) return false;

    if (selectedFilter === "Unanswered") {
      return !post.forum_replies || post.forum_replies.length === 0;
    }
    if (selectedFilter === "Verified") {
      return post.is_verified;
    }
    if (selectedFilter === "Lecturer") {
      return post.author_role?.toLowerCase() === "lecturer";
    }
    if (selectedFilter === "Saved") {
      return savedPostIds.includes(post.id);
    }
    return true;
  });

  const savedRepliesList =
    selectedFilter === "Saved"
      ? posts.flatMap((p) =>
          (p.forum_replies || [])
            .filter((r) => savedReplyIds.includes(r.id))
            .map((r) => ({ post: p, reply: r })),
        )
      : [];

  const totalVerified = posts.filter((p) => p.is_verified).length;

  return (
    <div className="min-h-screen bg-[#060b16] text-white px-4 sm:px-6 lg:px-8 py-6">
      <div className="max-w-7xl mx-auto space-y-5">
        {/* Header */}
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
          <div className="space-y-1">
            <div className="flex flex-wrap items-center gap-3">
              <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight text-white">
                {t.pageTitle}
              </h1>
              <span className="text-[11px] font-semibold px-3 py-1 rounded-full bg-cyan-500/10 text-cyan-400 border border-cyan-500/20">
                {t.badge}
              </span>
            </div>
            <p className="text-xs sm:text-sm text-gray-400">{t.subtitle}</p>
          </div>

          <button
            onClick={() => setIsModalOpen(true)}
            className="shrink-0 px-5 py-2.5 rounded-full bg-[#22d3ee] hover:bg-[#38bdf8] text-slate-950 font-bold text-sm shadow-[0_0_20px_rgba(34,211,238,0.35)] transition-all cursor-pointer"
          >
            + {t.askBtn}
          </button>
        </div>

        {/* Bar Filter & Search */}
        <div className="bg-[#0b1222] border border-slate-800/80 rounded-2xl p-3 flex flex-col md:flex-row items-stretch md:items-center justify-between gap-3">
          <div className="flex flex-wrap items-center gap-2">
            {[
              { key: "All", label: t.tabAll },
              { key: "Unanswered", label: t.tabUnanswered },
              { key: "Verified", label: t.tabVerified },
              { key: "Lecturer", label: t.tabLecturer },
              { key: "Saved", label: t.tabSaved },
            ].map((tab) => (
              <button
                key={tab.key}
                onClick={() => setSelectedFilter(tab.key)}
                className={`px-4 py-1.5 rounded-full text-xs font-semibold transition-all cursor-pointer ${
                  selectedFilter === tab.key
                    ? "bg-white text-slate-950 shadow"
                    : "bg-[#11192c] border border-slate-800 text-gray-300 hover:text-white hover:border-slate-700"
                }`}
              >
                {tab.label}
              </button>
            ))}
          </div>

          <div className="relative w-full md:w-80">
            <svg
              className="w-4 h-4 text-gray-500 absolute left-3.5 top-1/2 -translate-y-1/2"
              fill="none"
              stroke="currentColor"
              viewBox="0 0 24 24"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth="2"
                d="M21 21l-4.35-4.35m0 0A7.5 7.5 0 104.5 4.5a7.5 7.5 0 0012.15 12.15z"
              />
            </svg>
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder={t.searchPlaceholder}
              className="w-full bg-[#080e1c] border border-slate-800 rounded-full pl-10 pr-4 py-2 text-xs text-white placeholder-gray-500 focus:outline-none focus:border-cyan-500/60"
            />
          </div>
        </div>

        {/* Badan Utama: 2 Kolum */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          {/* Kolum Kiri: Feed Perbincangan */}
          <div className="lg:col-span-8 bg-[#0b1222] border border-slate-800/80 rounded-2xl divide-y divide-slate-800/80">
            {loading ? (
              <div className="text-center py-14 text-gray-400 text-sm">
                {t.loadingText}
              </div>
            ) : filteredPosts.length === 0 && savedRepliesList.length === 0 ? (
              <div className="p-12 text-center space-y-2">
                <p className="text-base font-bold text-white">
                  {selectedFilter === "Saved"
                    ? t.emptySavedTitle
                    : t.emptyTitle}
                </p>
                <p className="text-xs text-gray-400">
                  {selectedFilter === "Saved" ? t.emptySavedDesc : t.emptyDesc}
                </p>
                {selectedFilter !== "All" && (
                  <button
                    onClick={() => {
                      setSelectedFilter("All");
                      setSearchQuery("");
                    }}
                    className="mt-2 px-4 py-1.5 rounded-full bg-slate-800 hover:bg-slate-700 text-xs text-cyan-400 font-semibold cursor-pointer"
                  >
                    {t.showAllBtn}
                  </button>
                )}
              </div>
            ) : (
              <>
                {filteredPosts.map((post) => {
                  const postAuthor = getAuthorDisplay(
                    post.user_id,
                    post.author_name,
                    post.author_avatar,
                    post.author_role,
                  );
                  const isPostLiked = likedPostIds.includes(post.id);
                  const isPostSaved = savedPostIds.includes(post.id);
                  const isOwner = currentUser?.id === post.user_id;
                  const isExpanded = activePostId === post.id;

                  return (
                    <article
                      id={`post-${post.id}`}
                      key={post.id}
                      className="p-5 sm:p-6"
                    >
                      <div className="flex gap-3.5">
                        {/* Avatar + Garis Menegak ala Threads */}
                        <div className="flex flex-col items-center shrink-0">
                          {postAuthor.avatar ? (
                            <img
                              src={postAuthor.avatar}
                              alt={postAuthor.name}
                              className="w-10 h-10 rounded-full object-cover border border-slate-700"
                            />
                          ) : (
                            <div className="w-10 h-10 rounded-full bg-cyan-500/20 text-cyan-400 flex items-center justify-center font-bold text-sm border border-cyan-500/30">
                              {postAuthor.name.charAt(0).toUpperCase()}
                            </div>
                          )}
                          <div className="w-[1.5px] flex-1 bg-slate-800 mt-2.5 min-h-[24px]" />
                        </div>

                        {/* Kandungan Utama */}
                        <div className="flex-1 min-w-0 space-y-2.5">
                          <div className="flex items-start justify-between gap-2">
                            <div className="flex flex-wrap items-center gap-2">
                              <span className="text-sm font-bold text-white">
                                {postAuthor.name}
                              </span>
                              <span
                                className={`text-[10px] font-semibold px-2 py-0.5 rounded-full ${
                                  postAuthor.role.toLowerCase() === "lecturer"
                                    ? "bg-amber-500/15 text-amber-400 border border-amber-500/30"
                                    : "bg-slate-800 text-gray-300"
                                }`}
                              >
                                {formatRoleLabel(postAuthor.role)}
                              </span>
                              <span className="text-[11px] text-gray-500">
                                {formatTimeAgo(post.created_at)}
                              </span>
                              {post.is_verified && (
                                <span className="text-[10px] font-semibold px-2 py-0.5 rounded-full bg-emerald-500/15 text-emerald-400 border border-emerald-500/30">
                                  {t.verifiedSolution}
                                </span>
                              )}
                            </div>

                            {/* Menu 3 Titik */}
                            <div className="relative">
                              <button
                                onClick={() =>
                                  setOpenMenuPostId(
                                    openMenuPostId === post.id ? null : post.id,
                                  )
                                }
                                className="p-1 rounded-lg text-gray-400 hover:text-white hover:bg-slate-800 cursor-pointer"
                              >
                                •••
                              </button>
                              {openMenuPostId === post.id && (
                                <div className="absolute right-0 mt-1 w-36 bg-[#0f172a] border border-slate-700 rounded-xl shadow-xl p-1 z-30">
                                  {isOwner && (
                                    <>
                                      <button
                                        onClick={() => startEditingPost(post)}
                                        className="w-full text-left px-3 py-1.5 text-xs text-cyan-400 hover:bg-slate-800 rounded-lg cursor-pointer"
                                      >
                                        {t.editBtn}
                                      </button>
                                      <button
                                        onClick={() =>
                                          handleDeletePost(post.id)
                                        }
                                        className="w-full text-left px-3 py-1.5 text-xs text-rose-400 hover:bg-slate-800 rounded-lg cursor-pointer"
                                      >
                                        {t.deleteBtn}
                                      </button>
                                    </>
                                  )}
                                  <button
                                    onClick={() => openShareModal(post)}
                                    className="w-full text-left px-3 py-1.5 text-xs text-gray-200 hover:bg-slate-800 rounded-lg cursor-pointer"
                                  >
                                    {t.shareTitle}
                                  </button>
                                </div>
                              )}
                            </div>
                          </div>

                          <div className="space-y-1">
                            <h2 className="text-[15px] sm:text-base font-bold text-white leading-snug">
                              {post.title}
                            </h2>
                            <p className="text-xs sm:text-sm text-gray-300 whitespace-pre-line leading-relaxed">
                              {post.content}
                            </p>
                          </div>

                          {post.linked_note && (
                            <div className="text-xs text-cyan-400 bg-cyan-500/10 border border-cyan-500/20 rounded-lg px-3 py-1 inline-flex items-center gap-1.5">
                              <span className="font-semibold">
                                {t.linkedNote}
                              </span>
                              <span>{post.linked_note}</span>
                            </div>
                          )}

                          {post.tags && post.tags.length > 0 && (
                            <div className="flex flex-wrap gap-2">
                              {post.tags.map((tag) => (
                                <button
                                  key={tag}
                                  onClick={() => setSearchQuery(tag)}
                                  className="text-xs text-cyan-400 hover:text-cyan-300 font-medium cursor-pointer"
                                >
                                  #{tag}
                                </button>
                              ))}
                            </div>
                          )}

                          {/* Ikon Interaksi (Outline) */}
                          <div className="flex items-center gap-5 pt-1 text-gray-400">
                            <button
                              onClick={() => handleUpvote(post)}
                              className={`flex items-center gap-1.5 text-xs transition-colors cursor-pointer ${
                                isPostLiked
                                  ? "text-rose-400 font-semibold"
                                  : "hover:text-white"
                              }`}
                            >
                              <svg
                                className="w-[18px] h-[18px]"
                                fill={isPostLiked ? "currentColor" : "none"}
                                stroke="currentColor"
                                strokeWidth="1.8"
                                viewBox="0 0 24 24"
                              >
                                <path
                                  strokeLinecap="round"
                                  strokeLinejoin="round"
                                  d="M21 8.25c0-2.485-2.099-4.5-4.688-4.5-1.935 0-3.597 1.126-4.312 2.733-.715-1.607-2.377-2.733-4.313-2.733C5.1 3.75 3 5.765 3 8.25c0 7.22 9 12 9 12s9-4.78 9-12z"
                                />
                              </svg>
                              <span>{post.upvotes || 0}</span>
                            </button>

                            <button
                              onClick={() => {
                                setActivePostId(isExpanded ? null : post.id);
                                setShowEmojiPicker(false);
                              }}
                              className="flex items-center gap-1.5 text-xs hover:text-white transition-colors cursor-pointer"
                            >
                              <svg
                                className="w-[18px] h-[18px]"
                                fill="none"
                                stroke="currentColor"
                                strokeWidth="1.8"
                                viewBox="0 0 24 24"
                              >
                                <path
                                  strokeLinecap="round"
                                  strokeLinejoin="round"
                                  d="M12 20.25c4.97 0 9-3.694 9-8.25s-4.03-8.25-9-8.25S3 7.444 3 12c0 2.104.859 4.023 2.273 5.48.432.447.74 1.04.586 1.641a4.483 4.483 0 01-.923 1.785A5.969 5.969 0 006 21c1.282 0 2.47-.402 3.445-1.087.81.22 1.668.337 2.555.337z"
                                />
                              </svg>
                              <span>{post.forum_replies?.length || 0}</span>
                            </button>

                            <button
                              onClick={() => openShareModal(post)}
                              className="hover:text-white transition-colors cursor-pointer"
                              title={t.shareTitle}
                            >
                              <svg
                                className="w-[18px] h-[18px]"
                                fill="none"
                                stroke="currentColor"
                                strokeWidth="1.8"
                                viewBox="0 0 24 24"
                              >
                                <path
                                  strokeLinecap="round"
                                  strokeLinejoin="round"
                                  d="M6 12L3.269 3.126A59.768 59.768 0 0121.485 12 59.77 59.77 0 013.27 20.876L5.999 12zm0 0h7.5"
                                />
                              </svg>
                            </button>

                            <button
                              onClick={() => toggleSavePost(post.id)}
                              title={
                                isPostSaved ? t.savedTooltip : t.saveTooltip
                              }
                              className={`transition-colors cursor-pointer ${
                                isPostSaved
                                  ? "text-amber-400"
                                  : "hover:text-white"
                              }`}
                            >
                              <svg
                                className="w-[18px] h-[18px]"
                                fill={isPostSaved ? "currentColor" : "none"}
                                stroke="currentColor"
                                strokeWidth="1.8"
                                viewBox="0 0 24 24"
                              >
                                <path
                                  strokeLinecap="round"
                                  strokeLinejoin="round"
                                  d="M17.593 3.322c1.1.128 1.907 1.077 1.907 2.185V21L12 17.25 4.5 21V5.507c0-1.108.806-2.057 1.907-2.185a48.507 48.507 0 0111.186 0z"
                                />
                              </svg>
                            </button>
                          </div>

                          {/* Bahagian Balasan (Thread) */}
                          {isExpanded && (
                            <div className="pt-3 space-y-4">
                              {(!post.forum_replies ||
                                post.forum_replies.length === 0) && (
                                <p className="text-xs text-gray-500">
                                  {t.noReplies}
                                </p>
                              )}

                              {post.forum_replies?.map((rep) => {
                                const repAuthor = getAuthorDisplay(
                                  rep.user_id,
                                  rep.author_name,
                                  rep.author_avatar,
                                  rep.author_role,
                                );
                                const isRepOwner =
                                  currentUser?.id === rep.user_id;
                                const isRepLiked = likedReplyIds.includes(
                                  rep.id,
                                );
                                const isRepSaved = savedReplyIds.includes(
                                  rep.id,
                                );

                                return (
                                  <div
                                    id={`reply-${rep.id}`}
                                    key={rep.id}
                                    className="flex gap-3 pl-2 border-l border-slate-800"
                                  >
                                    {repAuthor.avatar ? (
                                      <img
                                        src={repAuthor.avatar}
                                        alt={repAuthor.name}
                                        className="w-8 h-8 rounded-full object-cover shrink-0 border border-slate-700"
                                      />
                                    ) : (
                                      <div className="w-8 h-8 rounded-full bg-slate-800 text-cyan-400 flex items-center justify-center text-xs font-bold shrink-0">
                                        {repAuthor.name.charAt(0).toUpperCase()}
                                      </div>
                                    )}
                                    <div className="flex-1 min-w-0 space-y-1.5">
                                      <div className="flex items-center justify-between gap-2">
                                        <div className="flex flex-wrap items-center gap-2">
                                          <span className="text-xs font-bold text-white">
                                            {repAuthor.name}
                                          </span>
                                          {rep.user_id === post.user_id && (
                                            <span className="text-[10px] px-1.5 py-0.5 rounded bg-slate-800 text-gray-300">
                                              {t.authorBadge}
                                            </span>
                                          )}
                                          {rep.is_verified_answer && (
                                            <span className="text-[10px] px-1.5 py-0.5 rounded-full bg-emerald-500/15 text-emerald-400 border border-emerald-500/30">
                                              {t.verifiedSolution}
                                            </span>
                                          )}
                                          <span className="text-[10px] text-gray-500">
                                            {formatTimeAgo(rep.created_at)}
                                          </span>
                                        </div>

                                        {isRepOwner &&
                                          editingReplyId !== rep.id && (
                                            <div className="flex items-center gap-2.5 text-[11px]">
                                              <button
                                                onClick={() =>
                                                  startEditingReply(rep)
                                                }
                                                className="text-cyan-400 hover:underline cursor-pointer"
                                              >
                                                {t.editBtn}
                                              </button>
                                              <button
                                                onClick={() =>
                                                  handleDeleteReply(
                                                    post.id,
                                                    rep.id,
                                                  )
                                                }
                                                className="text-rose-400 hover:underline cursor-pointer"
                                              >
                                                {t.deleteBtn}
                                              </button>
                                            </div>
                                          )}
                                      </div>

                                      {editingReplyId === rep.id ? (
                                        <div className="space-y-2">
                                          <textarea
                                            rows={3}
                                            value={editReplyText}
                                            onChange={(e) =>
                                              setEditReplyText(e.target.value)
                                            }
                                            className="w-full rounded-xl bg-[#080e1c] border border-slate-700 p-2.5 text-xs text-white focus:outline-none focus:border-cyan-400"
                                          />
                                          <div className="flex flex-wrap items-center gap-2">
                                            {rep.attachment_url &&
                                              editKeepAttachment && (
                                                <button
                                                  type="button"
                                                  onClick={() =>
                                                    setEditKeepAttachment(false)
                                                  }
                                                  className="text-[11px] text-rose-400 hover:underline cursor-pointer"
                                                >
                                                  {t.removeAttachmentBtn}
                                                </button>
                                              )}
                                            <input
                                              ref={editFileInputRef}
                                              type="file"
                                              className="hidden"
                                              onChange={(e) =>
                                                setEditNewFile(
                                                  e.target.files?.[0] || null,
                                                )
                                              }
                                            />
                                            <button
                                              type="button"
                                              onClick={() =>
                                                editFileInputRef.current?.click()
                                              }
                                              className="text-[11px] text-gray-300 hover:text-white cursor-pointer"
                                            >
                                              {t.replaceAttachmentBtn}
                                            </button>
                                            <div className="ml-auto flex gap-2">
                                              <button
                                                type="button"
                                                onClick={() =>
                                                  setEditingReplyId(null)
                                                }
                                                className="px-3 py-1 rounded-lg bg-slate-800 text-xs text-gray-300 cursor-pointer"
                                              >
                                                {t.cancelEditBtn}
                                              </button>
                                              <button
                                                type="button"
                                                disabled={updatingReply}
                                                onClick={() =>
                                                  handleUpdateReply(rep)
                                                }
                                                className="px-3 py-1 rounded-lg bg-cyan-500 text-slate-950 font-bold text-xs cursor-pointer"
                                              >
                                                {updatingReply
                                                  ? t.updatingBtn
                                                  : t.saveEditBtn}
                                              </button>
                                            </div>
                                          </div>
                                        </div>
                                      ) : (
                                        <>
                                          <p className="text-xs sm:text-sm text-gray-300 whitespace-pre-line leading-relaxed">
                                            {rep.content}
                                          </p>

                                          {rep.attachment_url && (
                                            <div className="pt-1">
                                              {rep.attachment_type ===
                                              "image" ? (
                                                <img
                                                  src={rep.attachment_url}
                                                  alt={
                                                    rep.attachment_name || "img"
                                                  }
                                                  className="max-h-60 rounded-lg border border-slate-700"
                                                />
                                              ) : rep.attachment_type ===
                                                "video" ? (
                                                <video
                                                  src={rep.attachment_url}
                                                  controls
                                                  className="max-h-60 rounded-lg border border-slate-700"
                                                />
                                              ) : (
                                                <a
                                                  href={rep.attachment_url}
                                                  target="_blank"
                                                  rel="noreferrer"
                                                  className="inline-flex items-center gap-1.5 text-xs text-cyan-400 hover:underline"
                                                >
                                                  📎{" "}
                                                  {rep.attachment_name ||
                                                    t.downloadFile}
                                                </a>
                                              )}
                                            </div>
                                          )}

                                          <div className="flex items-center gap-4 pt-1 text-gray-400 text-[11px]">
                                            <button
                                              type="button"
                                              onClick={() =>
                                                handleLikeReply(post.id, rep)
                                              }
                                              className={`flex items-center gap-1.5 text-xs transition-colors cursor-pointer ${
                                                isRepLiked
                                                  ? "text-rose-400"
                                                  : "hover:text-rose-400"
                                              }`}
                                              title="Like"
                                            >
                                              <svg
                                                xmlns="http://www.w3.org/2000/svg"
                                                viewBox="0 0 24 24"
                                                fill={
                                                  isRepLiked
                                                    ? "currentColor"
                                                    : "none"
                                                }
                                                stroke="currentColor"
                                                strokeWidth={1.8}
                                                className="w-4 h-4"
                                              >
                                                <path
                                                  strokeLinecap="round"
                                                  strokeLinejoin="round"
                                                  d="M21 8.25c0-2.485-2.099-4.5-4.688-4.5-1.935 0-3.597 1.126-4.312 2.733-.715-1.607-2.377-2.733-4.313-2.733C5.1 3.75 3 5.765 3 8.25c0 7.22 9 12 9 12s9-4.78 9-12Z"
                                                />
                                              </svg>
                                              <span>{rep.likes || 0}</span>
                                            </button>
                                            <button
                                              type="button"
                                              onClick={() =>
                                                handleReplyToAuthor(
                                                  post.id,
                                                  repAuthor.name,
                                                )
                                              }
                                              className="flex items-center transition-colors cursor-pointer hover:text-cyan-400"
                                              title={t.sendBtn}
                                            >
                                              <svg
                                                xmlns="http://www.w3.org/2000/svg"
                                                viewBox="0 0 24 24"
                                                fill="none"
                                                stroke="currentColor"
                                                strokeWidth={1.8}
                                                className="w-4 h-4"
                                              >
                                                <path
                                                  strokeLinecap="round"
                                                  strokeLinejoin="round"
                                                  d="M12 20.25c4.97 0 9-3.694 9-8.25s-4.03-8.25-9-8.25S3 7.444 3 12c0 2.104.859 4.023 2.273 5.48.432.447.74 1.04.586 1.641a4.483 4.483 0 0 1-.923 1.785A5.969 5.969 0 0 0 6 21c1.282 0 2.47-.402 3.445-1.087.81.22 1.668.337 2.555.337Z"
                                                />
                                              </svg>
                                            </button>
                                            <button
                                              type="button"
                                              onClick={() =>
                                                openShareModal(post, rep)
                                              }
                                              className="flex items-center transition-colors cursor-pointer hover:text-cyan-400"
                                              title={t.shareTitle}
                                            >
                                              <svg
                                                xmlns="http://www.w3.org/2000/svg"
                                                viewBox="0 0 24 24"
                                                fill="none"
                                                stroke="currentColor"
                                                strokeWidth={1.8}
                                                className="w-4 h-4"
                                              >
                                                <path
                                                  strokeLinecap="round"
                                                  strokeLinejoin="round"
                                                  d="M6 12 3.269 3.125A59.769 59.769 0 0 1 21.485 12 59.768 59.768 0 0 1 3.27 20.875L5.999 12Zm0 0h7.5"
                                                />
                                              </svg>
                                            </button>
                                            <button
                                              type="button"
                                              onClick={() =>
                                                toggleSaveReply(post.id, rep.id)
                                              }
                                              className={`flex items-center transition-colors cursor-pointer ${
                                                isRepSaved
                                                  ? "text-amber-400"
                                                  : "hover:text-cyan-400"
                                              }`}
                                              title={
                                                isRepSaved
                                                  ? t.savedTooltip
                                                  : t.saveTooltip
                                              }
                                            >
                                              <svg
                                                xmlns="http://www.w3.org/2000/svg"
                                                viewBox="0 0 24 24"
                                                fill={
                                                  isRepSaved
                                                    ? "currentColor"
                                                    : "none"
                                                }
                                                stroke="currentColor"
                                                strokeWidth={1.8}
                                                className="w-4 h-4"
                                              >
                                                <path
                                                  strokeLinecap="round"
                                                  strokeLinejoin="round"
                                                  d="M17.593 3.322c1.1.128 1.907 1.077 1.907 2.185V21L12 17.25 4.5 21V5.507c0-1.108.806-2.057 1.907-2.185a48.507 48.507 0 0 1 11.186 0Z"
                                                />
                                              </svg>
                                            </button>
                                          </div>
                                        </>
                                      )}
                                    </div>
                                  </div>
                                );
                              })}

                              {/* Kotak Komen Lebih Besar + Emoji Picker */}
                              <div>
                                <div className="flex flex-col gap-2 rounded-2xl border border-slate-700/80 bg-[#080e1c] p-3 focus-within:border-cyan-500/60 transition-colors">
                                  <textarea
                                    ref={replyInputRef}
                                    rows={6}
                                    value={replyText}
                                    onChange={(e) =>
                                      setReplyText(e.target.value)
                                    }
                                    onKeyDown={(e) => {
                                      if (e.key === "Enter" && !e.shiftKey) {
                                        e.preventDefault();
                                        handleAddReply(post.id);
                                      }
                                    }}
                                    placeholder={`${t.replyPlaceholder} ${postAuthor.name}...`}
                                    className="w-full resize-none bg-transparent text-xs sm:text-sm text-white placeholder-slate-500 focus:outline-none leading-relaxed"
                                  />

                                  {replyFile && (
                                    <div className="flex items-center gap-2 text-xs text-cyan-400 bg-slate-900/90 px-3 py-1.5 rounded-lg">
                                      {replyPreviewUrl &&
                                        replyFile.type.startsWith("image/") && (
                                          <img
                                            src={replyPreviewUrl}
                                            alt="preview"
                                            className="h-8 w-8 rounded object-cover"
                                          />
                                        )}
                                      <span className="truncate flex-1">
                                        {replyFile.name}
                                      </span>
                                      <button
                                        type="button"
                                        onClick={clearSelectedFile}
                                        className="text-rose-400 hover:text-rose-300 cursor-pointer"
                                      >
                                        ✕
                                      </button>
                                    </div>
                                  )}

                                  <div className="flex items-center justify-between border-t border-slate-800/80 pt-2">
                                    <div className="flex items-center gap-1.5">
                                      <input
                                        ref={fileInputRef}
                                        type="file"
                                        className="hidden"
                                        onChange={handleFileSelect}
                                      />
                                      <button
                                        type="button"
                                        onClick={() =>
                                          fileInputRef.current?.click()
                                        }
                                        title={t.attachTooltip}
                                        className="p-1.5 rounded-lg text-slate-400 hover:text-white hover:bg-slate-800 transition-colors cursor-pointer"
                                      >
                                        <svg
                                          className="w-4 h-4"
                                          fill="none"
                                          stroke="currentColor"
                                          strokeWidth="1.8"
                                          viewBox="0 0 24 24"
                                        >
                                          <path
                                            strokeLinecap="round"
                                            strokeLinejoin="round"
                                            d="M18.375 12.739l-7.693 7.693a4.5 4.5 0 01-6.364-6.364l10.94-10.94A3 3 0 1119.5 7.372L8.552 18.32m.009-.01l-.01.01m5.699-9.941l-7.81 7.81a1.5 1.5 0 002.112 2.13"
                                          />
                                        </svg>
                                      </button>

                                      <button
                                        type="button"
                                        onClick={() =>
                                          setShowEmojiPicker((prev) => !prev)
                                        }
                                        title={t.emojiTooltip}
                                        className="p-1.5 rounded-lg text-slate-400 hover:text-white hover:bg-slate-800 transition-colors cursor-pointer text-base leading-none"
                                      >
                                        😊
                                      </button>
                                    </div>

                                    <button
                                      type="button"
                                      disabled={
                                        sendingReply ||
                                        (!replyText.trim() && !replyFile)
                                      }
                                      onClick={() => handleAddReply(post.id)}
                                      className="bg-cyan-400 hover:bg-cyan-300 text-slate-950 font-bold text-xs px-4 py-1.5 rounded-full transition disabled:opacity-40 cursor-pointer"
                                    >
                                      {sendingReply ? "..." : t.sendBtn}
                                    </button>
                                  </div>
                                </div>

                                {/* Kotak Emoji di bawah kotak komen (tidak terpotong) */}
                                {showEmojiPicker && (
                                  <div className="mt-2 w-full sm:w-72 rounded-xl border border-slate-700 bg-[#0f172a] p-2.5 shadow-2xl">
                                    <div className="grid grid-cols-6 gap-1.5">
                                      {QUICK_EMOJIS.map((emoji) => (
                                        <button
                                          key={emoji}
                                          type="button"
                                          onClick={() => {
                                            setReplyText(
                                              (prev) => prev + emoji,
                                            );
                                            setShowEmojiPicker(false);
                                          }}
                                          className="flex h-9 w-9 items-center justify-center rounded-lg text-lg hover:bg-slate-800 transition-colors cursor-pointer"
                                        >
                                          {emoji}
                                        </button>
                                      ))}
                                    </div>
                                  </div>
                                )}
                              </div>
                            </div>
                          )}
                        </div>
                      </div>
                    </article>
                  );
                })}

                {selectedFilter === "Saved" && savedRepliesList.length > 0 && (
                  <div className="p-5 sm:p-6 space-y-3">
                    <h3 className="text-sm font-bold text-white">
                      {t.savedRepliesHeading}
                    </h3>
                    {savedRepliesList.map(({ post, reply }) => (
                      <div
                        key={reply.id}
                        className="bg-[#080e1c] border border-slate-800 rounded-xl p-4 space-y-1.5"
                      >
                        <p className="text-[11px] text-cyan-400 font-semibold">
                          {post.title}
                        </p>
                        <p className="text-xs text-gray-300">{reply.content}</p>
                        <button
                          onClick={() => {
                            setSelectedFilter("All");
                            setActivePostId(post.id);
                          }}
                          className="text-[11px] text-cyan-400 hover:underline cursor-pointer"
                        >
                          {t.viewThreadBtn}
                        </button>
                      </div>
                    ))}
                  </div>
                )}
              </>
            )}
          </div>

          {/* Kolum Kanan: Forum Insights & Trending Tags */}
          <aside className="lg:col-span-4 space-y-5">
            <div className="bg-[#0b1222] border border-slate-800/80 rounded-2xl p-5 space-y-4">
              <h3 className="text-sm font-bold text-white">
                {t.insightsTitle}
              </h3>
              <div className="space-y-2.5 text-xs">
                <div className="flex items-center justify-between">
                  <span className="text-gray-400">{t.activeDiscussions}</span>
                  <span className="font-bold text-white">{posts.length}</span>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-gray-400">{t.verifiedSolutions}</span>
                  <span className="font-bold text-emerald-400">
                    {totalVerified}
                  </span>
                </div>
                <div className="flex items-center justify-between pt-2.5 border-t border-slate-800/80">
                  <span className="text-gray-400">{t.loggedInAs}</span>
                  <span className="font-semibold text-cyan-400">
                    {currentUser?.name || t.guest}
                  </span>
                </div>
              </div>
            </div>

            <div className="bg-[#0b1222] border border-slate-800/80 rounded-2xl p-5 space-y-3">
              <div className="flex items-center justify-between">
                <h3 className="text-sm font-bold text-white">
                  {t.trendingTitle}
                </h3>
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
                <p className="text-xs text-gray-500">{t.noTags}</p>
              ) : (
                <div className="flex flex-wrap gap-2">
                  {trendingTags.map(([tag, count]) => (
                    <button
                      key={tag}
                      onClick={() => setSearchQuery(tag)}
                      className="text-xs px-3 py-1 rounded-full bg-[#11192c] border border-slate-800 hover:border-cyan-500/50 text-cyan-300 transition-colors cursor-pointer"
                    >
                      #{tag}{" "}
                      <span className="text-gray-500 ml-0.5">({count})</span>
                    </button>
                  ))}
                </div>
              )}
            </div>
          </aside>
        </div>
      </div>

      {/* Modal: Ask a New Question */}
      {isModalOpen && (
        <div className="fixed inset-0 z-50 bg-black/70 flex items-center justify-center p-4">
          <form
            onSubmit={handleCreatePost}
            className="w-full max-w-lg bg-[#0c1427] border border-slate-800 rounded-2xl p-6 space-y-4"
          >
            <h2 className="text-lg font-bold text-white">{t.modalTitle}</h2>
            <div className="space-y-1">
              <label className="text-xs font-semibold text-gray-300">
                {t.labelTitle}
              </label>
              <input
                type="text"
                required
                value={newTitle}
                onChange={(e) => setNewTitle(e.target.value)}
                placeholder={t.placeholderTitle}
                className="w-full bg-[#080d1a] border border-slate-700 rounded-xl px-3.5 py-2.5 text-sm text-white placeholder-gray-500 focus:outline-none focus:border-cyan-400"
              />
            </div>
            <div className="space-y-1">
              <label className="text-xs font-semibold text-gray-300">
                {t.labelDesc}
              </label>
              <textarea
                rows={4}
                required
                value={newContent}
                onChange={(e) => setNewContent(e.target.value)}
                placeholder={t.placeholderDesc}
                className="w-full bg-[#080d1a] border border-slate-700 rounded-xl px-3.5 py-2.5 text-sm text-white placeholder-gray-500 focus:outline-none focus:border-cyan-400"
              />
            </div>
            <div className="space-y-1">
              <label className="text-xs font-semibold text-gray-300">
                {t.labelNote}
              </label>
              <input
                type="text"
                value={newLinkedNote}
                onChange={(e) => setNewLinkedNote(e.target.value)}
                placeholder={t.placeholderNote}
                className="w-full bg-[#080d1a] border border-slate-700 rounded-xl px-3.5 py-2.5 text-sm text-white placeholder-gray-500 focus:outline-none focus:border-cyan-400"
              />
            </div>
            <div className="space-y-1">
              <label className="text-xs font-semibold text-gray-300">
                {t.labelTags}
              </label>
              <input
                type="text"
                value={newTags}
                onChange={(e) => setNewTags(e.target.value)}
                placeholder={t.placeholderTags}
                className="w-full bg-[#080d1a] border border-slate-700 rounded-xl px-3.5 py-2.5 text-sm text-white placeholder-gray-500 focus:outline-none focus:border-cyan-400"
              />
            </div>
            <div className="flex justify-end gap-3 pt-2">
              <button
                type="button"
                onClick={() => setIsModalOpen(false)}
                className="px-4 py-2 rounded-full text-xs text-gray-300 hover:text-white cursor-pointer"
              >
                {t.cancelBtn}
              </button>
              <button
                type="submit"
                disabled={submitting}
                className="px-5 py-2 rounded-full bg-cyan-400 hover:bg-cyan-300 disabled:opacity-50 text-slate-950 font-bold text-xs cursor-pointer"
              >
                {submitting ? t.submittingBtn : t.submitBtn}
              </button>
            </div>
          </form>
        </div>
      )}

      {/* Modal: Edit Post */}
      {editingPost && (
        <div className="fixed inset-0 z-50 bg-black/70 flex items-center justify-center p-4">
          <form
            onSubmit={handleUpdatePost}
            className="w-full max-w-lg bg-[#0c1427] border border-slate-800 rounded-2xl p-6 space-y-4"
          >
            <h2 className="text-lg font-bold text-white">
              {t.editPostModalTitle}
            </h2>
            <input
              type="text"
              required
              value={editPostTitle}
              onChange={(e) => setEditPostTitle(e.target.value)}
              className="w-full bg-[#080d1a] border border-slate-700 rounded-xl px-3.5 py-2.5 text-sm text-white"
            />
            <textarea
              rows={4}
              required
              value={editPostContent}
              onChange={(e) => setEditPostContent(e.target.value)}
              className="w-full bg-[#080d1a] border border-slate-700 rounded-xl px-3.5 py-2.5 text-sm text-white"
            />
            <input
              type="text"
              value={editPostLinkedNote}
              onChange={(e) => setEditPostLinkedNote(e.target.value)}
              placeholder={t.placeholderNote}
              className="w-full bg-[#080d1a] border border-slate-700 rounded-xl px-3.5 py-2.5 text-sm text-white"
            />
            <input
              type="text"
              value={editPostTags}
              onChange={(e) => setEditPostTags(e.target.value)}
              placeholder={t.placeholderTags}
              className="w-full bg-[#080d1a] border border-slate-700 rounded-xl px-3.5 py-2.5 text-sm text-white"
            />
            <div className="flex justify-end gap-3 pt-2">
              <button
                type="button"
                onClick={() => setEditingPost(null)}
                className="px-4 py-2 rounded-full text-xs text-gray-300 cursor-pointer"
              >
                {t.cancelBtn}
              </button>
              <button
                type="submit"
                disabled={updatingPost}
                className="px-5 py-2 rounded-full bg-cyan-400 text-slate-950 font-bold text-xs cursor-pointer"
              >
                {updatingPost ? t.updatingBtn : t.updatePostBtn}
              </button>
            </div>
          </form>
        </div>
      )}

      {/* Modal: Share ala Threads */}
      {shareTarget && (
        <div
          className="fixed inset-0 z-50 bg-black/70 flex items-center justify-center p-4"
          onClick={() => setShareTarget(null)}
        >
          <div
            className="w-full max-w-md bg-[#0c1427] border border-slate-700 rounded-2xl p-5 space-y-4"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between">
              <h3 className="text-base font-bold text-white">{t.shareTitle}</h3>
              <button
                onClick={() => setShareTarget(null)}
                className="text-gray-400 hover:text-white cursor-pointer"
              >
                ✕
              </button>
            </div>

            {shareFeedback && (
              <p className="text-xs text-emerald-400 bg-emerald-500/10 border border-emerald-500/30 rounded-lg px-3 py-1.5">
                {shareFeedback}
              </p>
            )}

            <div className="grid grid-cols-2 gap-2 text-xs">
              <button
                onClick={handleCopyShareLink}
                className="px-3 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-white cursor-pointer"
              >
                🔗 {t.copyLink}
              </button>
              <button
                onClick={handleCopyEmbedCode}
                className="px-3 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-white cursor-pointer"
              >
                &lt;/&gt; Embed
              </button>
              <button
                onClick={handleCopyAsImage}
                disabled={generatingImage}
                className="col-span-2 px-3 py-2 rounded-xl bg-cyan-500/20 hover:bg-cyan-500/30 border border-cyan-500/40 text-cyan-300 cursor-pointer"
              >
                🖼️ Copy as Image
              </button>
              <button
                onClick={() => handleSharePlatform("whatsapp")}
                className="px-3 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 cursor-pointer"
              >
                WhatsApp
              </button>
              <button
                onClick={() => handleSharePlatform("telegram")}
                className="px-3 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 cursor-pointer"
              >
                Telegram
              </button>
              <button
                onClick={() => handleSharePlatform("instagram_msg")}
                className="px-3 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 cursor-pointer"
              >
                Instagram
              </button>
              <button
                onClick={() => handleSharePlatform("tiktok")}
                className="px-3 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 cursor-pointer"
              >
                TikTok
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
