"use client";

import { useState, useEffect } from "react";
import { supabase } from "@/lib/supabase";
import Link from "next/link";

interface CourseCategory {
  id: string;
  code: string;
  name: string;
  description: string;
  lecturer_name: string;
  subjectKey: string;
  image: string;
  notes_count: number;
}

export default function CoursesPage() {
  const [isSidebarOpen, setIsSidebarOpen] = useState(true);
  const [coursesList, setCoursesList] = useState<CourseCategory[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState("");

  // Modal State untuk Sertai / Cipta Kelas
  const [showJoinModal, setShowJoinModal] = useState(false);
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [joinCode, setJoinCode] = useState("");
  const [newCourseName, setNewCourseName] = useState("");
  const [newCourseCode, setNewCourseCode] = useState("");

  useEffect(() => {
    fetchCoursesWithCounts();
  }, []);

  async function fetchCoursesWithCounts() {
    setLoading(true);

    const { data: notesData } = await supabase.from("notes").select("subject");

    // Senarai Kursus/Subjek Utama
    const masterList = [
      {
        id: "snt201-java",
        code: "SNT201",
        name: "Pengaturcaraan Java",
        description:
          "Asas OOP, kelas, objek, warisan (inheritance), dan exception handling.",
        lecturer_name: "Dr. Azman Ali",
        subjectKey: "Java",
        image:
          "https://images.unsplash.com/photo-1555066931-4365d14bab8c?auto=format&fit=crop&w=600&q=80",
      },
      {
        id: "secd2523-db",
        code: "SECD2523",
        name: "Sistem Pangkalan Data",
        description:
          "Reka bentuk ERD, normalisasi 1NF-3NF, dan pertanyaan SQL.",
        lecturer_name: "Prof. Madya Dr. Sarah",
        subjectKey: "Pangkalan Data",
        image:
          "https://images.unsplash.com/photo-1544383835-bda2bc66a55d?auto=format&fit=crop&w=600&q=80",
      },
      {
        id: "ssce1693-calc",
        code: "SSCE1693",
        name: "Kalkulus & Matematik",
        description: "Pembezaan, pengamiran, fungsi, dan siri matematik.",
        lecturer_name: "Dr. Tan Kah Hock",
        subjectKey: "Kalkulus",
        image:
          "https://images.unsplash.com/photo-1635070041078-e363dbe005cb?auto=format&fit=crop&w=600&q=80",
      },
      {
        id: "secj3103-web",
        code: "SECJ3103",
        name: "Pembangunan Web",
        description:
          "HTML, CSS, JavaScript, React, dan integrasi API Supabase.",
        lecturer_name: "Dr. Khairul Anuar",
        subjectKey: "Web",
        image:
          "https://images.unsplash.com/photo-1547658719-da2b51169166?auto=format&fit=crop&w=600&q=80",
      },
    ];

    const activeCourses = masterList.map((item) => {
      const count = notesData
        ? notesData.filter(
            (note) =>
              note.subject &&
              note.subject
                .toLowerCase()
                .includes(item.subjectKey.toLowerCase()),
          ).length
        : 0;

      return {
        ...item,
        notes_count: count,
      };
    });

    setCoursesList(activeCourses);
    setLoading(false);
  }

  const handleLogout = async () => {
    await supabase.auth.signOut();
    window.location.href = "/login";
  };

  const filteredCourses = coursesList.filter(
    (item) =>
      item.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      item.code.toLowerCase().includes(searchTerm.toLowerCase()) ||
      item.lecturer_name.toLowerCase().includes(searchTerm.toLowerCase()),
  );

  return (
    <div className="min-h-screen bg-[#050914] text-gray-100 flex overflow-x-hidden font-sans">
      {/* SIDEBAR */}
      <aside
        className={`bg-[#080d1a] border-r border-slate-800/80 transition-all duration-300 flex flex-col justify-between shrink-0 relative z-20 ${
          isSidebarOpen ? "w-64" : "w-20"
        }`}
      >
        <div>
          <div className="p-4 flex items-center justify-between border-b border-slate-800/80">
            <div className="flex items-center gap-3 overflow-hidden">
              <img
                src="/logo2.jpg"
                alt="StudyShare Logo"
                className="w-9 h-9 object-contain rounded-xl shrink-0"
              />
              {isSidebarOpen && (
                <span className="font-bold text-lg text-white tracking-wide truncate">
                  StudyShare
                </span>
              )}
            </div>

            <button
              onClick={() => setIsSidebarOpen(!isSidebarOpen)}
              className="p-2 rounded-lg text-gray-400 hover:text-white hover:bg-slate-800 transition-colors"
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
                  d="M4 6h16M4 12h16M4 18h16"
                />
              </svg>
            </button>
          </div>

          <nav className="p-3 space-y-1.5">
            <a
              href="/dashboard"
              className="flex items-center gap-3.5 px-3.5 py-3 rounded-xl text-gray-400 hover:text-white hover:bg-slate-900/80 transition-all"
            >
              <svg
                className="w-5 h-5 shrink-0"
                fill="none"
                stroke="currentColor"
                viewBox="0 0 24 24"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth="2"
                  d="M3 12l2-2m0 0l7-7 7 7M5 10v10a1 1 0 001 1h3m10-11l2 2m-2-2v10a1 1 0 01-1 1h-3m-6 0a1 1 0 001-1v-4a1 1 0 011-1h2a1 1 0 011 1v4a1 1 0 001 1m-6 0h6"
                />
              </svg>
              {isSidebarOpen && <span>Dashboard</span>}
            </a>

            <a
              href="/dashboard/my-notes"
              className="flex items-center gap-3.5 px-3.5 py-3 rounded-xl text-gray-400 hover:text-white hover:bg-slate-900/80 transition-all"
            >
              <svg
                className="w-5 h-5 shrink-0"
                fill="none"
                stroke="currentColor"
                viewBox="0 0 24 24"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth="2"
                  d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z"
                />
              </svg>
              {isSidebarOpen && <span>Nota Saya</span>}
            </a>

            <a
              href="/dashboard/upload"
              className="flex items-center gap-3.5 px-3.5 py-3 rounded-xl text-gray-400 hover:text-white hover:bg-slate-900/80 transition-all"
            >
              <svg
                className="w-5 h-5 shrink-0"
                fill="none"
                stroke="currentColor"
                viewBox="0 0 24 24"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth="2"
                  d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-8l-4-4m0 0L8 8m4-4v12"
                />
              </svg>
              {isSidebarOpen && <span>Muat Naik Nota</span>}
            </a>

            <a
              href="/dashboard/search"
              className="flex items-center gap-3.5 px-3.5 py-3 rounded-xl text-gray-400 hover:text-white hover:bg-slate-900/80 transition-all"
            >
              <svg
                className="w-5 h-5 shrink-0"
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
              {isSidebarOpen && <span>Cari Nota</span>}
            </a>

            <a
              href="/dashboard/fields"
              className="flex items-center gap-3.5 px-3.5 py-3 rounded-xl text-gray-400 hover:text-white hover:bg-slate-900/80 transition-all"
            >
              <svg
                className="w-5 h-5 shrink-0"
                fill="none"
                stroke="currentColor"
                viewBox="0 0 24 24"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth="2"
                  d="M4 6a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2H6a2 2 0 01-2-2V6zM14 6a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2h-2a2 2 0 01-2-2V6zM4 16a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2H6a2 2 0 01-2-2v-2zM14 16a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2h-2a2 2 0 01-2-2v-2z"
                />
              </svg>
              {isSidebarOpen && <span>Bidang</span>}
            </a>

            {/* KURSUS MENU AKTIF */}
            <a
              href="/dashboard/courses"
              className="flex items-center gap-3.5 px-3.5 py-3 rounded-xl bg-[#0c1b33] text-cyan-400 border border-cyan-500/30 font-medium transition-all"
            >
              <svg
                className="w-5 h-5 shrink-0"
                fill="none"
                stroke="currentColor"
                viewBox="0 0 24 24"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth="2"
                  d="M12 6.253v13m0-13C10.832 5.477 9.246 5 7.5 5S4.168 5.477 3 6.253v13C4.168 18.477 5.754 18 7.5 18s3.332.477 4.5 1.253m0-13C13.168 5.477 14.754 5 16.5 5c1.747 0 3.332.477 4.5 1.253v13C19.832 18.477 18.247 18 16.5 18c-1.746 0-3.332.477-4.5 1.253"
                />
              </svg>
              {isSidebarOpen && <span>Kursus</span>}
            </a>

            <a
              href="/dashboard/bookmarks"
              className="flex items-center gap-3.5 px-3.5 py-3 rounded-xl text-gray-400 hover:text-white hover:bg-slate-900/80 transition-all"
            >
              <svg
                className="w-5 h-5 shrink-0"
                fill="none"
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
              {isSidebarOpen && <span>Penanda Buku</span>}
            </a>

            <a
              href="/dashboard/profile"
              className="flex items-center gap-3.5 px-3.5 py-3 rounded-xl text-gray-400 hover:text-white hover:bg-slate-900/80 transition-all"
            >
              <svg
                className="w-5 h-5 shrink-0"
                fill="none"
                stroke="currentColor"
                viewBox="0 0 24 24"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth="2"
                  d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z"
                />
              </svg>
              {isSidebarOpen && <span>Profil</span>}
            </a>

            <a
              href="/dashboard/settings"
              className="flex items-center gap-3.5 px-3.5 py-3 rounded-xl text-gray-400 hover:text-white hover:bg-slate-900/80 transition-all"
            >
              <svg
                className="w-5 h-5 shrink-0"
                fill="none"
                stroke="currentColor"
                viewBox="0 0 24 24"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth="2"
                  d="M10.325 4.317c.426-1.756 2.924-1.756 3.35 0a1.724 1.724 0 002.573 1.066c1.543-.94 3.31.826 2.37 2.37a1.724 1.724 0 001.065 2.572c1.756.426 1.756 2.924 0 3.35a1.724 1.724 0 00-1.066 2.573c.94 1.543-.826 3.31-2.37 2.37a1.724 1.724 0 00-2.572 1.065c-.426 1.756-2.924 1.756-3.35 0a1.724 1.724 0 00-2.573-1.066c-1.543.94-3.31-.826-2.37-2.37a1.724 1.724 0 00-1.065-2.572c-1.756-.426-1.756-2.924 0-3.35a1.724 1.724 0 001.066-2.573c-.94-1.543.826-3.31 2.37-2.37.996.608 2.296.07 2.572-1.065z"
                />
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth="2"
                  d="M15 12a3 3 0 11-6 0 3 3 0 016 0z"
                />
              </svg>
              {isSidebarOpen && <span>Tetapan</span>}
            </a>
          </nav>
        </div>

        <div className="p-3">
          <button
            onClick={handleLogout}
            className="w-full flex items-center gap-3.5 px-3.5 py-3 rounded-xl text-red-400 bg-red-950/20 border border-red-900/30 hover:bg-red-900/30 transition-all font-medium justify-center lg:justify-start"
          >
            <svg
              className="w-5 h-5 shrink-0"
              fill="none"
              stroke="currentColor"
              viewBox="0 0 24 24"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth="2"
                d="M17 16l4-4m0 0l-4-4m4 4H7m6 4v1a3 3 0 01-3 3H6a3 3 0 01-3-3V7a3 3 0 013-3h4a3 3 0 013 3v1"
              />
            </svg>
            {isSidebarOpen && <span>Log Keluar</span>}
          </button>
        </div>
      </aside>

      {/* MAIN CONTENT */}
      <main className="flex-1 p-6 lg:p-8 overflow-y-auto">
        <div className="max-w-7xl mx-auto space-y-6">
          <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
            <div>
              <h1 className="text-2xl sm:text-3xl font-extrabold text-white tracking-tight">
                Pusat Kelas & Kursus Akademik
              </h1>
              <p className="text-sm text-gray-400 mt-1">
                Pilih subjek anda untuk mengakses nota rasmi pensyarah dan nota
                perbincangan kelas.
              </p>
            </div>

            {/* AKSI PERANAN: BUTTON SERTAI / CIPTA KELAS */}
            <div className="flex gap-3">
              <button
                onClick={() => setShowJoinModal(true)}
                className="bg-slate-800 hover:bg-slate-700 text-white font-bold text-xs px-4 py-2.5 rounded-xl border border-slate-700 transition-all"
              >
                + Sertai Kelas
              </button>
              <button
                onClick={() => setShowCreateModal(true)}
                className="bg-cyan-400 hover:bg-cyan-300 text-slate-950 font-bold text-xs px-4 py-2.5 rounded-xl transition-all shadow-md shadow-cyan-500/20"
              >
                + Cipta Kelas Baru (Pensyarah)
              </button>
            </div>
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
              placeholder="Cari kursus, kod subjek, atau nama pensyarah..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full bg-[#0c1427]/80 border border-slate-800 rounded-2xl pl-12 pr-4 py-3 text-sm text-white placeholder-gray-500 focus:outline-none focus:border-cyan-400 transition-colors shadow-lg"
            />
          </div>

          {loading ? (
            <div className="p-12 text-center text-gray-400">
              Memuatkan senarai kursus...
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 pt-2">
              {filteredCourses.map((course) => (
                <div
                  key={course.id}
                  className="bg-[#0c1427]/90 border border-slate-800 hover:border-cyan-500/50 rounded-2xl flex flex-col justify-between group transition-all duration-300 hover:-translate-y-1 shadow-xl relative overflow-hidden"
                >
                  <div className="w-full h-36 relative overflow-hidden bg-slate-900">
                    <img
                      src={course.image}
                      alt={course.name}
                      className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500 opacity-80"
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-[#0c1427] via-transparent to-black/20" />

                    <span className="absolute top-3 left-3 text-[11px] font-black tracking-wider text-cyan-400 bg-slate-950/80 backdrop-blur-md px-2.5 py-1 rounded border border-cyan-500/30 uppercase">
                      {course.code}
                    </span>

                    <span className="absolute top-3 right-3 text-xs font-bold text-gray-200 bg-slate-950/80 backdrop-blur-md px-3 py-1 rounded-full border border-slate-700/80 shadow-md">
                      {course.notes_count} Nota
                    </span>
                  </div>

                  <div className="p-6 pt-3 flex flex-col justify-between flex-1">
                    <div>
                      <h3 className="text-lg font-bold text-white group-hover:text-cyan-400 transition-colors mb-1">
                        {course.name}
                      </h3>
                      <p className="text-xs text-cyan-400/90 font-medium mb-3">
                        Pensyarah: {course.lecturer_name}
                      </p>
                      <p className="text-xs text-gray-400 line-clamp-2 leading-relaxed mb-6">
                        {course.description}
                      </p>
                    </div>

                    <div className="pt-4 border-t border-slate-800/80 flex items-center justify-end">
                      <Link
                        href={`/dashboard/courses/${course.id}`}
                        className="inline-flex items-center gap-1.5 text-xs font-bold text-cyan-400 hover:text-cyan-300 transition-colors group-hover:translate-x-1 transition-transform"
                      >
                        Lihat Nota Kursus →
                      </Link>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </main>

      {/* MODAL SERTAI KELAS (PELAJAR) */}
      {showJoinModal && (
        <div className="fixed inset-0 bg-black/70 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="bg-[#080d1a] border border-slate-800 p-6 rounded-2xl max-w-md w-full space-y-4">
            <h3 className="text-lg font-bold text-white">
              Sertai Kelas Subjek
            </h3>
            <p className="text-xs text-gray-400">
              Masukkan Kod Jemputan yang diberikan oleh pensyarah anda.
            </p>
            <input
              type="text"
              placeholder="Contoh: JAVA-SNT201"
              value={joinCode}
              onChange={(e) => setJoinCode(e.target.value)}
              className="w-full bg-[#0c1427] border border-slate-700 rounded-xl px-4 py-2.5 text-sm text-white focus:outline-none focus:border-cyan-400"
            />
            <div className="flex justify-end gap-3 pt-2">
              <button
                onClick={() => setShowJoinModal(false)}
                className="text-xs font-bold text-gray-400 px-4 py-2"
              >
                Batal
              </button>
              <button
                onClick={() => {
                  alert("Berjaya sertai kelas!");
                  setShowJoinModal(false);
                }}
                className="bg-cyan-400 text-slate-950 font-bold text-xs px-4 py-2 rounded-xl"
              >
                Sertai
              </button>
            </div>
          </div>
        </div>
      )}

      {/* MODAL CIPTA KELAS (PENSYARAH) */}
      {showCreateModal && (
        <div className="fixed inset-0 bg-black/70 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="bg-[#080d1a] border border-slate-800 p-6 rounded-2xl max-w-md w-full space-y-4">
            <h3 className="text-lg font-bold text-white">
              Cipta Kelas Baru (Akses Pensyarah)
            </h3>
            <div>
              <label className="text-xs text-gray-400 mb-1 block">
                Nama Subjek / Kursus
              </label>
              <input
                type="text"
                placeholder="Contoh: Pengaturcaraan Java (Kelas A)"
                value={newCourseName}
                onChange={(e) => setNewCourseName(e.target.value)}
                className="w-full bg-[#0c1427] border border-slate-700 rounded-xl px-4 py-2.5 text-sm text-white focus:outline-none focus:border-cyan-400"
              />
            </div>
            <div>
              <label className="text-xs text-gray-400 mb-1 block">
                Kod Kursus
              </label>
              <input
                type="text"
                placeholder="Contoh: SNT201"
                value={newCourseCode}
                onChange={(e) => setNewCourseCode(e.target.value)}
                className="w-full bg-[#0c1427] border border-slate-700 rounded-xl px-4 py-2.5 text-sm text-white focus:outline-none focus:border-cyan-400"
              />
            </div>
            <div className="flex justify-end gap-3 pt-2">
              <button
                onClick={() => setShowCreateModal(false)}
                className="text-xs font-bold text-gray-400 px-4 py-2"
              >
                Batal
              </button>
              <button
                onClick={() => {
                  alert(
                    "Kelas berjaya dicipta! Kod Jemputan: " +
                      newCourseCode +
                      "-2026",
                  );
                  setShowCreateModal(false);
                }}
                className="bg-cyan-400 text-slate-950 font-bold text-xs px-4 py-2 rounded-xl"
              >
                Jana & Cipta
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
