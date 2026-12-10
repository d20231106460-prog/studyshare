"use client";

import { useState, useEffect } from "react";
import { supabase } from "@/lib/supabase";
import Link from "next/link";
import { useSettings } from "@/app/SettingsContext";

interface FieldCategory {
  id: string;
  name: string;
  description: string;
  fieldKey: string;
  image: string;
  notes_count: number;
}

export default function FieldsPage() {
  const { language } = useSettings();
  const [fieldsList, setFieldsList] = useState<FieldCategory[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState("");

  // Kamus Bahasa (Localization Dictionary)
  const t = {
    ms: {
      title: "Bidang Akademik",
      subtitle:
        "Pilih bidang pengajian untuk meneroka bahan pembelajaran dari pelbagai universiti.",
      searchPlaceholder: "Cari bidang...",
      loadingText: "Memuatkan senarai bidang...",
      noFields: "Tiada bidang yang mempunyai nota pada masa ini.",
      notesLabel: "Nota",
      exploreBtn: "Terokai",
    },
    en: {
      title: "Academic Fields",
      subtitle:
        "Select a field of study to explore learning materials from various universities.",
      searchPlaceholder: "Search fields...",
      loadingText: "Loading fields list...",
      noFields: "No academic fields currently contain notes.",
      notesLabel: "Notes",
      exploreBtn: "Explore",
    },
  }[language];

  useEffect(() => {
    fetchFieldsWithCounts();
  }, []);

  async function fetchFieldsWithCounts() {
    try {
      setLoading(true);

      const { data: notesData, error } = await supabase
        .from("notes")
        .select("field");

      if (error) {
        console.error("Ralat mengambil data:", error);
        return;
      }

      // Senarai 12 Bidang Utama bersama Terjemahan BM / EN
      const masterList = [
        {
          id: "sains-komputer-tm",
          name:
            language === "en" ? "Computer Science & IT" : "Sains Komputer & TM",
          description:
            language === "en"
              ? "Programming, databases, cybersecurity, AI, and web development."
              : "Pengaturcaraan, pangkalan data, keselamatan siber, AI, dan pembangunan web.",
          fieldKey: "Sains Komputer",
          image:
            "https://images.unsplash.com/photo-1517694712202-14dd9538aa97?auto=format&fit=crop&w=600&q=80",
        },
        {
          id: "kejuruteraan-seni-bina",
          name:
            language === "en"
              ? "Engineering & Built Environment"
              : "Kejuruteraan & Alam Bina",
          description:
            language === "en"
              ? "Civil, electrical, mechanical, software engineering, and architectural design."
              : "Kejuruteraan awam, elektrik, mekanikal, perisian, dan reka bentuk seni bina.",
          fieldKey: "Kejuruteraan",
          image:
            "https://images.unsplash.com/photo-1581092160607-ee22621dd758?auto=format&fit=crop&w=600&q=80",
        },
        {
          id: "sains-gunaan-matematik",
          name:
            language === "en"
              ? "Applied Sciences & Mathematics"
              : "Sains Gunaan & Matematik",
          description:
            language === "en"
              ? "Calculus, statistics, discrete math, physics, chemistry, and biology."
              : "Kalkulus, statistik, matematik diskret, fizik, kimia, dan biologi.",
          fieldKey: "Matematik",
          image:
            "https://images.unsplash.com/photo-1509228468518-180dd4864904?auto=format&fit=crop&w=600&q=80",
        },
        {
          id: "perniagaan-perakaunan",
          name:
            language === "en"
              ? "Business & Management"
              : "Perniagaan & Pengurusan",
          description:
            language === "en"
              ? "Accounting, finance, marketing, entrepreneurship, and HR management."
              : "Perakaunan, kewangan, pemasaran, keusahawanan, dan pengurusan sumber manusia.",
          fieldKey: "Perniagaan",
          image:
            "https://images.unsplash.com/photo-1460925895917-afdab827c52f?auto=format&fit=crop&w=600&q=80",
        },
        {
          id: "sains-kesihatan-perubatan",
          name:
            language === "en"
              ? "Health Sciences & Medicine"
              : "Sains Kesihatan & Perubatan",
          description:
            language === "en"
              ? "Anatomy, pharmacy, nursing, biomedicine, and public health."
              : "Anatomi, farmasi, kejururawatan, bioperubatan, dan kesihatan awam.",
          fieldKey: "Sains Kesihatan",
          image:
            "https://images.unsplash.com/photo-1576091160399-112ba8d25d1d?auto=format&fit=crop&w=600&q=80",
        },
        {
          id: "sains-sosial-kemanusiaan",
          name:
            language === "en"
              ? "Social Sciences & Psychology"
              : "Sains Sosial & Psikologi",
          description:
            language === "en"
              ? "Psychology, sociology, political science, mass communication, and international relations."
              : "Psikologi, sosiologi, sains politik, komunikasi massa, dan hubungan antarabangsa.",
          fieldKey: "Sains Sosial",
          image:
            "https://images.unsplash.com/photo-1529156069898-49953e39b3ac?auto=format&fit=crop&w=600&q=80",
        },
        {
          id: "pendidikan-bahasa",
          name:
            language === "en" ? "Education & Languages" : "Pendidikan & Bahasa",
          description:
            language === "en"
              ? "Pedagogy, Malay studies, English language, linguistics, and teaching strategies."
              : "Pedagogi, pengajian bahasa Melayu, bahasa Inggeris, linguistik, dan strategi pengajaran.",
          fieldKey: "Pendidikan",
          image:
            "https://images.unsplash.com/photo-1456513080510-7bf3a84b82f8?auto=format&fit=crop&w=600&q=80",
        },
        {
          id: "undang-undang-syariah",
          name: language === "en" ? "Law & Syariah" : "Undang-Undang & Syariah",
          description:
            language === "en"
              ? "Civil law, criminal law, comparative law, and Islamic jurisprudence."
              : "Akta sivil, undang-undang jenayah, perbandingan undang-undang, dan syariah.",
          fieldKey: "Undang-Undang",
          image:
            "https://images.unsplash.com/photo-1589829545856-d10d557cf95f?auto=format&fit=crop&w=600&q=80",
        },
        {
          id: "seni-kreatif-media",
          name:
            language === "en"
              ? "Creative Arts & Media"
              : "Seni Kreatif & Media",
          description:
            language === "en"
              ? "Graphic design, multimedia, broadcasting, fine arts, and photography."
              : "Reka bentuk grafik, multimedia, penyiaran, seni halus, dan fotografi.",
          fieldKey: "Seni Kreatif",
          image:
            "https://images.unsplash.com/photo-1513364776144-60967b0f800f?auto=format&fit=crop&w=600&q=80",
        },
        {
          id: "pertanian-biotek",
          name:
            language === "en"
              ? "Agricultural Science & Biotech"
              : "Sains Pertanian & Bio-Tek",
          description:
            language === "en"
              ? "Crop science, animal husbandry, plant biotechnology, and environmental science."
              : "Sains tanaman, penternakan, bioteknologi tumbuhan, dan sains alam sekitar.",
          fieldKey: "Pertanian",
          image:
            "https://images.unsplash.com/photo-1500937386664-56d1dfef3854?auto=format&fit=crop&w=600&q=80",
        },
        {
          id: "hospitaliti-kulinari",
          name:
            language === "en"
              ? "Hospitality & Culinary"
              : "Hospitaliti & Kuliner",
          description:
            language === "en"
              ? "Hotel management, tourism, culinary arts, and food service management."
              : "Pengurusan hotel, pelancongan, seni kulinari, dan pengurusan perkhidmatan makanan.",
          fieldKey: "Hospitaliti",
          image:
            "https://images.unsplash.com/photo-1555396273-367ea4eb4db5?auto=format&fit=crop&w=600&q=80",
        },
        {
          id: "pengajian-islam",
          name:
            language === "en"
              ? "Islamic Studies & Civilization"
              : "Pengajian Islam & Tamadun",
          description:
            language === "en"
              ? "Usuluddin, Syariah, Usul Fiqh, Islamic propagation, and history of Islamic civilization."
              : "Usuluddin, Syariah, Usul Fiqh, dakwah, dan sejarah tamadun Islam.",
          fieldKey: "Pengajian Islam",
          image:
            "https://images.unsplash.com/photo-1584551246679-0daf3d275d0f?auto=format&fit=crop&w=600&q=80",
        },
      ];

      // Kira bilangan nota bagi setiap bidang & TAPIS HANYA BIDANG > 0 NOTA
      const activeFields = masterList
        .map((item) => {
          const count = notesData
            ? notesData.filter(
                (note) =>
                  note.field &&
                  note.field
                    .toLowerCase()
                    .includes(item.fieldKey.toLowerCase()),
              ).length
            : 0;

          return {
            ...item,
            notes_count: count,
          };
        })
        .filter((item) => item.notes_count > 0);

      setFieldsList(activeFields);
    } catch (err) {
      console.error("Gagal memuatkan bidang:", err);
    } finally {
      setLoading(false);
    }
  }

  const filteredFields = fieldsList.filter(
    (item) =>
      item.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      item.description.toLowerCase().includes(searchTerm.toLowerCase()),
  );

  return (
    <main className="p-6 lg:p-8">
      <div className="max-w-7xl mx-auto space-y-6">
        <div>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-white tracking-tight">
            {t.title}
          </h1>
          <p className="text-sm text-gray-400 mt-1">{t.subtitle}</p>
        </div>

        <div className="relative max-w-md">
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

        {loading ? (
          <div className="p-12 text-center text-gray-400 font-medium">
            {t.loadingText}
          </div>
        ) : filteredFields.length === 0 ? (
          <div className="p-12 text-center text-gray-400 bg-[#0c1427]/40 border border-slate-800 rounded-3xl">
            {t.noFields}
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 pt-2">
            {filteredFields.map((field) => (
              <div
                key={field.id}
                className="bg-[#0c1427]/90 border border-slate-800/90 hover:border-cyan-500/50 rounded-2xl flex flex-col justify-between group transition-all duration-300 hover:-translate-y-1 shadow-xl relative overflow-hidden"
              >
                {/* GAMBAR ILUSTRASI BIDANG */}
                <div className="w-full h-36 relative overflow-hidden bg-slate-900">
                  <img
                    src={field.image}
                    alt={field.name}
                    className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500 opacity-80"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-[#0c1427] via-transparent to-black/20" />

                  <span className="absolute top-3 right-3 text-xs font-bold text-gray-200 bg-slate-950/80 backdrop-blur-md px-3 py-1 rounded-full border border-slate-700/80 shadow-md">
                    {field.notes_count} {t.notesLabel}
                  </span>
                </div>

                {/* KANDUNGAN KAD */}
                <div className="p-6 pt-2 flex flex-col justify-between flex-1">
                  <div>
                    <h3 className="text-lg font-bold text-white group-hover:text-cyan-400 transition-colors mb-2">
                      {field.name}
                    </h3>
                    <p className="text-xs text-gray-400 line-clamp-2 leading-relaxed mb-6">
                      {field.description}
                    </p>
                  </div>

                  {/* BUTANG TEROKAI */}
                  <div className="pt-4 border-t border-slate-800/80 flex items-center justify-end">
                    <Link
                      href={`/dashboard/search?field=${encodeURIComponent(
                        field.fieldKey,
                      )}`}
                      className="inline-flex items-center gap-1.5 text-xs font-bold text-cyan-400 hover:text-cyan-300 transition-all group-hover:translate-x-1"
                    >
                      {t.exploreBtn}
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
                          d="M14 5l7 7m0 0l-7 7m7-7H3"
                        />
                      </svg>
                    </Link>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </main>
  );
}
