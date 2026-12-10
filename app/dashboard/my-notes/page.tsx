"use client";

import { useState, useEffect } from "react";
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
  created_at: string;
  university_id: string;
  faculty_id: string;
  universities?: { name: string } | null;
  faculties?: { name: string } | null;
}

export default function MyNotesPage() {
  const { language } = useSettings();
  const [notes, setNotes] = useState<Note[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState("");
  const [selectedFieldFilter, setSelectedFieldFilter] = useState("ALL");

  // State untuk Modal Edit
  const [editingNote, setEditingNote] = useState<Note | null>(null);
  const [editTitle, setEditTitle] = useState("");
  const [editUniversity, setEditUniversity] = useState("");
  const [editFaculty, setEditFaculty] = useState("");
  const [editField, setEditField] = useState("");
  const [editSubject, setEditSubject] = useState("");
  const [saving, setSaving] = useState(false);

  // Data universiti & fakulti untuk dropdown edit
  const [universities, setUniversities] = useState<University[]>([]);
  const [editFaculties, setEditFaculties] = useState<Faculty[]>([]);

  // Kamus Bahasa (Localization Dictionary)
  const t = {
    ms: {
      title: "Nota Saya",
      subtitle:
        "Urus dan akses semula semua nota serta bahan pembelajaran yang telah anda muat naik.",
      uploadNewBtn: "Muat Naik Nota Baharu",
      searchPlaceholder: "Cari nota atau subjek...",
      allFields: "Semua Bidang",
      thTitle: "Tajuk Nota",
      thSubject: "Subjek",
      thField: "Bidang",
      thUniFac: "Universiti / Fakulti",
      thFileType: "Jenis Fail",
      thDate: "Tarikh",
      thActions: "Tindakan",
      loadingNotes: "Memuatkan nota anda...",
      noNotes: "Tiada nota dijumpai.",
      openFileTitle: "Buka / Muat Turun Fail",
      editTitle: "Edit Nota",
      deleteTitle: "Padam Nota",
      confirmDelete: "Adakah anda pasti ingin memadam nota ini?",
      successDelete: "Nota berjaya dipadam.",
      failDelete: "Gagal memadam nota: ",
      modalHeader: "Edit Maklumat Nota",
      modalSubtitle: "Kemaskini maklumat nota anda di bawah.",
      labelTitle: "Tajuk Nota",
      labelUni: "Universiti",
      selectUni: "Pilih Universiti",
      labelFaculty: "Fakulti",
      selectFaculty: "Pilih Fakulti",
      selectUniFirst: "Pilih Universiti dahulu",
      labelField: "Bidang",
      selectField: "Pilih Bidang",
      labelSubject: "Subjek",
      cancelBtn: "Batal",
      saveBtn: "Simpan Perubahan",
      savingBtn: "Menyimpan...",
      successUpdate: "Nota berjaya dikemaskini!",
      failUpdate: "Gagal mengemaskini nota: ",
    },
    en: {
      title: "My Notes",
      subtitle:
        "Manage and re-access all learning materials and notes you have uploaded.",
      uploadNewBtn: "Upload New Note",
      searchPlaceholder: "Search notes or subjects...",
      allFields: "All Fields",
      thTitle: "Note Title",
      thSubject: "Subject",
      thField: "Field",
      thUniFac: "University / Faculty",
      thFileType: "File Type",
      thDate: "Date",
      thActions: "Actions",
      loadingNotes: "Loading your notes...",
      noNotes: "No notes found.",
      openFileTitle: "Open / Download File",
      editTitle: "Edit Note",
      deleteTitle: "Delete Note",
      confirmDelete: "Are you sure you want to delete this note?",
      successDelete: "Note successfully deleted.",
      failDelete: "Failed to delete note: ",
      modalHeader: "Edit Note Details",
      modalSubtitle: "Update your note details below.",
      labelTitle: "Note Title",
      labelUni: "University",
      selectUni: "Select University",
      labelFaculty: "Faculty",
      selectFaculty: "Select Faculty",
      selectUniFirst: "Select University first",
      labelField: "Field",
      selectField: "Select Field",
      labelSubject: "Subject",
      cancelBtn: "Cancel",
      saveBtn: "Save Changes",
      savingBtn: "Saving...",
      successUpdate: "Note successfully updated!",
      failUpdate: "Failed to update note: ",
    },
  }[language];

  // Senarai Kesemua 12 Pilihan Bidang
  const fields = [
    {
      key: "Pendidikan",
      label: language === "en" ? "Education & Languages" : "Pendidikan",
    },
    {
      key: "Sains Komputer",
      label: language === "en" ? "Computer Science & IT" : "Sains Komputer",
    },
    {
      key: "Kejuruteraan",
      label:
        language === "en" ? "Engineering & Built Environment" : "Kejuruteraan",
    },
    {
      key: "Sains Sosial",
      label:
        language === "en" ? "Social Sciences & Psychology" : "Sains Sosial",
    },
    {
      key: "Perniagaan",
      label:
        language === "en" ? "Business & Management" : "Pengurusan & Perniagaan",
    },
    {
      key: "Sains Kesihatan",
      label:
        language === "en" ? "Health Sciences & Medicine" : "Sains Kesihatan",
    },
    {
      key: "Matematik",
      label:
        language === "en"
          ? "Applied Sciences & Mathematics"
          : "Matematik & Statistik",
    },
    {
      key: "Seni Kreatif",
      label: language === "en" ? "Creative Arts & Media" : "Seni & Reka Bentuk",
    },
    {
      key: "Undang-Undang",
      label: language === "en" ? "Law & Syariah" : "Undang-Undang",
    },
    {
      key: "Pertanian",
      label:
        language === "en"
          ? "Agricultural Science & Biotech"
          : "Pertanian & Bio-Tek",
    },
    {
      key: "Hospitaliti",
      label:
        language === "en" ? "Hospitality & Culinary" : "Hospitaliti & Kuliner",
    },
    {
      key: "Pengajian Islam",
      label:
        language === "en"
          ? "Islamic Studies & Civilization"
          : "Pengajian Islam",
    },
  ];

  useEffect(() => {
    fetchMyNotes();
    fetchUniversities();
  }, []);

  async function fetchMyNotes() {
    setLoading(true);

    const {
      data: { user },
      error: userError,
    } = await supabase.auth.getUser();

    if (userError || !user) {
      setLoading(false);
      return;
    }

    const { data, error } = await supabase
      .from("notes")
      .select(
        `
        id,
        title,
        field,
        subject,
        file_url,
        created_at,
        university_id,
        faculty_id,
        universities ( name ),
        faculties ( name )
      `,
      )
      .eq("user_id", user.id)
      .order("created_at", { ascending: false });

    if (!error && data) {
      setNotes(data as unknown as Note[]);
    }
    setLoading(false);
  }

  async function fetchUniversities() {
    const { data } = await supabase
      .from("universities")
      .select("*")
      .order("name", { ascending: true });
    if (data) setUniversities(data);
  }

  useEffect(() => {
    async function fetchFacultiesForEdit() {
      if (!editUniversity) {
        setEditFaculties([]);
        return;
      }
      const { data } = await supabase
        .from("faculties")
        .select("*")
        .eq("university_id", editUniversity)
        .order("name", { ascending: true });

      if (data) setEditFaculties(data);
    }
    fetchFacultiesForEdit();
  }, [editUniversity]);

  const handleOpenEdit = (note: Note) => {
    setEditingNote(note);
    setEditTitle(note.title);
    setEditUniversity(note.university_id || "");
    setEditFaculty(note.faculty_id || "");
    setEditField(note.field);
    setEditSubject(note.subject);
  };

  const handleSaveEdit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingNote) return;

    setSaving(true);

    const { error } = await supabase
      .from("notes")
      .update({
        title: editTitle,
        university_id: editUniversity,
        faculty_id: editFaculty,
        field: editField,
        subject: editSubject,
      })
      .eq("id", editingNote.id);

    if (!error) {
      alert(t.successUpdate);
      setEditingNote(null);
      fetchMyNotes();
    } else {
      alert(t.failUpdate + error.message);
    }
    setSaving(false);
  };

  const handleDeleteNote = async (id: string) => {
    if (!confirm(t.confirmDelete)) return;

    const { error } = await supabase.from("notes").delete().eq("id", id);

    if (!error) {
      setNotes(notes.filter((note) => note.id !== id));
      alert(t.successDelete);
    } else {
      alert(t.failDelete + error.message);
    }
  };

  const getFileType = (url: string) => {
    if (!url) return "FILE";
    const ext = url.split(".").pop()?.split("?")[0].toUpperCase();
    return ext || "FILE";
  };

  const filteredNotes = notes.filter((note) => {
    const matchesSearch =
      note.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
      note.subject.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesField =
      selectedFieldFilter === "ALL" ||
      note.field.toLowerCase().includes(selectedFieldFilter.toLowerCase());
    return matchesSearch && matchesField;
  });

  return (
    <main className="p-6 lg:p-8">
      <div className="max-w-6xl mx-auto space-y-6">
        {/* Header Baris Atas */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <h1 className="text-2xl sm:text-3xl font-extrabold text-white tracking-tight">
              {t.title}
            </h1>
            <p className="text-sm text-gray-400 mt-1">{t.subtitle}</p>
          </div>
          <a
            href="/dashboard/upload"
            className="inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded-xl text-xs font-bold text-slate-950 bg-cyan-400 hover:bg-cyan-300 transition-colors shadow-lg shadow-cyan-500/20 shrink-0"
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
                d="M12 4v16m8-8H4"
              />
            </svg>
            {t.uploadNewBtn}
          </a>
        </div>

        {/* Baris Carian & Penapis */}
        <div className="flex flex-col sm:flex-row gap-4">
          <div className="relative flex-1">
            <svg
              className="w-4 h-4 absolute left-3.5 top-1/2 -translate-y-1/2 text-gray-400"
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
              className="w-full bg-[#0c1427]/80 border border-slate-800 rounded-xl pl-10 pr-4 py-2.5 text-sm text-white placeholder-gray-500 focus:outline-none focus:border-cyan-400 transition-colors"
            />
          </div>

          <select
            value={selectedFieldFilter}
            onChange={(e) => setSelectedFieldFilter(e.target.value)}
            className="bg-[#0c1427]/80 border border-slate-800 rounded-xl px-4 py-2.5 text-sm text-white focus:outline-none focus:border-cyan-400 transition-colors cursor-pointer"
          >
            <option value="ALL">{t.allFields}</option>
            {fields.map((f) => (
              <option key={f.key} value={f.key}>
                {f.label}
              </option>
            ))}
          </select>
        </div>

        {/* Jadual Senarai Nota */}
        <div className="bg-[#0c1427]/80 border border-slate-800 rounded-2xl overflow-hidden backdrop-blur-md shadow-2xl">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm text-gray-300">
              <thead className="bg-[#080d1a] text-xs uppercase text-gray-400 border-b border-slate-800 font-bold tracking-wider">
                <tr>
                  <th className="p-4 pl-6">{t.thTitle}</th>
                  <th className="p-4">{t.thSubject}</th>
                  <th className="p-4">{t.thField}</th>
                  <th className="p-4">{t.thUniFac}</th>
                  <th className="p-4">{t.thFileType}</th>
                  <th className="p-4">{t.thDate}</th>
                  <th className="p-4 pr-6 text-right">{t.thActions}</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-800/60">
                {loading ? (
                  <tr>
                    <td
                      colSpan={7}
                      className="p-8 text-center text-gray-400 font-medium"
                    >
                      {t.loadingNotes}
                    </td>
                  </tr>
                ) : filteredNotes.length === 0 ? (
                  <tr>
                    <td
                      colSpan={7}
                      className="p-8 text-center text-gray-400 font-medium"
                    >
                      {t.noNotes}
                    </td>
                  </tr>
                ) : (
                  filteredNotes.map((note) => (
                    <tr
                      key={note.id}
                      className="hover:bg-slate-900/40 transition-colors"
                    >
                      <td className="p-4 pl-6 font-semibold text-white max-w-xs truncate">
                        {note.title}
                      </td>
                      <td className="p-4 text-gray-300">{note.subject}</td>
                      <td className="p-4 text-cyan-400 font-medium">
                        {note.field}
                      </td>
                      <td className="p-4 text-xs text-gray-400 max-w-xs truncate">
                        <div>{note.universities?.name || "-"}</div>
                        <div className="text-gray-500 text-[11px]">
                          {note.faculties?.name || "-"}
                        </div>
                      </td>
                      <td className="p-4">
                        <span className="px-2.5 py-1 rounded-md text-[11px] font-bold bg-cyan-500/10 text-cyan-400 border border-cyan-500/20 uppercase">
                          {getFileType(note.file_url)}
                        </span>
                      </td>
                      <td className="p-4 text-xs text-gray-400">
                        {new Date(note.created_at).toLocaleDateString(
                          language === "en" ? "en-US" : "ms-MY",
                          {
                            day: "2-digit",
                            month: "short",
                            year: "numeric",
                          },
                        )}
                      </td>
                      <td className="p-4 pr-6 text-right">
                        <div className="flex items-center justify-end gap-2">
                          <a
                            href={note.file_url}
                            target="_blank"
                            rel="noreferrer"
                            className="p-2 text-cyan-400 hover:bg-cyan-500/10 rounded-lg transition-colors cursor-pointer"
                            title={t.openFileTitle}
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
                                d="M10 6H6a2 2 0 00-2 2v10a2 2 0 002 2h10a2 2 0 002-2v-4M14 4h6m0 0v6m0-6L10 14"
                              />
                            </svg>
                          </a>

                          <button
                            onClick={() => handleOpenEdit(note)}
                            className="p-2 text-yellow-400 hover:bg-yellow-500/10 rounded-lg transition-colors cursor-pointer"
                            title={t.editTitle}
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
                                d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z"
                              />
                            </svg>
                          </button>

                          <button
                            onClick={() => handleDeleteNote(note.id)}
                            className="p-2 text-red-400 hover:bg-red-500/10 rounded-lg transition-colors cursor-pointer"
                            title={t.deleteTitle}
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
                                d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16"
                              />
                            </svg>
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>
      </div>

      {/* MODAL EDIT NOTA */}
      {editingNote && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 backdrop-blur-sm p-4">
          <div className="bg-[#0c1427] border border-slate-800 rounded-3xl p-6 sm:p-8 w-full max-w-lg shadow-2xl">
            <h2 className="text-xl font-bold text-white mb-1">
              {t.modalHeader}
            </h2>
            <p className="text-xs text-gray-400 mb-5">{t.modalSubtitle}</p>

            <form onSubmit={handleSaveEdit} className="space-y-4">
              <div>
                <label className="block text-xs font-bold text-gray-300 mb-1.5 uppercase tracking-wider">
                  {t.labelTitle}
                </label>
                <input
                  type="text"
                  required
                  value={editTitle}
                  onChange={(e) => setEditTitle(e.target.value)}
                  className="w-full bg-[#050914] border border-slate-700 rounded-xl px-4 py-2.5 text-sm text-white focus:outline-none focus:border-cyan-400"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-bold text-gray-300 mb-1.5 uppercase tracking-wider">
                    {t.labelUni}
                  </label>
                  <select
                    required
                    value={editUniversity}
                    onChange={(e) => setEditUniversity(e.target.value)}
                    className="w-full bg-[#050914] border border-slate-700 rounded-xl px-3 py-2.5 text-sm text-white focus:outline-none focus:border-cyan-400 cursor-pointer"
                  >
                    <option value="" disabled>
                      {t.selectUni}
                    </option>
                    {universities.map((uni) => (
                      <option key={uni.id} value={uni.id}>
                        {uni.name}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-bold text-gray-300 mb-1.5 uppercase tracking-wider">
                    {t.labelFaculty}
                  </label>
                  <select
                    required
                    value={editFaculty}
                    onChange={(e) => setEditFaculty(e.target.value)}
                    disabled={!editUniversity}
                    className="w-full bg-[#050914] border border-slate-700 rounded-xl px-3 py-2.5 text-sm text-white focus:outline-none focus:border-cyan-400 disabled:opacity-50 cursor-pointer"
                  >
                    <option value="" disabled>
                      {editUniversity ? t.selectFaculty : t.selectUniFirst}
                    </option>
                    {editFaculties.map((fac) => (
                      <option key={fac.id} value={fac.id}>
                        {fac.name}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-bold text-gray-300 mb-1.5 uppercase tracking-wider">
                    {t.labelField}
                  </label>
                  <select
                    required
                    value={editField}
                    onChange={(e) => setEditField(e.target.value)}
                    className="w-full bg-[#050914] border border-slate-700 rounded-xl px-3 py-2.5 text-sm text-white focus:outline-none focus:border-cyan-400 cursor-pointer"
                  >
                    <option value="" disabled>
                      {t.selectField}
                    </option>
                    {fields.map((f) => (
                      <option key={f.key} value={f.key}>
                        {f.label}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-bold text-gray-300 mb-1.5 uppercase tracking-wider">
                    {t.labelSubject}
                  </label>
                  <input
                    type="text"
                    required
                    value={editSubject}
                    onChange={(e) => setEditSubject(e.target.value)}
                    className="w-full bg-[#050914] border border-slate-700 rounded-xl px-4 py-2.5 text-sm text-white focus:outline-none focus:border-cyan-400"
                  />
                </div>
              </div>

              <div className="flex items-center justify-end gap-3 pt-4 border-t border-slate-800">
                <button
                  type="button"
                  onClick={() => setEditingNote(null)}
                  className="px-4 py-2 rounded-xl text-xs font-bold text-gray-300 bg-slate-800 hover:bg-slate-700 transition-colors cursor-pointer"
                >
                  {t.cancelBtn}
                </button>
                <button
                  type="submit"
                  disabled={saving}
                  className="px-5 py-2 rounded-xl text-xs font-bold text-slate-950 bg-cyan-400 hover:bg-cyan-300 transition-colors disabled:opacity-50 cursor-pointer shadow-lg shadow-cyan-500/20"
                >
                  {saving ? t.savingBtn : t.saveBtn}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </main>
  );
}
