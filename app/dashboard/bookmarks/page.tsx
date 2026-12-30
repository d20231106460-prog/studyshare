"use client";

import { useState, useEffect } from "react";
import { supabase } from "@/lib/supabase";
import { useSettings } from "@/app/SettingsContext";

interface BookmarkList {
  id: string;
  user_id: string;
  name: string;
  description?: string | null;
  created_at: string;
}

interface BookmarkedNote {
  id: string; // bookmark id
  note_id: string;
  list_id?: string | null;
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
  const [lists, setLists] = useState<BookmarkList[]>([]);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState<"all" | "lists">("all");
  const [selectedListId, setSelectedListId] = useState<string | null>(null);
  const [searchQuery, setSearchQuery] = useState("");

  // Modal Create / Edit List
  const [isListModalOpen, setIsListModalOpen] = useState(false);
  const [editingList, setEditingList] = useState<BookmarkList | null>(null);
  const [listName, setListName] = useState("");
  const [listDesc, setListDesc] = useState("");
  const [savingList, setSavingList] = useState(false);

  // Dropdown tukar senarai pada kad nota
  const [assigningBookmarkId, setAssigningBookmarkId] = useState<string | null>(
    null,
  );

  // Kamus Bahasa (Localization Dictionary)
  const t = {
    ms: {
      title: "Disimpan",
      subtitle: "Semua item dan senarai yang anda simpan berada di sini.",
      createList: "Cipta senarai",
      allSaved: "Semua Disimpan",
      lists: "Senarai",
      searchPlaceholder: "Cari nota disimpan...",
      loadingText: "Memuatkan item yang disimpan...",
      noLists: "Tiada senarai khas dicipta lagi.",
      noListsHint:
        "Tekan '+ Cipta senarai' untuk menyusun nota mengikut subjek.",
      noBookmarks: "Tiada item yang disimpan sebagai penanda buku.",
      noItemsInList: "Tiada nota di dalam senarai ini lagi.",
      by: "oleh",
      defaultUser: "Pengguna StudyShare",
      deleteTitle: "Padam dari Penanda Buku",
      modalCreateTitle: "Cipta Senarai Baharu",
      modalEditTitle: "Edit Senarai",
      labelListName: "Nama Senarai *",
      placeholderListName: "Contoh: Final Exam Sem 4, Nota SQL",
      labelListDesc: "Penerangan (Pilihan)",
      placeholderListDesc: "Nota atau subjek yang berkaitan...",
      cancelBtn: "Batal",
      saveBtn: "Simpan",
      savingBtn: "Menyimpan...",
      createBtn: "Cipta",
      itemsCount: "item",
      backToLists: "← Kembali ke semua senarai",
      editBtn: "Edit",
      deleteBtn: "Padam",
      confirmDeleteList:
        "Padam senarai ini? Nota di dalamnya tidak akan dipadam dari 'Semua Disimpan'.",
      moveToList: "Senarai",
      noListOption: "Tiada senarai",
      alertCreateFail: "Gagal mencipta senarai: ",
      alertUpdateFail: "Gagal mengemas kini senarai: ",
      alertDeleteFail: "Gagal memadam senarai: ",
      alertAssignFail: "Gagal mengemas kini senarai nota: ",
    },
    en: {
      title: "Saved Items",
      subtitle: "All your saved items and custom lists are stored here.",
      createList: "Create list",
      allSaved: "All Saved",
      lists: "Lists",
      searchPlaceholder: "Search saved notes...",
      loadingText: "Loading saved items...",
      noLists: "No custom lists created yet.",
      noListsHint: "Click '+ Create list' to organize your notes by subject.",
      noBookmarks: "No items saved as bookmarks.",
      noItemsInList: "No notes in this list yet.",
      by: "by",
      defaultUser: "StudyShare User",
      deleteTitle: "Remove from Bookmarks",
      modalCreateTitle: "Create New List",
      modalEditTitle: "Edit List",
      labelListName: "List Name *",
      placeholderListName: "e.g., Final Exam Sem 4, SQL Notes",
      labelListDesc: "Description (Optional)",
      placeholderListDesc: "Related notes or subject...",
      cancelBtn: "Cancel",
      saveBtn: "Save",
      savingBtn: "Saving...",
      createBtn: "Create",
      itemsCount: "items",
      backToLists: "← Back to all lists",
      editBtn: "Edit",
      deleteBtn: "Delete",
      confirmDeleteList:
        "Delete this list? Notes inside won't be removed from 'All Saved'.",
      moveToList: "List",
      noListOption: "No list",
      alertCreateFail: "Failed to create list: ",
      alertUpdateFail: "Failed to update list: ",
      alertDeleteFail: "Failed to delete list: ",
      alertAssignFail: "Failed to assign note to list: ",
    },
  }[language];

  useEffect(() => {
    fetchData();
  }, []);

  async function fetchData() {
    try {
      setLoading(true);
      const { data: userData } = await supabase.auth.getUser();

      if (!userData?.user) {
        return;
      }

      const [bookmarksRes, listsRes] = await Promise.all([
        supabase
          .from("bookmarks")
          .select(
            `
            id,
            note_id,
            list_id,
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
          .order("created_at", { ascending: false }),
        supabase
          .from("bookmark_lists")
          .select("*")
          .eq("user_id", userData.user.id)
          .order("created_at", { ascending: false }),
      ]);

      if (!bookmarksRes.error && bookmarksRes.data) {
        setBookmarks(bookmarksRes.data as unknown as BookmarkedNote[]);
      }
      if (!listsRes.error && listsRes.data) {
        setLists(listsRes.data as BookmarkList[]);
      }
    } catch (err) {
      console.error("Gagal memuatkan penanda buku:", err);
    } finally {
      setLoading(false);
    }
  }

  const openCreateListModal = () => {
    setEditingList(null);
    setListName("");
    setListDesc("");
    setIsListModalOpen(true);
  };

  const openEditListModal = (list: BookmarkList, e: React.MouseEvent) => {
    e.stopPropagation();
    setEditingList(list);
    setListName(list.name);
    setListDesc(list.description || "");
    setIsListModalOpen(true);
  };

  const handleSaveList = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!listName.trim()) return;
    setSavingList(true);

    try {
      const { data: userData } = await supabase.auth.getUser();
      if (!userData?.user) return;

      if (editingList) {
        const { error } = await supabase
          .from("bookmark_lists")
          .update({
            name: listName.trim(),
            description: listDesc.trim() || null,
          })
          .eq("id", editingList.id);

        if (error) {
          alert(t.alertUpdateFail + error.message);
          return;
        }
        setLists((prev) =>
          prev.map((l) =>
            l.id === editingList.id
              ? {
                  ...l,
                  name: listName.trim(),
                  description: listDesc.trim() || null,
                }
              : l,
          ),
        );
      } else {
        const { data, error } = await supabase
          .from("bookmark_lists")
          .insert([
            {
              user_id: userData.user.id,
              name: listName.trim(),
              description: listDesc.trim() || null,
            },
          ])
          .select()
          .single();

        if (error) {
          alert(t.alertCreateFail + error.message);
          return;
        }
        if (data) {
          setLists((prev) => [data as BookmarkList, ...prev]);
          setActiveTab("lists");
          setSelectedListId(null);
        }
      }

      setIsListModalOpen(false);
    } finally {
      setSavingList(false);
    }
  };

  const handleDeleteList = async (listId: string, e: React.MouseEvent) => {
    e.stopPropagation();
    if (!window.confirm(t.confirmDeleteList)) return;

    const { error } = await supabase
      .from("bookmark_lists")
      .delete()
      .eq("id", listId);

    if (error) {
      alert(t.alertDeleteFail + error.message);
      return;
    }

    setLists((prev) => prev.filter((l) => l.id !== listId));
    setBookmarks((prev) =>
      prev.map((b) => (b.list_id === listId ? { ...b, list_id: null } : b)),
    );
    if (selectedListId === listId) setSelectedListId(null);
  };

  const handleAssignToList = async (
    bookmarkId: string,
    targetListId: string | null,
    e: React.MouseEvent,
  ) => {
    e.stopPropagation();
    setAssigningBookmarkId(null);

    const { error } = await supabase
      .from("bookmarks")
      .update({ list_id: targetListId })
      .eq("id", bookmarkId);

    if (error) {
      alert(t.alertAssignFail + error.message);
      return;
    }

    setBookmarks((prev) =>
      prev.map((b) =>
        b.id === bookmarkId ? { ...b, list_id: targetListId } : b,
      ),
    );
  };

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

  const getListNameById = (id?: string | null) => {
    if (!id) return null;
    return lists.find((l) => l.id === id)?.name || null;
  };

  const selectedListObj = selectedListId
    ? lists.find((l) => l.id === selectedListId) || null
    : null;

  const displayedBookmarks = bookmarks.filter((item) => {
    const note = item.notes;
    if (!note) return false;
    if (
      activeTab === "lists" &&
      selectedListId &&
      item.list_id !== selectedListId
    ) {
      return false;
    }
    if (searchQuery.trim()) {
      const q = searchQuery.toLowerCase();
      return (
        note.title.toLowerCase().includes(q) ||
        (note.subject || "").toLowerCase().includes(q) ||
        (note.field || "").toLowerCase().includes(q)
      );
    }
    return true;
  });

  return (
    <main className="p-6 lg:p-8">
      <div className="max-w-7xl mx-auto space-y-6">
        {/* HEADER TAJUK & BUTANG */}
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
          <div>
            <h1 className="text-3xl sm:text-4xl font-serif font-bold text-white tracking-tight">
              {t.title}
            </h1>
            <p className="text-sm text-gray-400 mt-1">{t.subtitle}</p>

            {/* BUTANG CIPTA SENARAI */}
            <div className="mt-4">
              <button
                onClick={openCreateListModal}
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

          {/* Carian Pantas */}
          {(activeTab === "all" || selectedListId) && (
            <div className="relative w-full sm:w-64">
              <input
                type="text"
                placeholder={t.searchPlaceholder}
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-full bg-[#0c1427] border border-slate-800 rounded-xl px-4 py-2 pl-9 text-xs text-white placeholder-gray-500 focus:outline-none focus:border-cyan-500/60"
              />
              <span className="absolute left-3 top-2 text-xs text-gray-500">
                🔍
              </span>
            </div>
          )}
        </div>

        {/* TAB NAVIGASI (ALL SAVED / LISTS) */}
        <div className="flex border-b border-slate-800 gap-8 pt-2">
          <button
            onClick={() => {
              setActiveTab("all");
              setSelectedListId(null);
            }}
            className={`pb-3 text-sm font-bold transition-all border-b-2 cursor-pointer ${
              activeTab === "all"
                ? "border-cyan-400 text-cyan-400"
                : "border-transparent text-gray-400 hover:text-white"
            }`}
          >
            {t.allSaved} ({bookmarks.length})
          </button>
          <button
            onClick={() => {
              setActiveTab("lists");
              setSelectedListId(null);
            }}
            className={`pb-3 text-sm font-bold transition-all border-b-2 cursor-pointer ${
              activeTab === "lists"
                ? "border-cyan-400 text-cyan-400"
                : "border-transparent text-gray-400 hover:text-white"
            }`}
          >
            {t.lists} ({lists.length})
          </button>
        </div>

        {/* KANDUNGAN UTAMA */}
        {loading ? (
          <div className="p-12 text-center text-gray-400 font-medium">
            {t.loadingText}
          </div>
        ) : activeTab === "lists" && !selectedListId ? (
          /* PAPARAN SEMUA SENARAI / FOLDER */
          lists.length === 0 ? (
            <div className="p-12 text-center text-gray-400 bg-[#0c1427]/40 border border-slate-800 rounded-3xl space-y-2">
              <p className="font-semibold text-white">{t.noLists}</p>
              <p className="text-xs text-gray-500">{t.noListsHint}</p>
            </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5 pt-2">
              {lists.map((list) => {
                const count = bookmarks.filter(
                  (b) => b.list_id === list.id,
                ).length;

                return (
                  <div
                    key={list.id}
                    onClick={() => setSelectedListId(list.id)}
                    className="bg-[#0c1427]/90 border border-slate-800 hover:border-cyan-500/50 rounded-2xl p-5 flex flex-col justify-between transition-all duration-300 hover:-translate-y-1 shadow-xl cursor-pointer group"
                  >
                    <div>
                      <div className="flex items-start justify-between gap-2">
                        <div className="w-10 h-10 rounded-xl bg-cyan-500/10 border border-cyan-500/20 flex items-center justify-center text-lg">
                          📁
                        </div>
                        <div className="flex items-center gap-1.5 opacity-80 group-hover:opacity-100">
                          <button
                            onClick={(e) => openEditListModal(list, e)}
                            className="text-[11px] text-cyan-400 hover:bg-slate-800 px-2 py-1 rounded-lg transition cursor-pointer"
                          >
                            {t.editBtn}
                          </button>
                          <button
                            onClick={(e) => handleDeleteList(list.id, e)}
                            className="text-[11px] text-rose-400 hover:bg-slate-800 px-2 py-1 rounded-lg transition cursor-pointer"
                          >
                            {t.deleteBtn}
                          </button>
                        </div>
                      </div>

                      <h3 className="font-bold text-white text-base mt-3 group-hover:text-cyan-400 transition-colors">
                        {list.name}
                      </h3>
                      {list.description && (
                        <p className="text-xs text-gray-400 mt-1 line-clamp-2">
                          {list.description}
                        </p>
                      )}
                    </div>

                    <div className="pt-3 mt-4 border-t border-slate-800/80 text-xs text-gray-500 font-medium">
                      {count} {t.itemsCount}
                    </div>
                  </div>
                );
              })}
            </div>
          )
        ) : (
          <div className="space-y-4">
            {/* Header jika sedang membuka satu senarai khas */}
            {activeTab === "lists" && selectedListObj && (
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 bg-[#0c1427]/60 border border-slate-800 rounded-2xl p-4">
                <div>
                  <button
                    onClick={() => setSelectedListId(null)}
                    className="text-xs text-cyan-400 hover:underline font-semibold mb-1 cursor-pointer"
                  >
                    {t.backToLists}
                  </button>
                  <h2 className="text-lg font-bold text-white">
                    📁 {selectedListObj.name}
                  </h2>
                  {selectedListObj.description && (
                    <p className="text-xs text-gray-400 mt-0.5">
                      {selectedListObj.description}
                    </p>
                  )}
                </div>
                <span className="text-xs text-gray-400 font-medium">
                  {displayedBookmarks.length} {t.itemsCount}
                </span>
              </div>
            )}

            {/* GRID KAD NOTA */}
            {displayedBookmarks.length === 0 ? (
              <div className="p-12 text-center text-gray-400 bg-[#0c1427]/40 border border-slate-800 rounded-3xl">
                {activeTab === "lists" && selectedListId
                  ? t.noItemsInList
                  : t.noBookmarks}
              </div>
            ) : (
              <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6 pt-2">
                {displayedBookmarks.map((item) => {
                  const note = item.notes;
                  if (!note) return null;
                  const currentListName = getListNameById(item.list_id);

                  return (
                    <div
                      key={item.id}
                      onClick={() => window.open(note.file_url, "_blank")}
                      className="bg-[#0c1427]/90 border border-slate-800 hover:border-cyan-500/50 rounded-2xl p-4 flex flex-col justify-between group transition-all duration-300 hover:-translate-y-1 shadow-xl relative cursor-pointer"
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

                        {/* Lencana Nama Senarai (jika sudah dimasukkan ke dalam senarai) */}
                        {currentListName && (
                          <span className="inline-block text-[10px] font-semibold bg-cyan-500/10 text-cyan-400 border border-cyan-500/20 px-2 py-0.5 rounded-full">
                            📁 {currentListName}
                          </span>
                        )}
                      </div>

                      {/* BAHAGIAN BAWAH: Field + Butang Pilih Senarai + Bookmark */}
                      <div className="pt-3 border-t border-slate-800/80 flex items-center justify-between gap-2 mt-3 relative">
                        <span className="text-[11px] text-gray-500 font-medium truncate">
                          {note.field}
                        </span>

                        <div className="flex items-center gap-1.5 shrink-0">
                          {/* Butang Masukkan ke Senarai */}
                          <div className="relative">
                            <button
                              onClick={(e) => {
                                e.stopPropagation();
                                setAssigningBookmarkId(
                                  assigningBookmarkId === item.id
                                    ? null
                                    : item.id,
                                );
                              }}
                              className="h-9 px-2.5 rounded-full bg-[#1b2234] hover:bg-slate-700 text-gray-200 border border-slate-700 text-[11px] font-semibold transition cursor-pointer"
                              title={t.moveToList}
                            >
                              + {t.moveToList}
                            </button>

                            {assigningBookmarkId === item.id && (
                              <div
                                onClick={(e) => e.stopPropagation()}
                                className="absolute right-0 bottom-11 w-44 bg-[#131b2e] border border-slate-700 rounded-xl shadow-2xl z-30 overflow-hidden py-1"
                              >
                                <button
                                  onClick={(e) =>
                                    handleAssignToList(item.id, null, e)
                                  }
                                  className={`w-full text-left px-3 py-2 text-xs hover:bg-slate-800 transition cursor-pointer ${
                                    !item.list_id
                                      ? "text-cyan-400 font-bold"
                                      : "text-gray-300"
                                  }`}
                                >
                                  {!item.list_id ? "✓ " : ""}
                                  {t.noListOption}
                                </button>
                                {lists.map((l) => (
                                  <button
                                    key={l.id}
                                    onClick={(e) =>
                                      handleAssignToList(item.id, l.id, e)
                                    }
                                    className={`w-full text-left px-3 py-2 text-xs hover:bg-slate-800 transition truncate cursor-pointer ${
                                      item.list_id === l.id
                                        ? "text-cyan-400 font-bold"
                                        : "text-gray-200"
                                    }`}
                                  >
                                    {item.list_id === l.id ? "✓ " : "📁 "}
                                    {l.name}
                                  </button>
                                ))}
                              </div>
                            )}
                          </div>

                          {/* Butang Padam Bookmark */}
                          <button
                            onClick={(e) => removeBookmark(item.id, e)}
                            className="w-9 h-9 rounded-full bg-[#1b2234] hover:bg-rose-500/20 text-cyan-400 hover:text-rose-400 border border-cyan-500/40 hover:border-rose-500/40 flex items-center justify-center transition-all shadow-md cursor-pointer"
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
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        )}
      </div>

      {/* MODAL CIPTA / EDIT SENARAI */}
      {isListModalOpen && (
        <div
          className="fixed inset-0 z-50 bg-black/70 backdrop-blur-sm flex items-center justify-center p-4"
          onClick={() => setIsListModalOpen(false)}
        >
          <div
            className="bg-[#0f1626] border border-slate-800 rounded-3xl w-full max-w-md p-6 shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <h2 className="text-lg font-bold text-white mb-4">
              {editingList ? t.modalEditTitle : t.modalCreateTitle}
            </h2>
            <form onSubmit={handleSaveList} className="space-y-4">
              <div>
                <label className="block text-xs font-semibold text-slate-300 mb-1">
                  {t.labelListName}
                </label>
                <input
                  type="text"
                  required
                  value={listName}
                  onChange={(e) => setListName(e.target.value)}
                  placeholder={t.placeholderListName}
                  className="w-full bg-[#090e1a] border border-slate-700 rounded-xl px-4 py-2.5 text-sm text-white focus:outline-none focus:border-cyan-500"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-300 mb-1">
                  {t.labelListDesc}
                </label>
                <textarea
                  rows={3}
                  value={listDesc}
                  onChange={(e) => setListDesc(e.target.value)}
                  placeholder={t.placeholderListDesc}
                  className="w-full bg-[#090e1a] border border-slate-700 rounded-xl px-4 py-2.5 text-sm text-white focus:outline-none focus:border-cyan-500"
                />
              </div>
              <div className="flex justify-end gap-3 pt-2">
                <button
                  type="button"
                  onClick={() => setIsListModalOpen(false)}
                  className="px-4 py-2 text-xs font-semibold text-slate-400 hover:text-white cursor-pointer"
                >
                  {t.cancelBtn}
                </button>
                <button
                  type="submit"
                  disabled={savingList}
                  className="bg-white hover:bg-gray-100 text-slate-950 font-bold text-xs px-5 py-2.5 rounded-xl transition disabled:opacity-50 cursor-pointer"
                >
                  {savingList
                    ? t.savingBtn
                    : editingList
                      ? t.saveBtn
                      : t.createBtn}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </main>
  );
}
