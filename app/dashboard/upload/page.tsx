"use client";

import { useState, useEffect, useRef } from "react";
import { supabase } from "@/lib/supabase";
import { useSettings } from "@/app/SettingsContext";
import Link from "next/link";

interface University {
  id: string;
  name: string;
}

interface Faculty {
  id: string;
  name: string;
}

const MAX_FILE_SIZE_MB = 20;
const ALLOWED_EXTENSIONS = ["pdf", "doc", "docx", "ppt", "pptx"];

export default function UploadNotePage() {
  const { language } = useSettings();
  const fileInputRef = useRef<HTMLInputElement>(null);

  // States bagi Borang
  const [title, setTitle] = useState("");
  const [selectedUniversity, setSelectedUniversity] = useState("");
  const [selectedFaculty, setSelectedFaculty] = useState("");
  const [selectedField, setSelectedField] = useState("");
  const [subject, setSubject] = useState("");
  const [privacy, setPrivacy] = useState<"public" | "university">("public");
  const [file, setFile] = useState<File | null>(null);
  const [isDragging, setIsDragging] = useState(false);

  // States bagi Data Supabase & Status
  const [universities, setUniversities] = useState<University[]>([]);
  const [faculties, setFaculties] = useState<Faculty[]>([]);
  const [uploading, setUploading] = useState(false);
  const [message, setMessage] = useState<{
    type: "success" | "error";
    text: string;
  } | null>(null);

  // Kamus Bahasa (Localization Dictionary)
  const t = {
    ms: {
      title: "Muat Naik Nota",
      subtitle: "Kongsi pengetahuan anda bersama rakan-rakan yang lain.",
      step1: "1. Tajuk Nota",
      placeholderTitle: "Masukkan tajuk nota...",
      step2: "2. Universiti",
      selectUni: "Pilih Universiti",
      step3: "3. Fakulti",
      selectFaculty: "Pilih Fakulti",
      selectUniFirst: "Pilih Universiti dahulu",
      step4: "4. Bidang",
      selectField: "Pilih Bidang",
      step5: "5. Subjek",
      placeholderSubject: "Contoh: Struktur Data / Fizik",
      step6: "6. Privasi Nota",
      privacyPublic: "Awam (Semua Pelajar StudyShare)",
      privacyUni: "Universiti Sahaja",
      privacyHint: "Diambil secara automatik daripada Tetapan akaun anda.",
      step7: "7. Pilih Fail",
      dropLabel: "Pilih Fail atau Heret & Lepas di Sini",
      dropActive: "Lepaskan fail di sini...",
      fileTypes: "(PDF, DOC, DOCX, PPT, PPTX, Maksimum 20MB)",
      removeFile: "Buang fail",
      cancelBtn: "Batal",
      uploadBtn: "Muat Naik",
      uploadingBtn: "Memuat naik...",
      viewMyNotes: "Lihat Nota Saya",
      errorFillAll: "Sila isi semua maklumat borang dan pilih fail nota.",
      errorFileType:
        "Format fail tidak disokong. Sila pilih PDF, DOC, DOCX, PPT, atau PPTX.",
      errorFileSize: "Saiz fail melebihi had maksimum 20MB.",
      errorSession: "Sesi pengguna tidak dijumpai. Sila log masuk semula.",
      successMsg: "Nota berjaya dimuat naik!",
      errorUploadFail: "Gagal memuat naik nota.",
      slides: "slaid",
      pages: "mukasurat",
    },
    en: {
      title: "Upload Note",
      subtitle: "Share your knowledge with fellow students.",
      step1: "1. Note Title",
      placeholderTitle: "Enter note title...",
      step2: "2. University",
      selectUni: "Select University",
      step3: "3. Faculty",
      selectFaculty: "Select Faculty",
      selectUniFirst: "Select University first",
      step4: "4. Field",
      selectField: "Select Field",
      step5: "5. Subject",
      placeholderSubject: "e.g., Data Structures / Physics",
      step6: "6. Note Privacy",
      privacyPublic: "Public (All StudyShare Students)",
      privacyUni: "University Only",
      privacyHint: "Loaded automatically from your account Settings.",
      step7: "7. Select File",
      dropLabel: "Select File or Drag & Drop Here",
      dropActive: "Drop your file here...",
      fileTypes: "(PDF, DOC, DOCX, PPT, PPTX, Maximum 20MB)",
      removeFile: "Remove file",
      cancelBtn: "Cancel",
      uploadBtn: "Upload",
      uploadingBtn: "Uploading...",
      viewMyNotes: "View My Notes",
      errorFillAll: "Please fill in all form fields and select a note file.",
      errorFileType:
        "Unsupported file format. Please select PDF, DOC, DOCX, PPT, or PPTX.",
      errorFileSize: "File size exceeds the maximum limit of 20MB.",
      errorSession: "User session not found. Please log in again.",
      successMsg: "Note uploaded successfully!",
      errorUploadFail: "Failed to upload note.",
      slides: "slides",
      pages: "pages",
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

  // 1. Tarik senarai Universiti & tetapan Default Note Privacy pengguna dari Supabase
  useEffect(() => {
    async function fetchInitialData() {
      const { data: uniData, error: uniError } = await supabase
        .from("universities")
        .select("*")
        .order("name", { ascending: true });

      if (!uniError && uniData) {
        setUniversities(uniData);
      }

      const {
        data: { user },
      } = await supabase.auth.getUser();

      if (user) {
        const { data: profile } = await supabase
          .from("profiles")
          .select("default_note_privacy")
          .eq("id", user.id)
          .single();

        if (
          profile?.default_note_privacy === "public" ||
          profile?.default_note_privacy === "university"
        ) {
          setPrivacy(profile.default_note_privacy);
        }
      }
    }
    fetchInitialData();
  }, []);

  // 2. Tarik senarai Fakulti mengikut Universiti
  useEffect(() => {
    async function fetchFaculties() {
      if (!selectedUniversity) {
        setFaculties([]);
        setSelectedFaculty("");
        return;
      }

      const { data, error } = await supabase
        .from("faculties")
        .select("*")
        .eq("university_id", selectedUniversity)
        .order("name", { ascending: true });

      if (!error && data) {
        setFaculties(data);
      }
    }

    fetchFaculties();
  }, [selectedUniversity]);

  // Format saiz fail (KB / MB)
  const formatFileSize = (bytes: number) => {
    if (bytes < 1024 * 1024) {
      return `${(bytes / 1024).toFixed(1)} KB`;
    }
    return `${(bytes / (1024 * 1024)).toFixed(2)} MB`;
  };

  // Validasi fail yang dipilih / di-drop
  const validateAndSetFile = (selected: File) => {
    const ext = selected.name.split(".").pop()?.toLowerCase() || "";
    if (!ALLOWED_EXTENSIONS.includes(ext)) {
      setMessage({ type: "error", text: t.errorFileType });
      return;
    }
    if (selected.size > MAX_FILE_SIZE_MB * 1024 * 1024) {
      setMessage({ type: "error", text: t.errorFileSize });
      return;
    }
    setMessage(null);
    setFile(selected);
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      validateAndSetFile(e.target.files[0]);
    }
  };

  const handleDragOver = (e: React.DragEvent<HTMLLabelElement>) => {
    e.preventDefault();
    e.stopPropagation();
    setIsDragging(true);
  };

  const handleDragLeave = (e: React.DragEvent<HTMLLabelElement>) => {
    e.preventDefault();
    e.stopPropagation();
    setIsDragging(false);
  };

  const handleDrop = (e: React.DragEvent<HTMLLabelElement>) => {
    e.preventDefault();
    e.stopPropagation();
    setIsDragging(false);

    if (e.dataTransfer.files && e.dataTransfer.files[0]) {
      validateAndSetFile(e.dataTransfer.files[0]);
    }
  };

  const handleRemoveFile = (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setFile(null);
    if (fileInputRef.current) {
      fileInputRef.current.value = "";
    }
  };

  // Fungsi automatik untuk mengira mukasurat atau slaid
  const countDocumentPages = async (docFile: File): Promise<number> => {
    const ext = docFile.name.split(".").pop()?.toLowerCase() || "";

    if (ext === "pdf") {
      try {
        const pdfjsLib = await import("pdfjs-dist");
        pdfjsLib.GlobalWorkerOptions.workerSrc = `//cdnjs.cloudflare.com/ajax/libs/pdf.js/${pdfjsLib.version}/pdf.worker.min.mjs`;

        const arrayBuffer = await docFile.arrayBuffer();
        const pdf = await pdfjsLib.getDocument({ data: arrayBuffer }).promise;
        return pdf.numPages || 1;
      } catch (err) {
        console.warn("Kiraan PDF gagal, guna anggaran asas:", err);
        return 1;
      }
    }

    if (["pptx", "ppt"].includes(ext)) {
      return Math.max(1, Math.round(docFile.size / (250 * 1024)));
    }

    if (["docx", "doc"].includes(ext)) {
      return Math.max(1, Math.round(docFile.size / (150 * 1024)));
    }

    return 1;
  };

  // Jana Thumbnail Muka Surat 1 PDF
  const generatePdfThumbnail = async (pdfFile: File): Promise<Blob | null> => {
    try {
      if (!pdfFile.type.includes("pdf")) return null;

      const pdfjsLib = await import("pdfjs-dist");
      pdfjsLib.GlobalWorkerOptions.workerSrc = `//cdnjs.cloudflare.com/ajax/libs/pdf.js/${pdfjsLib.version}/pdf.worker.min.mjs`;

      const arrayBuffer = await pdfFile.arrayBuffer();
      const pdf = await pdfjsLib.getDocument({ data: arrayBuffer }).promise;
      const page = await pdf.getPage(1);

      const viewport = page.getViewport({ scale: 0.8 });
      const canvas = document.createElement("canvas");
      const context = canvas.getContext("2d");

      if (!context) return null;

      canvas.height = viewport.height;
      canvas.width = viewport.width;

      await page.render({ canvasContext: context, viewport }).promise;

      return new Promise((resolve) => {
        canvas.toBlob((blob) => resolve(blob), "image/jpeg", 0.85);
      });
    } catch (err) {
      console.warn("Janaan thumbnail diabaikan:", err);
      return null;
    }
  };

  // Logik Muat Naik ke Supabase
  const handleUpload = async (e: React.FormEvent) => {
    e.preventDefault();

    if (
      !title.trim() ||
      !selectedUniversity ||
      !selectedFaculty ||
      !selectedField ||
      !subject.trim() ||
      !file
    ) {
      setMessage({ type: "error", text: t.errorFillAll });
      return;
    }

    setUploading(true);
    setMessage(null);

    try {
      // 1. Ambil ID pengguna semasa
      const {
        data: { user },
        error: userError,
      } = await supabase.auth.getUser();

      if (userError || !user) {
        throw new Error(t.errorSession);
      }

      // 2. Kira bilangan mukasurat/slaid fail
      const totalPages = await countDocumentPages(file);

      // 3. Muat Naik Fail ke Storage Bucket ('notes')
      const fileExt = file.name.split(".").pop();
      const fileName = `${Date.now()}_${Math.random().toString(36).substring(2)}.${fileExt}`;

      const { data: uploadData, error: uploadError } = await supabase.storage
        .from("notes")
        .upload(fileName, file);

      if (uploadError) throw uploadError;

      // 4. Ambil Public URL untuk fail
      const { data: urlData } = supabase.storage
        .from("notes")
        .getPublicUrl(uploadData.path);

      // 5. Jana & Muat Naik Gambar Pratonton jika PDF
      let thumbnailUrl: string | null = null;
      const thumbnailBlob = await generatePdfThumbnail(file);

      if (thumbnailBlob) {
        const thumbName = `thumb_${Date.now()}_${Math.random().toString(36).substring(2)}.jpg`;
        const { data: thumbData, error: thumbError } = await supabase.storage
          .from("notes")
          .upload(thumbName, thumbnailBlob, { contentType: "image/jpeg" });

        if (!thumbError && thumbData) {
          const { data: thumbUrlData } = supabase.storage
            .from("notes")
            .getPublicUrl(thumbData.path);
          thumbnailUrl = thumbUrlData.publicUrl;
        }
      }

      // 6. Simpan rekod nota baharu ke Pangkalan Data (termasuk lajur privacy)
      const { error: dbError } = await supabase.from("notes").insert([
        {
          title: title.trim(),
          university_id: selectedUniversity,
          faculty_id: selectedFaculty,
          field: selectedField,
          subject: subject.trim(),
          file_url: urlData.publicUrl,
          thumbnail_url: thumbnailUrl,
          pages: totalPages,
          views: 0,
          likes: 0,
          downloads: 0,
          privacy: privacy,
          user_id: user.id,
        },
      ]);

      if (dbError) throw dbError;

      const isPresentation =
        file.name.toLowerCase().endsWith(".ppt") ||
        file.name.toLowerCase().endsWith(".pptx");

      setMessage({
        type: "success",
        text: `${t.successMsg} (${totalPages} ${isPresentation ? t.slides : t.pages})`,
      });

      // Reset Borang
      setTitle("");
      setSelectedUniversity("");
      setSelectedFaculty("");
      setSelectedField("");
      setSubject("");
      setFile(null);
      if (fileInputRef.current) {
        fileInputRef.current.value = "";
      }
    } catch (error: any) {
      setMessage({
        type: "error",
        text: error.message || t.errorUploadFail,
      });
    } finally {
      setUploading(false);
    }
  };

  return (
    <main className="p-4 sm:p-6 lg:p-8 flex items-center justify-center min-h-[calc(100vh-4rem)] bg-slate-50 dark:bg-[#050914] transition-colors duration-200">
      <div className="w-full max-w-2xl bg-white dark:bg-[#0c1427]/80 border border-slate-200 dark:border-slate-800 rounded-3xl p-6 sm:p-8 shadow-sm dark:shadow-2xl">
        {/* Form Header */}
        <div className="mb-6">
          <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900 dark:text-white tracking-tight">
            {t.title}
          </h1>
          <p className="text-sm text-slate-500 dark:text-gray-400 mt-1">
            {t.subtitle}
          </p>
        </div>

        {/* Mesej Status */}
        {message && (
          <div
            className={`p-4 rounded-xl text-xs sm:text-sm font-medium mb-6 flex flex-col sm:flex-row sm:items-center justify-between gap-3 ${
              message.type === "success"
                ? "bg-emerald-500/10 border border-emerald-500/30 text-emerald-700 dark:text-emerald-400"
                : "bg-red-500/10 border border-red-500/30 text-red-700 dark:text-red-400"
            }`}
          >
            <span>{message.text}</span>
            {message.type === "success" && (
              <Link
                href="/dashboard/my-notes"
                className="text-xs font-bold underline underline-offset-2 whitespace-nowrap hover:opacity-80"
              >
                {t.viewMyNotes} →
              </Link>
            )}
          </div>
        )}

        {/* Form Borang */}
        <form onSubmit={handleUpload} className="space-y-5">
          {/* 1. Tajuk Nota */}
          <div>
            <label className="block text-xs font-bold text-slate-700 dark:text-gray-300 mb-2 uppercase tracking-wider">
              {t.step1}
            </label>
            <input
              type="text"
              required
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder={t.placeholderTitle}
              className="w-full bg-slate-50 dark:bg-[#050914] border border-slate-200 dark:border-slate-700/80 rounded-xl px-4 py-3 text-sm text-slate-900 dark:text-white placeholder-slate-400 dark:placeholder-gray-500 focus:outline-none focus:border-cyan-500 dark:focus:border-cyan-400 transition-colors"
            />
          </div>

          {/* 2. Universiti & 3. Fakulti */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-bold text-slate-700 dark:text-gray-300 mb-2 uppercase tracking-wider">
                {t.step2}
              </label>
              <select
                required
                value={selectedUniversity}
                onChange={(e) => setSelectedUniversity(e.target.value)}
                className="w-full bg-slate-50 dark:bg-[#050914] border border-slate-200 dark:border-slate-700/80 rounded-xl px-4 py-3 text-sm text-slate-900 dark:text-white focus:outline-none focus:border-cyan-500 dark:focus:border-cyan-400 transition-colors cursor-pointer"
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
              <label className="block text-xs font-bold text-slate-700 dark:text-gray-300 mb-2 uppercase tracking-wider">
                {t.step3}
              </label>
              <select
                required
                value={selectedFaculty}
                onChange={(e) => setSelectedFaculty(e.target.value)}
                disabled={!selectedUniversity}
                className="w-full bg-slate-50 dark:bg-[#050914] border border-slate-200 dark:border-slate-700/80 rounded-xl px-4 py-3 text-sm text-slate-900 dark:text-white focus:outline-none focus:border-cyan-500 dark:focus:border-cyan-400 transition-colors disabled:opacity-50 disabled:cursor-not-allowed cursor-pointer"
              >
                <option value="" disabled>
                  {selectedUniversity ? t.selectFaculty : t.selectUniFirst}
                </option>
                {faculties.map((fac) => (
                  <option key={fac.id} value={fac.id}>
                    {fac.name}
                  </option>
                ))}
              </select>
            </div>
          </div>

          {/* 4. Bidang & 5. Subjek */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-bold text-slate-700 dark:text-gray-300 mb-2 uppercase tracking-wider">
                {t.step4}
              </label>
              <select
                required
                value={selectedField}
                onChange={(e) => setSelectedField(e.target.value)}
                className="w-full bg-slate-50 dark:bg-[#050914] border border-slate-200 dark:border-slate-700/80 rounded-xl px-4 py-3 text-sm text-slate-900 dark:text-white focus:outline-none focus:border-cyan-500 dark:focus:border-cyan-400 transition-colors cursor-pointer"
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
              <label className="block text-xs font-bold text-slate-700 dark:text-gray-300 mb-2 uppercase tracking-wider">
                {t.step5}
              </label>
              <input
                type="text"
                required
                value={subject}
                onChange={(e) => setSubject(e.target.value)}
                placeholder={t.placeholderSubject}
                className="w-full bg-slate-50 dark:bg-[#050914] border border-slate-200 dark:border-slate-700/80 rounded-xl px-4 py-3 text-sm text-slate-900 dark:text-white placeholder-slate-400 dark:placeholder-gray-500 focus:outline-none focus:border-cyan-500 dark:focus:border-cyan-400 transition-colors"
              />
            </div>
          </div>

          {/* 6. Privasi Nota */}
          <div>
            <label className="block text-xs font-bold text-slate-700 dark:text-gray-300 mb-2 uppercase tracking-wider">
              {t.step6}
            </label>
            <select
              value={privacy}
              onChange={(e) =>
                setPrivacy(e.target.value as "public" | "university")
              }
              className="w-full bg-slate-50 dark:bg-[#050914] border border-slate-200 dark:border-slate-700/80 rounded-xl px-4 py-3 text-sm text-slate-900 dark:text-white focus:outline-none focus:border-cyan-500 dark:focus:border-cyan-400 transition-colors cursor-pointer"
            >
              <option value="public">{t.privacyPublic}</option>
              <option value="university">{t.privacyUni}</option>
            </select>
            <p className="text-[11px] text-slate-500 dark:text-gray-400 mt-1.5">
              {t.privacyHint}
            </p>
          </div>

          {/* 7. Pilih Fail (Drag & Drop Sebenar) */}
          <div>
            <label className="block text-xs font-bold text-slate-700 dark:text-gray-300 mb-2 uppercase tracking-wider">
              {t.step7}
            </label>
            <label
              onDragOver={handleDragOver}
              onDragLeave={handleDragLeave}
              onDrop={handleDrop}
              className={`border-2 border-dashed rounded-2xl p-8 flex flex-col items-center justify-center text-center cursor-pointer transition-all group ${
                isDragging
                  ? "border-cyan-500 bg-cyan-500/10 dark:bg-cyan-500/10 scale-[1.01]"
                  : file
                    ? "border-cyan-500/60 bg-cyan-50/50 dark:bg-[#050914]"
                    : "border-slate-300 dark:border-slate-700 hover:border-cyan-500/60 bg-slate-50/70 dark:bg-[#050914]/60 hover:bg-slate-50 dark:hover:bg-[#050914]"
              }`}
            >
              <input
                ref={fileInputRef}
                type="file"
                accept=".pdf,.doc,.docx,.ppt,.pptx"
                onChange={handleFileChange}
                className="hidden"
              />

              {file ? (
                <div className="w-full max-w-md flex items-center justify-between gap-3 bg-white dark:bg-[#0c1427] border border-slate-200 dark:border-slate-700 rounded-xl p-3.5 shadow-sm">
                  <div className="flex items-center gap-3 min-w-0 text-left">
                    <div className="px-2.5 py-1.5 rounded-lg bg-cyan-500/10 text-cyan-600 dark:text-cyan-400 text-xs font-bold uppercase shrink-0">
                      {file.name.split(".").pop()}
                    </div>
                    <div className="min-w-0">
                      <p className="text-sm font-semibold text-slate-900 dark:text-white truncate">
                        {file.name}
                      </p>
                      <p className="text-xs text-slate-500 dark:text-gray-400">
                        {formatFileSize(file.size)}
                      </p>
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={handleRemoveFile}
                    title={t.removeFile}
                    className="p-1.5 rounded-lg text-slate-400 hover:text-red-500 hover:bg-red-500/10 transition-colors shrink-0"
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
                        d="M6 18L18 6M6 6l12 12"
                      />
                    </svg>
                  </button>
                </div>
              ) : (
                <>
                  <div className="p-3.5 rounded-full bg-cyan-500/10 text-cyan-600 dark:text-cyan-400 mb-3 group-hover:scale-110 transition-transform">
                    <svg
                      className="w-8 h-8"
                      fill="none"
                      stroke="currentColor"
                      viewBox="0 0 24 24"
                    >
                      <path
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        strokeWidth="2"
                        d="M7 16a4 4 0 01-.88-7.903A5 5 0 1115.9 6L16 6a5 5 0 011 9.9M15 13l-3-3m0 0l-3 3m3-3v12"
                      />
                    </svg>
                  </div>
                  <span className="text-sm font-bold text-cyan-600 dark:text-cyan-400">
                    {isDragging ? t.dropActive : t.dropLabel}
                  </span>
                  <span className="text-xs text-slate-500 dark:text-gray-400 mt-1">
                    {t.fileTypes}
                  </span>
                </>
              )}
            </label>
          </div>

          {/* Action Buttons */}
          <div className="flex items-center justify-end gap-3 pt-4 border-t border-slate-200 dark:border-slate-800/80">
            <Link
              href="/dashboard"
              className="px-5 py-2.5 rounded-xl text-xs font-bold text-slate-700 dark:text-gray-300 bg-slate-100 dark:bg-slate-800/80 hover:bg-slate-200 dark:hover:bg-slate-800 transition-colors"
            >
              {t.cancelBtn}
            </Link>
            <button
              type="submit"
              disabled={uploading}
              className="px-6 py-2.5 rounded-xl text-xs font-bold text-white dark:text-slate-950 bg-cyan-500 dark:bg-cyan-400 hover:bg-cyan-600 dark:hover:bg-cyan-300 transition-colors disabled:opacity-50 cursor-pointer shadow-lg shadow-cyan-500/20 inline-flex items-center gap-2"
            >
              {uploading && (
                <svg
                  className="w-3.5 h-3.5 animate-spin"
                  fill="none"
                  viewBox="0 0 24 24"
                >
                  <circle
                    className="opacity-25"
                    cx="12"
                    cy="12"
                    r="10"
                    stroke="currentColor"
                    strokeWidth="4"
                  />
                  <path
                    className="opacity-75"
                    fill="currentColor"
                    d="M4 12a8 8 0 018-8v8H4z"
                  />
                </svg>
              )}
              {uploading ? t.uploadingBtn : t.uploadBtn}
            </button>
          </div>
        </form>
      </div>
    </main>
  );
}
