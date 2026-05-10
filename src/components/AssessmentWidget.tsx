"use client";

import { useState, useRef, useEffect } from "react";
import { useSession } from "next-auth/react";
import { BIG_FIVE_QUESTIONS, deriveInsights, calculateMatchScore, deriveMBTI, deriveEQ, deriveAnalytical, BigFiveScores } from "@/lib/psychology";
import { BrainCircuitIcon, CheckCircleIcon, ArrowRightIcon, MapPinIcon, BriefcaseIcon, XIcon, SparklesIcon } from "lucide-react";
import Link from "next/link";

const TRAIT_COLORS: Record<string, string> = {
  openness:          "#4B7BF5",
  conscientiousness: "#059669",
  extraversion:      "#EA580C",
  agreeableness:     "#0284C7",
  neuroticism:       "#9333EA",
};

const TRAIT_LABELS: Record<string, string> = {
  openness:          "Нээлттэй байдал",
  conscientiousness: "Хариуцлагатай байдал",
  extraversion:      "Нийгэмшил",
  agreeableness:     "Нийцтэй байдал",
  neuroticism:       "Сэтгэл хөдлөл",
};

const ANSWERS = ["Огт үгүй", "Үгүй", "Заримдаа", "Тийм", "Маш тийм"];

interface Job {
  id: string; title: string; location: string; salary: string | null; jobType: string;
  openness: number; conscientiousness: number; extraversion: number;
  agreeableness: number; neuroticism: number;
  employer: { name: string | null; profile: { companyName: string | null } | null };
}

function matchColor(score: number) {
  if (score >= 80) return { bg: "#F0FDF4", color: "#15803D", border: "#BBF7D0" };
  if (score >= 60) return { bg: "#EEF2FF", color: "#4338CA", border: "#C7D2FE" };
  return { bg: "#FFF7ED", color: "#C2410C", border: "#FED7AA" };
}

export default function AssessmentWidget() {
  const { data: session } = useSession();

  const [open, setOpen]         = useState(false);
  const [answers, setAnswers]   = useState<Record<number, number>>({});
  const [current, setCurrent]   = useState(0);
  const [submitted, setSubmitted] = useState(false);
  const [result, setResult]     = useState<{
    openness: number; conscientiousness: number; extraversion: number;
    agreeableness: number; neuroticism: number;
  } | null>(null);
  const [jobs, setJobs]         = useState<(Job & { _match: number })[]>([]);
  const [loading, setLoading]   = useState(false);
  const [error, setError]       = useState("");

  const [aiMessages, setAiMessages] = useState<{ role: "user" | "assistant"; content: string }[]>([]);
  const [aiInput, setAiInput]       = useState("");
  const [aiStreaming, setAiStreaming] = useState(false);
  const chatEndRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    chatEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [aiMessages]);

  // Listen for custom event dispatched by OpenTestButton (no page reload)
  useEffect(() => {
    const handler = () => setOpen(true);
    window.addEventListener("openTestModal", handler);
    return () => window.removeEventListener("openTestModal", handler);
  }, []);

  // Restore test progress on mount + detect ?test=1 URL param
  useEffect(() => {
    // Auto-open if ?test=1 in URL
    if (typeof window !== "undefined") {
      const params = new URLSearchParams(window.location.search);
      if (params.get("test") === "1") {
        setOpen(true);
        window.history.replaceState({}, "", window.location.pathname);
        return;
      }
    }
    // Restore saved progress
    try {
      const saved = localStorage.getItem("mm_test_progress");
      if (!saved) return;
      const { a, c, o } = JSON.parse(saved);
      if (a && Object.keys(a).length > 0) {
        setAnswers(a);
        if (typeof c === "number") setCurrent(c);
        if (o) setOpen(true);
      }
    } catch {}
  }, []);

  // Persist test progress whenever answers / current / open change
  useEffect(() => {
    try {
      if (submitted) return;
      localStorage.setItem("mm_test_progress", JSON.stringify({ a: answers, c: current, o: open }));
    } catch {}
  }, [answers, current, open, submitted]);

  function calcScores() {
    const totals: Record<string, number[]> = {
      openness: [], conscientiousness: [], extraversion: [], agreeableness: [], neuroticism: [],
    };
    for (const q of BIG_FIVE_QUESTIONS) {
      const ans = answers[q.id];
      if (ans === undefined) continue;
      totals[q.trait].push(q.reverse ? 6 - ans : ans);
    }
    const avg = (arr: number[]) =>
      arr.length ? Math.round((arr.reduce((a, b) => a + b, 0) / arr.length / 5) * 100) : 50;
    return Object.fromEntries(Object.entries(totals).map(([k, v]) => [k, avg(v)]));
  }

  function buildAiContext(scores: BigFiveScores, jobList: (Job & { _match: number })[]) {
    const level = (s: number) => s >= 70 ? "Өндөр" : s >= 40 ? "Дунд" : "Бага";
    const ins = deriveInsights(scores);
    return [
      "=== ХЭРЭГЛЭГЧИЙН OCEAN ПРОФАЙЛ ===",
      `Нээлттэй байдал: ${scores.openness}% (${level(scores.openness)})`,
      `Хариуцлагатай байдал: ${scores.conscientiousness}% (${level(scores.conscientiousness)})`,
      `Нийгэмшил: ${scores.extraversion}% (${level(scores.extraversion)})`,
      `Нийцтэй байдал: ${scores.agreeableness}% (${level(scores.agreeableness)})`,
      `Сэтгэл хөдлөл: ${scores.neuroticism}% (${level(scores.neuroticism)})`,
      `Ажлын хэв маяг: ${ins.workStyle}`,
      `Давуу тал: ${ins.strengths}`,
      `Тохирох орчин: ${ins.idealEnvironment}`,
      jobList.length > 0
        ? `Тохирох ажлын байрууд: ${jobList.slice(0, 3).map((j) => `${j.title} (${j._match}%)`).join(", ")}`
        : "",
    ].filter(Boolean).join("\n");
  }

  async function sendAiMessage(text: string, ctx?: string) {
    if (!text.trim() || aiStreaming) return;
    const userMsg = { role: "user" as const, content: text };
    const filtered = aiMessages.filter((m) => m.content.trim());
    const newHistory = [...filtered, userMsg];
    setAiMessages([...newHistory, { role: "assistant", content: "" }]);
    setAiInput("");
    setAiStreaming(true);
    try {
      const context = ctx ?? (result ? buildAiContext(result as BigFiveScores, jobs) : "");
      const res = await fetch("/api/ai", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ messages: newHistory, context }),
      });
      if (!res.ok || !res.body) throw new Error();
      const reader = res.body.getReader();
      const decoder = new TextDecoder();
      let acc = "";
      while (true) {
        const { done, value } = await reader.read();
        if (done) break;
        acc += decoder.decode(value, { stream: true });
        setAiMessages((msgs) => [...msgs.slice(0, -1), { role: "assistant", content: acc }]);
      }
    } catch {
      setAiMessages((msgs) => [
        ...msgs.slice(0, -1),
        { role: "assistant", content: "Алдаа гарлаа. Дахин оролдоно уу." },
      ]);
    } finally {
      setAiStreaming(false);
    }
  }

  async function handleSubmit() {
    setError("");
    if (Object.keys(answers).length < BIG_FIVE_QUESTIONS.length) {
      setError("Бүх асуултанд хариулна уу"); return;
    }
    setLoading(true);
    const raw = calcScores();
    const scores = raw as typeof result;

    // Fetch jobs always; save assessment only if logged in
    const promises: Promise<Response>[] = [fetch("/api/jobs")];
    if (session) {
      promises.push(
        fetch("/api/assessment", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(scores),
        })
      );
    }
    const [jobsRes, saveRes] = await Promise.all(promises);
    setLoading(false);

    if (saveRes && !saveRes.ok) { setError("Дүнг хадгалахад алдаа гарлаа. Дахин оролдоно уу."); return; }

    const jobsData = await jobsRes.json().catch(() => []);
    let scored: (Job & { _match: number })[] = [];
    if (Array.isArray(jobsData) && scores) {
      scored = (jobsData as Job[])
        .map((j) => ({ ...j, _match: calculateMatchScore(scores!, j) }))
        .sort((a, b) => b._match - a._match);
      setJobs(scored);
    }
    setResult(scores);
    setSubmitted(true);
    try { localStorage.removeItem("mm_test_progress"); } catch {}

    const typedScores = raw as unknown as BigFiveScores;
    const ins = deriveInsights(typedScores);
    const topJobs = scored.slice(0, 3).map((j) => `${j.title} (${j._match}%)`).join(", ");
    const greeting =
      `Таны OCEAN профайл бэлэн боллоо! Та ${ins.workStyle.toLowerCase()} хэв маягтай, ` +
      `${ins.strengths} давуу талуудтай хүн байна. ` +
      `${ins.idealEnvironment} таньд хамгийн тохиромжтой орчин. ` +
      (topJobs ? `Тохирох ажлын байрууд: ${topJobs}. ` : "") +
      `Карьерийн чиглэл, ярилцлага, CV зэрэг ямар ч асуудлаар надаас асуугаарай!`;
    setAiMessages([{ role: "assistant", content: greeting }]);
  }

  const answered = Object.keys(answers).length;
  const progress = Math.round((answered / BIG_FIVE_QUESTIONS.length) * 100);

  /* ── CTA BUTTON ── */
  return (
    <>
      {/* Section with button */}
      <section
        className="rounded-3xl p-8 sm:p-16 text-center relative overflow-hidden mb-4"
        style={{ background: "#111827" }}
      >
        <div
          className="absolute inset-0 pointer-events-none"
          style={{ background: "radial-gradient(ellipse at 50% -10%, rgba(75,123,245,0.20) 0%, transparent 60%)" }}
        />
        <div className="relative">
          <span
            className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full text-xs font-bold mb-6 border"
            style={{ background: "rgba(75,123,245,0.15)", color: "#93B8FC", borderColor: "rgba(75,123,245,0.30)" }}
          >
            <SparklesIcon className="h-3.5 w-3.5" />
            MBTI · IQ · AQ · OCEAN загварт суурилсан
          </span>
          <h2 className="text-3xl font-extrabold text-white mb-4">Та тестээ бөглөнүү?</h2>
          <p className="text-base mb-10 max-w-md mx-auto" style={{ color: "#6B7280" }}>
            30 асуулт, ~10 минут. Зан чанарт тохирох ажлаа олоорой.
          </p>
          <div className="flex flex-col sm:flex-row gap-4 justify-center">
            <button
              onClick={() => setOpen(true)}
              className="inline-flex items-center justify-center gap-2 px-8 py-3.5 rounded-2xl text-sm font-bold transition-all hover:opacity-90 hover:scale-[1.02]"
              style={{ background: "#4B7BF5", color: "#FFFFFF", boxShadow: "0 4px 20px rgba(75,123,245,0.40)" }}
            >
              <BrainCircuitIcon className="h-4 w-4" />
              Тест эхлэх
            </button>
            <Link
              href="/jobs"
              className="inline-flex items-center justify-center gap-2 px-8 py-3.5 rounded-2xl text-sm font-semibold"
              style={{ background: "rgba(255,255,255,0.08)", color: "#C4D3F8", border: "1px solid rgba(75,123,245,0.30)" }}
            >
              <BriefcaseIcon className="h-4 w-4" /> Ажлын байр харах
            </Link>
          </div>
        </div>
      </section>

      {/* ── MODAL ── */}
      {open && (
        <div
          className="fixed inset-0 z-50 flex items-start justify-center overflow-y-auto py-6 px-4"
          style={{ background: "rgba(0,0,0,0.55)", backdropFilter: "blur(4px)" }}
          onClick={(e) => { if (e.target === e.currentTarget && !submitted) setOpen(false); }}
        >
          <div
            className="relative w-full max-w-2xl rounded-3xl shadow-2xl"
            style={{ background: "#FFFFFF" }}
          >
            {/* Modal header */}
            <div
              className="flex items-center justify-between px-7 py-5 rounded-t-3xl"
              style={{ background: "#111827", borderBottom: "1px solid #1E293B" }}
            >
              <div className="flex items-center gap-3">
                <div className="w-9 h-9 rounded-xl flex items-center justify-center" style={{ background: "rgba(99,102,241,0.25)" }}>
                  <BrainCircuitIcon className="h-5 w-5" style={{ color: "#A5B4FC" }} />
                </div>
                <div>
                  <p className="font-extrabold text-white text-sm">Big Five Сэтгэл Зүйн Тест</p>
                  <p className="text-xs" style={{ color: "#475569" }}>30 асуулт · ~10 минут</p>
                </div>
              </div>
              <button
                onClick={() => setOpen(false)}
                className="p-1.5 rounded-lg transition-all hover:opacity-70"
                style={{ color: "#64748B" }}
              >
                <XIcon className="h-5 w-5" />
              </button>
            </div>

            <div className="p-7">
              {submitted && result ? (
                /* ── RESULT ── */
                (() => {
                  const ins        = deriveInsights(result);
                  const mbti       = deriveMBTI(result as BigFiveScores);
                  const eq         = deriveEQ(result as BigFiveScores);
                  const analytical = deriveAnalytical(result as BigFiveScores);
                  const traits     = Object.keys(result) as (keyof typeof result)[];
                  return (
                    <>
                      {/* Header */}
                      <div className="text-center mb-6">
                        <CheckCircleIcon className="h-10 w-10 mx-auto mb-2" style={{ color: "#059669" }} />
                        <h3 className="text-xl font-extrabold mb-1" style={{ color: "#111827" }}>Таны OCEAN профайл бэлэн боллоо</h3>
                        <p className="text-xs" style={{ color: "#6B7280" }}>Тохирох ажлын байрыг зан чанараар тооцоолон эрэмбэллээ</p>
                      </div>

                      {/* Guest save banner */}
                      {!session && (
                        <div className="flex items-center justify-between gap-3 px-4 py-3 rounded-2xl mb-5" style={{ background: "#FFF7ED", border: "1px solid #FED7AA" }}>
                          <div className="text-center flex-1">
                            <p className="text-xs font-bold" style={{ color: "#C2410C" }}>Дүнгээ хадгалах уу?</p>
                            <p className="text-[10px] mt-0.5" style={{ color: "#9CA3AF" }}>Бүртгүүлбэл дүнгээ хадгалж, ажлын байр дээр % тохирол харах боломжтой</p>
                          </div>
                          <Link
                            href="/register"
                            onClick={() => setOpen(false)}
                            className="px-3 py-1.5 rounded-xl text-xs font-bold text-white shrink-0 transition-all hover:opacity-90"
                            style={{ background: "#EA580C" }}
                          >
                            Бүртгүүлэх
                          </Link>
                        </div>
                      )}

                      {/* OCEAN bars */}
                      <div className="rounded-2xl p-5 border mb-4" style={{ background: "#F9FAFB", borderColor: "#E2E7EF" }}>
                        <p className="text-[10px] font-bold uppercase tracking-widest mb-3 text-center" style={{ color: "#6B7280" }}>Таны зан чанарын оноо</p>
                        <div className="space-y-2.5">
                          {traits.map((trait) => {
                            const score = result[trait];
                            const level = score >= 70 ? "Өндөр" : score >= 40 ? "Дунд" : "Бага";
                            return (
                              <div key={trait}>
                                <div className="flex justify-between mb-1">
                                  <span className="text-xs font-semibold" style={{ color: "#374151" }}>{TRAIT_LABELS[trait]}</span>
                                  <div className="flex items-center gap-2">
                                    <span className="text-[10px] font-semibold px-1.5 py-0.5 rounded" style={{ background: TRAIT_COLORS[trait] + "18", color: TRAIT_COLORS[trait] }}>{level}</span>
                                    <span className="text-xs font-bold" style={{ color: TRAIT_COLORS[trait] }}>{score}%</span>
                                  </div>
                                </div>
                                <div className="h-2 rounded-full overflow-hidden" style={{ background: "#E5E7EB" }}>
                                  <div className="h-full rounded-full transition-all duration-700" style={{ width: `${score}%`, background: TRAIT_COLORS[trait] }} />
                                </div>
                              </div>
                            );
                          })}
                        </div>
                      </div>

                      {/* MBTI Type */}
                      <div className="rounded-2xl p-5 border mb-4" style={{ background: "#111827", borderColor: "#1E293B" }}>
                        <p className="text-[10px] font-bold uppercase tracking-widest mb-3 text-center" style={{ color: "#475569" }}>MBTI Зан чанарын төрөл</p>
                        <div className="flex items-center gap-4 mb-4">
                          <div className="w-16 h-16 rounded-2xl flex items-center justify-center shrink-0" style={{ background: "rgba(75,123,245,0.18)", border: "1px solid rgba(75,123,245,0.30)" }}>
                            <span className="text-xl font-extrabold" style={{ color: "#93B8FC" }}>{mbti.type}</span>
                          </div>
                          <div>
                            <p className="font-extrabold text-white text-sm">{mbti.type} — {mbti.nickname}</p>
                            <p className="text-[11px] mt-1 leading-relaxed" style={{ color: "#9CA3AF" }}>{mbti.description}</p>
                          </div>
                        </div>
                        <div className="space-y-2">
                          {mbti.dims.map(({ label, left, right, leftPct }) => (
                            <div key={label}>
                              <div className="flex justify-between text-[10px] mb-1">
                                <span className="font-semibold" style={{ color: leftPct >= 50 ? "#93B8FC" : "#6B7280" }}>{left}</span>
                                <span className="font-semibold" style={{ color: leftPct < 50 ? "#93B8FC" : "#6B7280" }}>{right}</span>
                              </div>
                              <div className="h-1.5 rounded-full overflow-hidden" style={{ background: "rgba(255,255,255,0.08)" }}>
                                <div className="h-full rounded-full" style={{ width: `${leftPct}%`, background: "linear-gradient(90deg, #4B7BF5, #93B8FC)" }} />
                              </div>
                            </div>
                          ))}
                        </div>
                      </div>

                      {/* EQ + Analytical side by side */}
                      <div className="grid grid-cols-2 gap-3 mb-4">
                        {/* EQ */}
                        <div className="rounded-2xl p-4 border" style={{ background: "#F9FAFB", borderColor: "#E2E7EF" }}>
                          <div className="flex items-center justify-between mb-3">
                            <p className="text-[10px] font-bold uppercase tracking-widest" style={{ color: "#6B7280" }}>EQ · Сэтгэл хөдлөл</p>
                            <span className="text-[10px] font-bold px-2 py-0.5 rounded-full" style={{ background: "#EEF2FE", color: "#4B7BF5" }}>{eq.level}</span>
                          </div>
                          <p className="text-3xl font-extrabold mb-1" style={{ color: "#4B7BF5" }}>{eq.score}</p>
                          <p className="text-[10px] leading-relaxed mb-3" style={{ color: "#9CA3AF" }}>{eq.description}</p>
                          <div className="space-y-1.5">
                            {eq.dims.map(({ label, score, color }) => (
                              <div key={label}>
                                <div className="flex justify-between text-[9px] mb-0.5">
                                  <span style={{ color: "#6B7280" }}>{label}</span>
                                  <span className="font-bold" style={{ color }}>{score}%</span>
                                </div>
                                <div className="h-1 rounded-full overflow-hidden" style={{ background: "#E5E7EB" }}>
                                  <div className="h-full rounded-full" style={{ width: `${score}%`, background: color }} />
                                </div>
                              </div>
                            ))}
                          </div>
                        </div>

                        {/* Analytical / IQ */}
                        <div className="rounded-2xl p-4 border" style={{ background: "#F9FAFB", borderColor: "#E2E7EF" }}>
                          <div className="flex items-center justify-between mb-3">
                            <p className="text-[10px] font-bold uppercase tracking-widest" style={{ color: "#6B7280" }}>IQ · Аналитик</p>
                            <span className="text-[10px] font-bold px-2 py-0.5 rounded-full" style={{ background: "#D1FAE5", color: "#059669" }}>{analytical.level}</span>
                          </div>
                          <p className="text-3xl font-extrabold mb-1" style={{ color: "#059669" }}>{analytical.score}</p>
                          <p className="text-[10px] leading-relaxed mb-3" style={{ color: "#9CA3AF" }}>{analytical.description}</p>
                          <div className="space-y-1.5">
                            {analytical.dims.map(({ label, score, color }) => (
                              <div key={label}>
                                <div className="flex justify-between text-[9px] mb-0.5">
                                  <span style={{ color: "#6B7280" }}>{label}</span>
                                  <span className="font-bold" style={{ color }}>{score}%</span>
                                </div>
                                <div className="h-1 rounded-full overflow-hidden" style={{ background: "#E5E7EB" }}>
                                  <div className="h-full rounded-full" style={{ width: `${score}%`, background: color }} />
                                </div>
                              </div>
                            ))}
                          </div>
                        </div>
                      </div>

                      {/* Insights row */}
                      <div className="grid grid-cols-3 gap-2 mb-5">
                        {[
                          { label: "Ажлын хэв маяг", value: ins.workStyle,       bg: "#EEF2FE", color: "#3B6AE8" },
                          { label: "Давуу тал",       value: ins.strengths,        bg: "#F0FDF4", color: "#15803D" },
                          { label: "Тохирох орчин",   value: ins.idealEnvironment, bg: "#FFF7ED", color: "#C2410C" },
                        ].map(({ label, value, bg, color }) => (
                          <div key={label} className="rounded-xl p-3" style={{ background: bg }}>
                            <p className="text-[9px] font-bold uppercase tracking-wider mb-1" style={{ color }}>{label}</p>
                            <p className="text-[10px] font-semibold leading-tight" style={{ color }}>{value}</p>
                          </div>
                        ))}
                      </div>

                      {/* Detailed job matches */}
                      {jobs.length > 0 && (
                        <>
                          <div className="flex items-center justify-between mb-3">
                            <p className="font-bold text-sm" style={{ color: "#111827" }}>
                              Тохирох ажлын байрууд
                              <span className="ml-2 text-[10px] font-semibold px-2 py-0.5 rounded-full" style={{ background: "#EEF2FE", color: "#4B7BF5" }}>
                                {jobs.length} байр
                              </span>
                            </p>
                            <Link href="/jobs" className="text-xs font-bold flex items-center gap-1 hover:underline" style={{ color: "#4B7BF5" }} onClick={() => setOpen(false)}>
                              Бүгдийг харах <ArrowRightIcon className="h-3 w-3" />
                            </Link>
                          </div>

                          <div className="space-y-3 mb-5">
                            {jobs.slice(0, 5).map((job, rank) => {
                              const ms = matchColor(job._match);
                              const company = job.employer.profile?.companyName || job.employer.name || "Байгууллага";
                              const traitDiffs = traits.map((t) => ({
                                trait: t,
                                user: result[t],
                                job: job[t],
                                diff: Math.abs(result[t] - job[t]),
                              }));
                              const bestTrait  = traitDiffs.reduce((a, b) => a.diff < b.diff ? a : b);
                              const worstTrait = traitDiffs.reduce((a, b) => a.diff > b.diff ? a : b);

                              return (
                                <Link
                                  key={job.id}
                                  href={`/jobs/${job.id}`}
                                  onClick={() => setOpen(false)}
                                  className="block rounded-2xl border transition-all hover:shadow-lg hover:-translate-y-0.5 overflow-hidden"
                                  style={{ background: "#FFFFFF", borderColor: rank === 0 ? "#4B7BF5" : "#E2E7EF", boxShadow: rank === 0 ? "0 0 0 2px rgba(75,123,245,0.15)" : "none" }}
                                >
                                  {/* Top row */}
                                  <div className="flex items-center justify-between px-4 pt-4 pb-3">
                                    <div className="flex items-center gap-2 min-w-0">
                                      <div
                                        className="w-6 h-6 rounded-lg flex items-center justify-center text-white text-[10px] font-extrabold shrink-0"
                                        style={{ background: rank === 0 ? "#4B7BF5" : "#E5E7EB", color: rank === 0 ? "#fff" : "#6B7280" }}
                                      >
                                        {rank + 1}
                                      </div>
                                      <div className="min-w-0">
                                        <p className="font-bold text-xs truncate" style={{ color: "#111827" }}>{job.title}</p>
                                        <p className="text-[10px] truncate" style={{ color: "#6B7280" }}>{company}</p>
                                      </div>
                                    </div>
                                    <div className="flex items-center gap-2 shrink-0 ml-3">
                                      <div className="text-right">
                                        <p className="text-lg font-extrabold leading-none" style={{ color: ms.color }}>{job._match}%</p>
                                        <p className="text-[9px] font-semibold" style={{ color: "#9CA3AF" }}>тохирол</p>
                                      </div>
                                    </div>
                                  </div>

                                  {/* Trait mini bars */}
                                  <div className="px-4 pb-3">
                                    <div className="grid grid-cols-5 gap-1.5">
                                      {traits.map((t) => {
                                        const diff = Math.abs(result[t] - job[t]);
                                        const traitMatch = Math.max(0, 100 - diff);
                                        return (
                                          <div key={t}>
                                            <div className="h-1.5 rounded-full overflow-hidden mb-1" style={{ background: "#F3F4F6" }}>
                                              <div
                                                className="h-full rounded-full"
                                                style={{ width: `${traitMatch}%`, background: TRAIT_COLORS[t] }}
                                              />
                                            </div>
                                            <p className="text-[8px] text-center font-semibold truncate" style={{ color: "#9CA3AF" }}>
                                              {TRAIT_LABELS[t].split(" ")[0]}
                                            </p>
                                          </div>
                                        );
                                      })}
                                    </div>
                                  </div>

                                  {/* Footer row */}
                                  <div
                                    className="flex items-center justify-between px-4 py-2 text-[10px]"
                                    style={{ background: "#F9FAFB", borderTop: "1px solid #F3F4F6" }}
                                  >
                                    <div className="flex items-center gap-3" style={{ color: "#9CA3AF" }}>
                                      <span className="flex items-center gap-1"><MapPinIcon className="h-2.5 w-2.5" />{job.location}</span>
                                      <span className="flex items-center gap-1"><BriefcaseIcon className="h-2.5 w-2.5" />{job.jobType}</span>
                                      {job.salary && <span className="font-semibold" style={{ color: "#374151" }}>{job.salary}</span>}
                                    </div>
                                    <div className="flex items-center gap-2">
                                      <span className="font-semibold" style={{ color: "#059669" }}>
                                        ✓ {TRAIT_LABELS[bestTrait.trait].split(" ")[0]}
                                      </span>
                                      {worstTrait.diff > 30 && (
                                        <span className="font-semibold" style={{ color: "#DC2626" }}>
                                          ✗ {TRAIT_LABELS[worstTrait.trait].split(" ")[0]}
                                        </span>
                                      )}
                                    </div>
                                  </div>
                                </Link>
                              );
                            })}
                          </div>
                        </>
                      )}

                      <Link
                        href="/jobs"
                        onClick={() => setOpen(false)}
                        className="flex items-center justify-center gap-2 w-full py-3 rounded-2xl text-sm font-bold text-white transition-all hover:opacity-90"
                        style={{ background: "linear-gradient(135deg, #4B7BF5, #3B6AE8)", boxShadow: "0 4px 20px rgba(75,123,245,0.30)" }}
                      >
                        Бүх ажлын байрыг харах <ArrowRightIcon className="h-4 w-4" />
                      </Link>

                      {/* ── AI CAREER COACH ── */}
                      <div className="mt-5 rounded-2xl border overflow-hidden" style={{ borderColor: "#E2E7EF" }}>
                        {/* Header */}
                        <div className="flex items-center gap-2.5 px-4 py-3" style={{ background: "#111827" }}>
                          <div className="w-7 h-7 rounded-lg flex items-center justify-center shrink-0" style={{ background: "rgba(99,102,241,0.25)" }}>
                            <SparklesIcon className="h-4 w-4" style={{ color: "#A5B4FC" }} />
                          </div>
                          <div>
                            <p className="text-xs font-extrabold text-white">MindMatch AI Зөвлөгөө</p>
                            <p className="text-[10px]" style={{ color: "#6B7280" }}>Таны профайлд суурилсан хувийн зөвлөгөө</p>
                          </div>
                          <span className="ml-auto text-[10px] px-2 py-0.5 rounded-full font-bold" style={{ background: "rgba(99,102,241,0.20)", color: "#A5B4FC" }}>
                            {aiStreaming ? "Бичиж байна..." : "Бэлэн"}
                          </span>
                        </div>

                        {/* Chat messages */}
                        <div className="p-4 space-y-3 overflow-y-auto" style={{ maxHeight: 260, background: "#F9FAFB" }}>
                          {aiMessages.map((msg, i) => (
                            <div key={i} className={`flex ${msg.role === "user" ? "justify-end" : "justify-start"} gap-2`}>
                              {msg.role === "assistant" && (
                                <div className="w-6 h-6 rounded-full flex items-center justify-center shrink-0 mt-0.5" style={{ background: "#111827" }}>
                                  <SparklesIcon className="h-3 w-3" style={{ color: "#A5B4FC" }} />
                                </div>
                              )}
                              <div
                                className="max-w-[82%] px-3 py-2.5 rounded-2xl text-xs leading-relaxed whitespace-pre-wrap"
                                style={{
                                  background: msg.role === "user" ? "#4B7BF5" : "#FFFFFF",
                                  color:      msg.role === "user" ? "#FFFFFF"  : "#111827",
                                  border:     msg.role === "assistant" ? "1px solid #E2E7EF" : "none",
                                  boxShadow:  "0 1px 4px rgba(0,0,0,0.06)",
                                  borderRadius: msg.role === "user" ? "18px 18px 4px 18px" : "18px 18px 18px 4px",
                                }}
                              >
                                {msg.content || (aiStreaming && i === aiMessages.length - 1 ? (
                                  <span className="inline-flex gap-1">
                                    <span className="animate-bounce" style={{ animationDelay: "0ms" }}>●</span>
                                    <span className="animate-bounce" style={{ animationDelay: "150ms" }}>●</span>
                                    <span className="animate-bounce" style={{ animationDelay: "300ms" }}>●</span>
                                  </span>
                                ) : "")}
                              </div>
                            </div>
                          ))}
                          <div ref={chatEndRef} />
                        </div>

                        {/* Quick questions — show only when few messages */}
                        {aiMessages.length <= 1 && (
                          <div className="px-4 py-2.5 flex flex-wrap gap-1.5" style={{ borderTop: "1px solid #E2E7EF", background: "#FFFFFF" }}>
                            <p className="w-full text-[9px] font-bold uppercase tracking-widest mb-1" style={{ color: "#9CA3AF" }}>Түгээмэл асуултууд</p>
                            {[
                              "Надад ямар мэргэжил тохирох вэ?",
                              "Ярилцлагад хэрхэн бэлдэх вэ?",
                              "CV-д юу онцолж бичих вэ?",
                              "Давуу талаа хэрхэн хөгжүүлэх вэ?",
                            ].map((q) => (
                              <button
                                key={q}
                                onClick={() => sendAiMessage(q)}
                                disabled={aiStreaming}
                                className="text-[10px] font-semibold px-2.5 py-1.5 rounded-full border transition-all hover:scale-[1.02] disabled:opacity-40"
                                style={{ background: "#EEF2FE", color: "#4B7BF5", borderColor: "#C7D2FE" }}
                              >
                                {q}
                              </button>
                            ))}
                          </div>
                        )}

                        {/* Input */}
                        <div className="flex gap-2 p-3" style={{ borderTop: "1px solid #E2E7EF", background: "#FFFFFF" }}>
                          <input
                            type="text"
                            value={aiInput}
                            onChange={(e) => setAiInput(e.target.value)}
                            onKeyDown={(e) => { if (e.key === "Enter" && !e.shiftKey) { e.preventDefault(); sendAiMessage(aiInput); } }}
                            placeholder="Карьерийн талаар асуух зүйлээ бичнэ үү..."
                            disabled={aiStreaming}
                            className="flex-1 text-xs px-3 py-2.5 rounded-xl border outline-none transition-all"
                            style={{ borderColor: "#E2E7EF", background: "#F9FAFB", color: "#111827" }}
                          />
                          <button
                            onClick={() => sendAiMessage(aiInput)}
                            disabled={aiStreaming || !aiInput.trim()}
                            className="px-4 py-2 rounded-xl text-sm font-bold text-white transition-all disabled:opacity-40 hover:opacity-90"
                            style={{ background: "#4B7BF5", minWidth: 44 }}
                          >
                            {aiStreaming ? "·" : "→"}
                          </button>
                        </div>
                      </div>
                    </>
                  );
                })()
              ) : (
                /* ── QUESTIONS ── */
                <>
                  {/* Progress */}
                  <div className="mb-6">
                    <div className="flex items-center justify-between mb-2">
                      <span className="text-xs font-semibold" style={{ color: "#374151" }}>
                        {current + 1} / {BIG_FIVE_QUESTIONS.length}
                      </span>
                      <span className="text-xs font-extrabold" style={{ color: "#4B7BF5" }}>{progress}%</span>
                    </div>
                    <div className="h-2 rounded-full overflow-hidden" style={{ background: "#E2E7EF" }}>
                      <div
                        className="h-full rounded-full transition-all duration-500"
                        style={{ width: `${progress}%`, background: "linear-gradient(90deg, #4B7BF5, #6366F1)" }}
                      />
                    </div>
                  </div>

                  {/* Single question with slide animation */}
                  <style>{`
                    @keyframes slideIn {
                      from { opacity: 0; transform: translateX(48px); }
                      to   { opacity: 1; transform: translateX(0); }
                    }
                    @keyframes slideOut {
                      from { opacity: 1; transform: translateX(0); }
                      to   { opacity: 0; transform: translateX(-48px); }
                    }
                    .slide-in  { animation: slideIn  0.28s cubic-bezier(.4,0,.2,1) forwards; }
                    .slide-out { animation: slideOut 0.20s cubic-bezier(.4,0,.2,1) forwards; }
                  `}</style>

                  <div className="overflow-hidden mb-6" style={{ minHeight: 160 }}>
                    {(() => {
                      const q = BIG_FIVE_QUESTIONS[current];
                      if (!q) return null;
                      return (
                        <div
                          key={current}
                          className="slide-in rounded-2xl p-5 border-2"
                          style={{ background: answers[q.id] ? "#EEF2FE" : "#F9FAFB", borderColor: answers[q.id] ? "#4B7BF5" : "#E2E7EF" }}
                        >
                          <p className="text-sm font-semibold mb-4" style={{ color: "#111827" }}>
                            <span className="mr-2 font-extrabold" style={{ color: "#4B7BF5" }}>{q.id}.</span>
                            {q.text}
                          </p>
                          <div className="flex gap-2 flex-wrap sm:flex-nowrap">
                            {ANSWERS.map((label, i) => {
                              const selected = answers[q.id] === i + 1;
                              return (
                                <button
                                  key={i}
                                  onClick={() => {
                                    const val = i + 1;
                                    setAnswers((p) => ({ ...p, [q.id]: val }));
                                    if (current < BIG_FIVE_QUESTIONS.length - 1) {
                                      setTimeout(() => setCurrent((c) => Math.min(BIG_FIVE_QUESTIONS.length - 1, c + 1)), 220);
                                    }
                                  }}
                                  className="flex-1 py-2 rounded-xl text-xs font-semibold border-2 transition-all"
                                  style={{
                                    borderColor: selected ? "#4B7BF5" : "#D5E3FC",
                                    background:  selected ? "#4B7BF5" : "#F0F4FF",
                                    color:       selected ? "#FFFFFF"  : "#4B7BF5",
                                    boxShadow:   selected ? "0 2px 8px rgba(75,123,245,0.35)" : "none",
                                  }}
                                >
                                  {label}
                                </button>
                              );
                            })}
                          </div>
                        </div>
                      );
                    })()}
                  </div>

                  {/* Prev / Next nav */}
                  <div className="flex items-center justify-between mb-5">
                    <button
                      onClick={() => setCurrent((c) => Math.max(0, c - 1))}
                      disabled={current === 0}
                      className="px-4 py-2 rounded-xl text-xs font-semibold border transition-all disabled:opacity-30"
                      style={{ borderColor: "#E2E7EF", color: "#6B7280" }}
                    >
                      ← Өмнөх
                    </button>
                    <div className="flex gap-1">
                      {BIG_FIVE_QUESTIONS.map((_, i) => (
                        <button
                          key={i}
                          onClick={() => setCurrent(i)}
                          className="rounded-full transition-all"
                          style={{
                            width: i === current ? 20 : 7,
                            height: 7,
                            background: answers[BIG_FIVE_QUESTIONS[i].id] ? "#4B7BF5" : i === current ? "#4B7BF5" : "#E2E7EF",
                            opacity: i === current ? 1 : 0.7,
                          }}
                        />
                      ))}
                    </div>
                    <button
                      onClick={() => setCurrent((c) => Math.min(BIG_FIVE_QUESTIONS.length - 1, c + 1))}
                      disabled={current === BIG_FIVE_QUESTIONS.length - 1}
                      className="px-4 py-2 rounded-xl text-xs font-semibold border transition-all disabled:opacity-30"
                      style={{ borderColor: "#E2E7EF", color: "#6B7280" }}
                    >
                      Дараах →
                    </button>
                  </div>

                  {error && (
                    <div className="mb-4 px-4 py-3 rounded-xl text-xs text-center font-semibold" style={{ background: "#FEF2F2", color: "#DC2626", border: "1px solid #FECDD3" }}>
                      {error}
                    </div>
                  )}

                  <button
                    onClick={handleSubmit}
                    disabled={loading || answered < BIG_FIVE_QUESTIONS.length}
                    className="w-full py-3.5 rounded-2xl text-sm font-bold text-white transition-all hover:opacity-90 disabled:opacity-40"
                    style={{
                      background: "linear-gradient(135deg, #4B7BF5, #3B6AE8)",
                      boxShadow: answered === BIG_FIVE_QUESTIONS.length ? "0 4px 20px rgba(75,123,245,0.40)" : "none",
                    }}
                  >
                    {loading ? "Боловсруулж байна..." : answered === BIG_FIVE_QUESTIONS.length ? "Тест дуусгах ✓" : `Тест дуусгах (${answered}/${BIG_FIVE_QUESTIONS.length})`}
                  </button>
                </>
              )}
            </div>
          </div>
        </div>
      )}
    </>
  );
}
