"use client";

import { useState, useEffect, useRef } from "react";
import { useRouter } from "next/navigation";
import { supabase } from "@/lib/supabase";
import { useSettings } from "@/app/SettingsContext";

interface NotificationItem {
  id: string;
  user_id?: string;
  type: "download" | "like" | "comment" | "forum" | string;
  title: string;
  message: string;
  link?: string | null;
  is_read: boolean;
  created_at: string;
}

export default function NotificationBell() {
  const router = useRouter();
  const { language } = useSettings();
  const [open, setOpen] = useState(false);
  const [notifications, setNotifications] = useState<NotificationItem[]>([]);
  const [userId, setUserId] = useState<string | null>(null);
  const dropdownRef = useRef<HTMLDivElement>(null);

  const unreadCount = notifications.filter((n) => !n.is_read).length;

  const t = {
    ms: {
      tooltip: "Notifikasi",
      header: "Notifikasi",
      markAllRead: "Tanda semua dibaca",
      empty: "Tiada notifikasi buat masa ini.",
      justNow: "Baru tadi",
      minsAgo: "m lepas",
      hoursAgo: "j lepas",
      daysAgo: "h lepas",
    },
    en: {
      tooltip: "Notifications",
      header: "Notifications",
      markAllRead: "Mark all as read",
      empty: "No notifications yet.",
      justNow: "Just now",
      minsAgo: "m ago",
      hoursAgo: "h ago",
      daysAgo: "d ago",
    },
  }[language];

  useEffect(() => {
    let channel: ReturnType<typeof supabase.channel> | null = null;
    let isMounted = true;

    async function initNotifications() {
      const {
        data: { user },
        error: userErr,
      } = await supabase.auth.getUser();

      if (userErr || !user) {
        console.error("NotificationBell auth error:", userErr);
        return;
      }

      if (!isMounted) return;
      setUserId(user.id);

      // 1. Semak tetapan notifikasi pengguna (default: true jika tiada / ralat)
      let allowDownloads = true;
      let allowForum = true;

      const { data: profile, error: profErr } = await supabase
        .from("profiles")
        .select("download_alerts, forum_notifications")
        .eq("id", user.id)
        .single();

      if (!profErr && profile) {
        allowDownloads = profile.download_alerts !== false;
        allowForum = profile.forum_notifications !== false;
      } else if (profErr) {
        console.warn(
          "Settings notifikasi tidak dijumpai, guna default ON:",
          profErr.message,
        );
      }

      // 2. Tarik 15 notifikasi terkini
      const { data, error: notifErr } = await supabase
        .from("notifications")
        .select("*")
        .eq("user_id", user.id)
        .order("created_at", { ascending: false })
        .limit(15);

      if (notifErr) {
        console.error("Gagal tarik notifikasi:", notifErr);
        return;
      }

      if (data && isMounted) {
        console.log("DEBUG NOTI:", {
          userId: user.id,
          allowDownloads,
          allowForum,
          jumlahDataDariDB: data.length,
          data,
        });

        const filtered = (data as NotificationItem[]).filter((n) => {
          if (n.type === "download" || n.type === "like") return allowDownloads;
          if (n.type === "comment" || n.type === "forum") return allowForum;
          return true;
        });
        setNotifications(filtered);
      }

      // 3. Dengar notifikasi baharu secara real-time
      channel = supabase
        .channel(`notifications:${user.id}`)
        .on(
          "postgres_changes",
          {
            event: "INSERT",
            schema: "public",
            table: "notifications",
            filter: `user_id=eq.${user.id}`,
          },
          (payload) => {
            const newNotif = payload.new as NotificationItem;
            if (
              (newNotif.type === "download" || newNotif.type === "like") &&
              !allowDownloads
            ) {
              return;
            }
            if (
              (newNotif.type === "comment" || newNotif.type === "forum") &&
              !allowForum
            ) {
              return;
            }
            setNotifications((prev) => {
              // Elak duplikasi
              if (prev.some((n) => n.id === newNotif.id)) return prev;
              return [newNotif, ...prev];
            });
          },
        )
        .subscribe();
    }

    initNotifications();

    return () => {
      isMounted = false;
      if (channel) supabase.removeChannel(channel);
    };
  }, []);

  // Tutup dropdown bila klik di luar
  useEffect(() => {
    function handleClickOutside(e: MouseEvent) {
      if (
        dropdownRef.current &&
        !dropdownRef.current.contains(e.target as Node)
      ) {
        setOpen(false);
      }
    }
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  const handleMarkAsRead = async (notif: NotificationItem) => {
    if (!notif.is_read) {
      setNotifications((prev) =>
        prev.map((n) => (n.id === notif.id ? { ...n, is_read: true } : n)),
      );
      await supabase
        .from("notifications")
        .update({ is_read: true })
        .eq("id", notif.id);
    }

    setOpen(false);
    if (notif.link) {
      router.push(notif.link);
    }
  };

  const handleMarkAllRead = async () => {
    if (!userId || unreadCount === 0) return;

    setNotifications((prev) => prev.map((n) => ({ ...n, is_read: true })));
    await supabase
      .from("notifications")
      .update({ is_read: true })
      .eq("user_id", userId)
      .eq("is_read", false);
  };

  const formatTime = (dateString: string) => {
    const diffMins = Math.floor(
      (Date.now() - new Date(dateString).getTime()) / 60000,
    );
    if (diffMins < 1) return t.justNow;
    if (diffMins < 60) return `${diffMins}${t.minsAgo}`;
    const diffHours = Math.floor(diffMins / 60);
    if (diffHours < 24) return `${diffHours}${t.hoursAgo}`;
    return `${Math.floor(diffHours / 24)}${t.daysAgo}`;
  };

  const getLocalizedContent = (n: NotificationItem) => {
    if (language === "ms") {
      return { title: n.title, message: n.message };
    }

    const titleMap: Record<string, string> = {
      "Nota Dimuat Turun": "Note Downloaded",
      "Nota Disukai": "Note Liked",
      "Komen Baharu": "New Comment",
      "Balasan Forum": "Forum Reply",
    };

    const localizedTitle = titleMap[n.title] || n.title;

    const localizedMessage = n.message
      .replace(/ telah memuat turun nota /g, " downloaded the note ")
      .replace(/ menyukai nota /g, " liked the note ")
      .replace(/ meninggalkan komen pada nota /g, " commented on the note ")
      .replace(/ membalas forum /g, " replied to the forum ")
      .replace(/Seseorang /g, "Someone ")
      .replace(/"anda"\./g, "your note.");

    return { title: localizedTitle, message: localizedMessage };
  };

  return (
    <div ref={dropdownRef} className="relative">
      {/* Butang Ikon Loceng */}
      <button
        type="button"
        onClick={() => setOpen(!open)}
        className="relative p-2 rounded-xl bg-[#0c1427] border border-slate-800 hover:border-cyan-500/50 text-gray-300 hover:text-white transition-colors cursor-pointer"
        title={t.tooltip}
      >
        <svg
          className="w-5 h-5"
          fill="none"
          stroke="currentColor"
          viewBox="0 0 24 24"
        >
          <path
            strokeLinecap="round"
            strokeLinejoin="round"
            strokeWidth="2"
            d="M15 17h5l-1.405-1.405A2.032 2.032 0 0118 14.158V11a6.002 6.002 0 00-4-5.659V5a2 2 0 10-4 0v.341C7.67 6.165 6 8.388 6 11v3.159c0 .538-.214 1.055-.595 1.436L4 17h5m6 0v1a3 3 0 11-6 0v-1m6 0H9"
          />
        </svg>

        {unreadCount > 0 && (
          <span className="absolute -top-1 -right-1 min-w-[18px] h-[18px] px-1 rounded-full bg-rose-500 text-white text-[10px] font-bold flex items-center justify-center">
            {unreadCount > 9 ? "9+" : unreadCount}
          </span>
        )}
      </button>

      {/* Dropdown Senarai Notifikasi */}
      {open && (
        <div className="absolute right-0 mt-2 w-80 bg-[#0c1427] border border-slate-800 rounded-2xl shadow-2xl z-50 overflow-hidden">
          <div className="px-4 py-3 border-b border-slate-800 flex items-center justify-between">
            <span className="text-xs font-bold text-white">{t.header}</span>
            {unreadCount > 0 && (
              <button
                type="button"
                onClick={handleMarkAllRead}
                className="text-[11px] font-semibold text-cyan-400 hover:underline cursor-pointer"
              >
                {t.markAllRead}
              </button>
            )}
          </div>

          <div className="max-h-80 overflow-y-auto divide-y divide-slate-800/70">
            {notifications.length === 0 ? (
              <p className="p-6 text-center text-xs text-gray-500">{t.empty}</p>
            ) : (
              notifications.map((n) => {
                const { title, message } = getLocalizedContent(n);
                return (
                  <button
                    key={n.id}
                    type="button"
                    onClick={() => handleMarkAsRead(n)}
                    className={`w-full text-left px-4 py-3 hover:bg-slate-800/60 transition-colors cursor-pointer ${
                      !n.is_read ? "bg-cyan-500/5" : ""
                    }`}
                  >
                    <div className="flex items-start justify-between gap-2">
                      <span className="text-xs font-bold text-white">
                        {title}
                      </span>
                      <span className="text-[10px] text-gray-500 shrink-0">
                        {formatTime(n.created_at)}
                      </span>
                    </div>
                    <p className="text-[11px] text-gray-400 mt-0.5 line-clamp-2">
                      {message}
                    </p>
                  </button>
                );
              })
            )}
          </div>
        </div>
      )}
    </div>
  );
}
