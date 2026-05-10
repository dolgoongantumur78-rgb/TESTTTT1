"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useSession } from "next-auth/react";
import { BriefcaseIcon, MapPinIcon, SearchIcon, UsersIcon, ArrowRightIcon, SlidersHorizontalIcon, TargetIcon } from "lucide-react";
import { calculateMatchScore, BigFiveScores } from "@/lib/psychology";

interface Job {
  id: string; title: string; location: string; salary: string | null;
  jobType: string; category: string; createdAt: string;
  openness: number; conscientiousness: number; extraversion: number;
  agreeableness: number; neuroticism: number;
  employer: { name: string | null; profile: { companyName: string | null } | null };
  _count: { applications: number };
}

const CATS = ["Бүгд", "IT & Технологи", "Санхүү", "Маркетинг", "Боловсрол", "Эрүүл мэнд", "Инженерчлэл", "Бусад"];

const TYPE_STYLE: Record<string, { bg: string; color: string }> = {
  "Бүтэн цагийн": { bg: "#FBE0C3", color: "#344648" },
  "Хагас цагийн": { bg: "#FFF3EC", color: "#E8A07A" },
  "Зайнаас":      { bg: "#F0EBE4", color: "#4A6163" },
  "Гэрээт":       { bg: "#EAF0F1", color: "#7D8E95" },
  "Дадлагажигч":  { bg: "#FBE0C3", color: "#344648" },
};

const AVATAR_GRADIENTS = [
  "linear-gradient(135deg,#0D9488,#14B8A6)",
  "linear-gradient(135deg,#059669,#34D399)",
  "linear-gradient(135deg,#F97316,#FB923C)",
  "linear-gradient(135deg,#2563EB,#60A5FA)",
  "linear-gradient(135deg,#A855F7,#C084FC)",
  "linear-gradient(135deg,#E11D48,#FB7185)",
];

function avatarGradient(name: string) {
  return AVATAR_GRADIENTS[name.charCodeAt(0) % AVATAR_GRADIENTS.length];
}

function matchColor(score: number): { bg: string; color: string; border: string } {
  if (score >= 80) return { bg: "#F0FDF4", color: "#15803D", border: "#BBF7D0" };
  if (score >= 60) return { bg: "#EEF2FF", color: "#4338CA", border: "#C7D2FE" };
  return { bg: "#FFF7ED", color: "#C2410C", border: "#FED7AA" };
}

export default function JobsPage() {
  const { data: session } = useSession();
  const [jobs, setJobs]         = useState<Job[]>([]);
  const [loading, setLoading]   = useState(true);
  const [search, setSearch]     = useState("");
  const [cat, setCat]           = useState("Бүгд");
  const [assessment, setAssessment] = useState<BigFiveScores | null>(null);

  useEffect(() => {
    if (session?.user?.role === "JOBSEEKER") {
      fetch("/api/assessment")
        .then((r) => r.json())
        .then((d) => { if (d?.id) setAssessment(d); })
        .catch(() => {});
    }
  }, [session]);

  useEffect(() => {
    const ac = new AbortController();
    const p = new URLSearchParams();
    if (cat !== "Бүгд") p.set("category", cat);
    setLoading(true);
    fetch(`/api/jobs?${p}`, { signal: ac.signal })
      .then((r) => r.json())
      .then((data) => { setJobs(Array.isArray(data) ? data : []); setLoading(false); })
      .catch((err) => { if (err.name !== "AbortError") setLoading(false); });
    return () => ac.abort();
  }, [cat]);

  function fetchJobs() {
    const p = new URLSearchParams();
    if (cat !== "Бүгд") p.set("category", cat);
    if (search) p.set("search", search);
    setLoading(true);
    fetch(`/api/jobs?${p}`)
      .then((r) => r.json())
      .then((data) => { setJobs(Array.isArray(data) ? data : []); setLoading(false); })
      .catch(() => setLoading(false));
  }

  const displayJobs = assessment
    ? [...jobs]
        .map((j) => ({ ...j, _match: calculateMatchScore(assessment, j) }))
        .sort((a, b) => b._match - a._match)
    : jobs.map((j) => ({ ...j, _match: null as number | null }));

  return (
    <div>
      {/* Photo header */}
      <div className="rounded-2xl mb-6 relative overflow-hidden" style={{ minHeight: 220 }}>
        <div
          className="absolute inset-0 bg-center bg-cover"
          style={{ backgroundImage: "url('https://images.unsplash.com/photo-1472214103451-9374bd1c798e?auto=format&fit=crop&w=1400&q=80')" }}
        />
        <div
          className="absolute inset-0"
          style={{ background: "linear-gradient(to bottom, rgba(52,70,72,0.55) 0%, rgba(52,70,72,0.82) 100%)" }}
        />
        <div className="relative p-8">
          <div className="flex items-center gap-2 mb-1">
            <BriefcaseIcon className="h-4 w-4" style={{ color: "#FBE0C3" }} />
            <span className="text-xs font-bold uppercase tracking-wider" style={{ color: "#FBE0C3" }}>Ажлын байрууд</span>
          </div>
          <h1 className="text-xl sm:text-2xl font-extrabold text-white mb-1">Тохирох ажлаа олоорой</h1>
          <p className="text-xs mb-6" style={{ color: "#FBE0C3" }}>
            {loading ? "..." : `${jobs.length} ажлын байр байна`}
            {assessment && !loading && " · зан чанараар эрэмбэлэгдсэн"}
          </p>
          <form onSubmit={(e) => { e.preventDefault(); fetchJobs(); }} className="flex gap-2">
            <div className="relative flex-1">
              <SearchIcon className="absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4" style={{ color: "#FBE0C3" }} />
              <input
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Ажлын нэрийг хайх..."
                className="w-full rounded-xl pl-10 pr-4 py-2.5 text-sm text-white transition-all"
                style={{ background: "rgba(255,255,255,0.12)", border: "1px solid rgba(255,187,152,0.30)" }}
              />
            </div>
            <button
              type="submit"
              className="px-5 py-2.5 rounded-xl text-sm font-bold flex items-center gap-2 transition-all hover:opacity-90"
              style={{ background: "#FFBB98", color: "#344648", boxShadow: "0 2px 10px rgba(255,187,152,0.40)" }}
            >
              <SlidersHorizontalIcon className="h-4 w-4" /> Хайх
            </button>
          </form>
        </div>
      </div>

      {/* Category chips */}
      <div className="flex gap-2 flex-wrap mb-7">
        {CATS.map((c) => (
          <button
            key={c}
            onClick={() => setCat(c)}
            className="px-4 py-1.5 rounded-full text-xs font-semibold border transition-all hover:scale-[1.02]"
            style={{
              background:  cat === c ? "#344648" : "#FFFFFF",
              color:       cat === c ? "#FFFFFF" : "#7D8E95",
              borderColor: cat === c ? "#344648" : "#ECD4BA",
              boxShadow:   cat === c ? "0 2px 10px rgba(52,70,72,0.25)" : "none",
            }}
          >
            {c}
          </button>
        ))}
      </div>

      {/* List */}
      {loading ? (
        <div className="text-center py-28" style={{ color: "#607D7B" }}>
          <div className="w-8 h-8 border-2 border-teal-200 border-t-teal-600 rounded-full animate-spin mx-auto mb-3" />
          Уншиж байна...
        </div>
      ) : jobs.length === 0 ? (
        <div className="text-center py-28" style={{ color: "#607D7B" }}>
          <BriefcaseIcon className="h-12 w-12 mx-auto mb-4 opacity-20" />
          <p className="text-sm">Ажлын байр олдсонгүй</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          {displayJobs.map((job) => {
            const ts      = TYPE_STYLE[job.jobType] ?? { bg: "#F0FDFA", color: "#0D9488" };
            const company = job.employer.profile?.companyName || job.employer.name || "?";
            const grad    = avatarGradient(company);
            const mc      = job._match !== null ? matchColor(job._match) : null;
            return (
              <Link
                key={job.id}
                href={`/jobs/${job.id}`}
                className="group flex flex-col rounded-2xl p-5 border transition-all hover:border-amber-300 hover:shadow-lg hover:-translate-y-0.5"
                style={{ background: "#FFFFFF", borderColor: "#ECD4BA" }}
              >
                {/* Top row: avatar + badges */}
                <div className="flex items-start justify-between mb-3">
                  <div
                    className="w-11 h-11 rounded-xl flex items-center justify-center text-white font-bold text-base shrink-0"
                    style={{ background: grad }}
                  >
                    {company[0].toUpperCase()}
                  </div>
                  <div className="flex items-center gap-1.5">
                    {mc && job._match !== null && (
                      <span
                        className="flex items-center gap-1 text-[10px] font-bold px-2 py-0.5 rounded-full border"
                        style={{ background: mc.bg, color: mc.color, borderColor: mc.border }}
                      >
                        <TargetIcon className="h-2.5 w-2.5" />
                        {job._match}%
                      </span>
                    )}
                    <span className="text-[10px] font-bold px-2 py-0.5 rounded-full" style={ts}>{job.jobType}</span>
                  </div>
                </div>

                {/* Title + company */}
                <p className="font-bold text-sm leading-snug transition-colors group-hover:text-amber-700 mb-0.5" style={{ color: "#344648" }}>
                  {job.title}
                </p>
                <p className="text-xs font-medium mb-3" style={{ color: "#7D8E95" }}>{company}</p>

                {/* Meta */}
                <div className="flex items-center gap-3 text-xs mb-3" style={{ color: "#7D8E95" }}>
                  <span className="flex items-center gap-1"><MapPinIcon className="h-3 w-3" />{job.location}</span>
                  <span className="flex items-center gap-1"><UsersIcon className="h-3 w-3" />{job._count.applications}</span>
                </div>

                {/* Bottom row: salary + arrow */}
                <div className="flex items-center justify-between mt-auto pt-3 border-t" style={{ borderColor: "#F5EDE3" }}>
                  {job.salary ? (
                    <p className="font-bold text-sm" style={{ color: "#344648" }}>{job.salary}</p>
                  ) : (
                    <span className="text-xs" style={{ color: "#B0BEC5" }}>Цалин тохиролцоно</span>
                  )}
                  <div
                    className="w-7 h-7 rounded-full flex items-center justify-center transition-all opacity-0 group-hover:opacity-100"
                    style={{ background: "#FBE0C3" }}
                  >
                    <ArrowRightIcon className="h-3.5 w-3.5" style={{ color: "#344648" }} />
                  </div>
                </div>
              </Link>
            );
          })}
        </div>
      )}
    </div>
  );
}
