import { createClient } from "@supabase/supabase-js";

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL!;
const supabaseAnonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!;

export const supabase = createClient(supabaseUrl, supabaseAnonKey);

export async function sendNotification({
  recipientId,
  type,
  title,
  message,
  link,
}: {
  recipientId: string;
  type: "download" | "like" | "comment" | "forum";
  title: string;
  message: string;
  link?: string;
}) {
  try {
    // 1. Semak siapa yang sedang log masuk (jangan hantar notifikasi kepada diri sendiri)
    const {
      data: { user },
    } = await supabase.auth.getUser();

    if (!recipientId || (user && user.id === recipientId)) return;

    // 2. Semak tetapan notifikasi penerima di jadual profiles
    const settingColumn =
      type === "download" || type === "like"
        ? "download_alerts"
        : "forum_notifications";

    const { data: profile } = await supabase
      .from("profiles")
      .select(settingColumn)
      .eq("id", recipientId)
      .single();

    // Jika penerima mematikan toggle (false), hentikan
    if (profile && profile[settingColumn] === false) return;

    // 3. Masukkan notifikasi ke dalam jadual notifications
    const { error } = await supabase.from("notifications").insert([
      {
        user_id: recipientId,
        type,
        title,
        message,
        link,
      },
    ]);

    if (error) {
      console.error("Gagal simpan notifikasi:", error);
    }
  } catch (err) {
    console.error("Gagal menghantar notifikasi:", err);
  }
}

export async function trackAndOpenNote(note: {
  id: string;
  file_url: string;
  user_id?: string;
  title?: string;
}) {
  window.open(note.file_url, "_blank");

  // 1. Tambah +1 downloads melalui RPC
  const { error } = await supabase.rpc("increment_note_downloads", {
    note_id_input: note.id,
  });

  if (error) {
    console.error("Gagal kemaskini downloads:", error);
  }

  // 2. Hantar notifikasi muat turun kepada pemilik nota (jika user_id dibekalkan)
  if (note.user_id) {
    const {
      data: { user },
    } = await supabase.auth.getUser();
    const actorName =
      user?.user_metadata?.full_name ||
      user?.email?.split("@")[0] ||
      "Seseorang";

    await sendNotification({
      recipientId: note.user_id,
      type: "download",
      title: "Nota Dimuat Turun",
      message: `${actorName} telah memuat turun nota "${note.title || "anda"}".`,
      link: `/dashboard/notes/${note.id}`,
    });
  }
}
