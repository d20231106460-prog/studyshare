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

export default function UploadNotePage() {
  const { language } = useSettings();

  // States bagi Borang
  const [title, setTitle] = useState("");
  const [selectedUniversity, setSelectedUniversity] = useState("");
  const [selectedFaculty, setSelectedFaculty] = useState("");
  const [selectedField, setSelectedField] = useState("");
  const [subject, setSubject] = useState("");
  const [file, setFile] = useState<File | null>(null);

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
      step6: "6. Pilih Fail",
      dropLabel: "Pilih Fail atau Heret & Lepas di Sini",
      fileTypes: "(PDF, DOC, DOCX, PPT, PPTX, Maksimum 20MB)",
      cancelBtn: "Batal",
      uploadBtn: "Muat Naik",
      uploadingBtn: "Memuat naik...",
      errorFillAll: "Sila isi semua maklumat borang dan pilih fail nota.",
      errorSession: "Sesi pengguna tidak dijumpai. Sila log masuk semula.",
      successMsg: "Nota berjaya dimuat naik!",
      errorUploadFail: "Gagal memuat naik nota.",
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
      step6: "6. Select File",
      dropLabel: "Select File or Drag & Drop Here",
      fileTypes: "(PDF, DOC, DOCX, PPT, PPTX, Maximum 20MB)",
      cancelBtn: "Cancel",
      uploadBtn: "Upload",
      uploadingBtn: "Uploading...",
      errorFillAll: "Please fill in all form fields and select a note file.",
      errorSession: "User session not found. Please log in again.",
      successMsg: "Note uploaded successfully!",
      errorUploadFail: "Failed to upload note.",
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

  // 1. Tarik senarai Universiti dari Supabase
  useEffect(() => {
    async function fetchUniversities() {
      const { data, error } = await supabase
        .from("universities")
        .select("*")
        .order("name", { ascending: true });

      if (!error && data) {
        setUniversities(data);
      }
    }
    fetchUniversities();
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

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      setFile(e.target.files[0]);
    }
  };

  // Fungsi automatik untuk mengira mukasurat atau slaid
  const countDocumentPages = async (docFile: File): Promise<number> => {
    const ext = docFile.name.split(".").pop()?.toLowerCase() || "";

    // A. Pengiraan Mukasurat PDF Sebenar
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

    // B. Anggaran Slaid Presentation (PPTX / PPT) berdasarkan saiz fail (Purata 250KB / Slaid)
    if (["pptx", "ppt"].includes(ext)) {
      const estimatedSlides = Math.max(
        1,
        Math.round(docFile.size / (250 * 1024)),
      );
      return estimatedSlides;
    }

    // C. Anggaran Mukasurat Dokumen (DOCX / DOC / XLSX) (Purata 150KB / Page)
    if (["docx", "doc", "xlsx", "xls"].includes(ext)) {
      const estimatedPages = Math.max(
        1,
        Math.round(docFile.size / (150 * 1024)),
      );
      return estimatedPages;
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

      await page.render({ canvasContext: context, viewport: viewport }).promise;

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
      !title ||
      !selectedUniversity ||
      !selectedFaculty ||
      !selectedField ||
      !subject ||
      !file
    ) {
      setMessage({
        type: "error",
        text: t.errorFillAll,
      });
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

      // 6. Simpan rekod nota baharu ke Pangkalan Data (termasuk pages & views)
      const { error: dbError } = await supabase.from("notes").insert([
        {
          title,
          university_id: selectedUniversity,
          faculty_id: selectedFaculty,
          field: selectedField,
          subject,
          file_url: urlData.publicUrl,
          thumbnail_url: thumbnailUrl,
          pages: totalPages,
          views: 0,
          user_id: user.id,
        },
      ]);

      if (dbError) throw dbError;

      setMessage({
        type: "success",
        text: `${t.successMsg} (${totalPages} ${file.name.endsWith(".ppt") || file.name.endsWith(".pptx") ? "slaid" : "mukasurat"})`,
      });

      // Reset Borang
      setTitle("");
      setSelectedUniversity("");
      setSelectedFaculty("");
      setSelectedField("");
      setSubject("");
      setFile(null);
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
    <main className="p-6 lg:p-8 flex items-center justify-center">
      <div className="w-full max-w-2xl bg-[#0c1427]/80 border border-slate-800 rounded-3xl p-6 sm:p-8 backdrop-blur-md shadow-2xl">
        {/* Form Header */}
        <div className="mb-6">
          <h1 className="text-2xl sm:text-3xl font-extrabold text-white tracking-tight">
            {t.title}
          </h1>
          <p className="text-sm text-gray-400 mt-1">{t.subtitle}</p>
        </div>

        {/* Mesej Status */}
        {message && (
          <div
            className={`p-4 rounded-xl text-xs sm:text-sm font-medium mb-6 ${
              message.type === "success"
                ? "bg-emerald-500/10 border border-emerald-500/30 text-emerald-400"
                : "bg-red-500/10 border border-red-500/30 text-red-400"
            }`}
          >
            {message.text}
          </div>
        )}

        {/* Form Borang */}
        <form onSubmit={handleUpload} className="space-y-5">
          {/* 1. Tajuk Nota */}
          <div>
            <label className="block text-xs font-bold text-gray-300 mb-2 uppercase tracking-wider">
              {t.step1}
            </label>
            <input
              type="text"
              required
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder={t.placeholderTitle}
              className="w-full bg-[#050914] border border-slate-700/80 rounded-xl px-4 py-3 text-sm text-white placeholder-gray-500 focus:outline-none focus:border-cyan-400 transition-colors"
            />
          </div>

          {/* 2. Universiti & 3. Fakulti */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-bold text-gray-300 mb-2 uppercase tracking-wider">
                {t.step2}
              </label>
              <select
                required
                value={selectedUniversity}
                onChange={(e) => setSelectedUniversity(e.target.value)}
                className="w-full bg-[#050914] border border-slate-700/80 rounded-xl px-4 py-3 text-sm text-white focus:outline-none focus:border-cyan-400 transition-colors cursor-pointer"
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
              <label className="block text-xs font-bold text-gray-300 mb-2 uppercase tracking-wider">
                {t.step3}
              </label>
              <select
                required
                value={selectedFaculty}
                onChange={(e) => setSelectedFaculty(e.target.value)}
                disabled={!selectedUniversity}
                className="w-full bg-[#050914] border border-slate-700/80 rounded-xl px-4 py-3 text-sm text-white focus:outline-none focus:border-cyan-400 transition-colors disabled:opacity-50 disabled:cursor-not-allowed cursor-pointer"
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
              <label className="block text-xs font-bold text-gray-300 mb-2 uppercase tracking-wider">
                {t.step4}
              </label>
              <select
                required
                value={selectedField}
                onChange={(e) => setSelectedField(e.target.value)}
                className="w-full bg-[#050914] border border-slate-700/80 rounded-xl px-4 py-3 text-sm text-white focus:outline-none focus:border-cyan-400 transition-colors cursor-pointer"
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
              <label className="block text-xs font-bold text-gray-300 mb-2 uppercase tracking-wider">
                {t.step5}
              </label>
              <input
                type="text"
                required
                value={subject}
                onChange={(e) => setSubject(e.target.value)}
                placeholder={t.placeholderSubject}
                className="w-full bg-[#050914] border border-slate-700/80 rounded-xl px-4 py-3 text-sm text-white placeholder-gray-500 focus:outline-none focus:border-cyan-400 transition-colors"
              />
            </div>
          </div>

          {/* 6. Pilih Fail */}
          <div>
            <label className="block text-xs font-bold text-gray-300 mb-2 uppercase tracking-wider">
              {t.step6}
            </label>
            <label className="border-2 border-dashed border-slate-700 hover:border-cyan-500/60 rounded-2xl p-8 flex flex-col items-center justify-center text-center cursor-pointer bg-[#050914]/60 hover:bg-[#050914] transition-all group">
              <input
                type="file"
                accept=".pdf,.doc,.docx,.ppt,.pptx"
                onChange={handleFileChange}
                className="hidden"
              />
              <div className="p-3.5 rounded-full bg-cyan-500/10 text-cyan-400 mb-3 group-hover:scale-110 transition-transform">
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
              {file ? (
                <span className="text-sm font-semibold text-cyan-400 truncate max-w-xs">
                  {file.name}
                </span>
              ) : (
                <>
                  <span className="text-sm font-bold text-cyan-400">
                    {t.dropLabel}
                  </span>
                  <span className="text-xs text-gray-400 mt-1">
                    {t.fileTypes}
                  </span>
                </>
              )}
            </label>
          </div>

          {/* Action Buttons */}
          <div className="flex items-center justify-end gap-3 pt-4 border-t border-slate-800/80">
            <a
              href="/dashboard"
              className="px-5 py-2.5 rounded-xl text-xs font-bold text-gray-300 hover:text-white bg-slate-800/80 hover:bg-slate-800 transition-colors"
            >
              {t.cancelBtn}
            </a>
            <button
              type="submit"
              disabled={uploading}
              className="px-6 py-2.5 rounded-xl text-xs font-bold text-slate-950 bg-cyan-400 hover:bg-cyan-300 transition-colors disabled:opacity-50 cursor-pointer shadow-lg shadow-cyan-500/20"
            >
              {uploading ? t.uploadingBtn : t.uploadBtn}
            </button>
          </div>
        </form>
      </div>
    </main>
  );
}
