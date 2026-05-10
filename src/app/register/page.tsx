"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { BrainCircuitIcon, ArrowRightIcon, EyeIcon, EyeOffIcon, BriefcaseIcon, UserIcon, TargetIcon, SparklesIcon } from "lucide-react";

const OCEAN_PREVIEW = [
  { label: "Нээлттэй байдал",      score: 78, color: "#4B7BF5" },
  { label: "Хариуцлагатай байдал", score: 85, color: "#059669" },
  { label: "Нийгэмшил",            score: 62, color: "#EA580C" },
  { label: "Нийцтэй байдал",       score: 71, color: "#0284C7" },
  { label: "Сэтгэл хөдлөл",        score: 45, color: "#9333EA" },
];

export default function RegisterPage() {
  const router = useRouter();
  const [form, setForm]         = useState({ name: "", email: "", password: "", role: "JOBSEEKER" });
  const [error, setError]       = useState("");
  const [loading, setLoading]   = useState(false);
  const [showPass, setShowPass] = useState(false);

  async function handleSubmit(e: { preventDefault(): void }) {
    e.preventDefault();
    setLoading(true); setError("");
    try {
      const res  = await fetch("/api/auth/register", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(form),
      });
      const data = await res.json();
      setLoading(false);
      if (!res.ok) setError(data.error ?? "Алдаа гарлаа");
      else router.push("/login?registered=1");
    } catch {
      setLoading(false);
      setError("Серверт холбогдоход алдаа гарлаа");
    }
  }

  const inputClass = "w-full rounded-xl px-4 py-3 text-sm outline-none transition-all";
  const inputStyle = { border: "1.5px solid #E2E7EF", background: "#F7F8FA", color: "#111827" };

  return (
    <div className="fixed inset-0 flex z-50" style={{ background: "#F7F8FA" }}>

      {/* ── Left panel — exactly 50% fullscreen ── */}
      <div
        className="hidden lg:flex lg:w-1/2 flex-col justify-between p-12 relative overflow-hidden"
        style={{ background: "linear-gradient(145deg, #060D1F 0%, #0D1525 50%, #111827 100%)", height: "100%" }}
      >
        {/* Glows */}
        <div className="absolute inset-0 pointer-events-none" style={{ background: "radial-gradient(ellipse 70% 50% at 30% 20%, rgba(75,123,245,0.22) 0%, transparent 60%)" }} />
        <div className="absolute inset-0 pointer-events-none" style={{ background: "radial-gradient(ellipse at 80% 90%, rgba(99,102,241,0.10) 0%, transparent 50%)" }} />
        {/* Dot grid */}
        <div className="absolute inset-0 pointer-events-none opacity-[0.07]" style={{ backgroundImage: "radial-gradient(circle, white 1px, transparent 1px)", backgroundSize: "32px 32px" }} />

        {/* Logo */}
        <div className="relative flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl flex items-center justify-center" style={{ background: "rgba(75,123,245,0.18)", border: "1px solid rgba(75,123,245,0.30)" }}>
            <BrainCircuitIcon className="h-5 w-5" style={{ color: "#93B8FC" }} />
          </div>
          <span className="text-xl font-extrabold text-white">
            Mind<span style={{ color: "#93B8FC" }}>Match</span>
          </span>
        </div>

        {/* Center: headline + OCEAN card */}
        <div className="relative space-y-7">
          <div>
            <span className="inline-flex items-center gap-1.5 text-[10px] font-bold uppercase tracking-widest px-3 py-1 rounded-full mb-5" style={{ background: "rgba(75,123,245,0.15)", color: "#93B8FC", border: "1px solid rgba(75,123,245,0.25)" }}>
              <SparklesIcon className="h-3 w-3" /> Big Five · OCEAN загвар
            </span>
            <h2 className="text-4xl font-extrabold text-white leading-[1.12]">
              Тест өгч,<br />
              <span style={{ background: "linear-gradient(90deg, #4B7BF5, #93B8FC)", WebkitBackgroundClip: "text", WebkitTextFillColor: "transparent" }}>
                зан чанартаа тохирох
              </span><br />
              ажлаа олоорой
            </h2>
            <p className="mt-4 text-sm leading-relaxed" style={{ color: "#6B7280" }}>
              30 асуулт — ~10 минут. Шинжлэх ухаанд суурилсан OCEAN тест таны давуу талыг илрүүлж, хамгийн тохирох ажлын байруудыг санална.
            </p>
          </div>

          {/* OCEAN preview card */}
          <div
            className="rounded-2xl p-5 border"
            style={{
              background: "rgba(17,24,39,0.70)",
              borderColor: "rgba(75,123,245,0.20)",
              backdropFilter: "blur(12px)",
            }}
          >
            <div className="flex items-center justify-between mb-4">
              <p className="text-xs font-bold text-white">Таны OCEAN профайл</p>
              <span className="text-[10px] font-semibold px-2 py-0.5 rounded-full" style={{ background: "rgba(75,123,245,0.15)", color: "#93B8FC" }}>Жишээ</span>
            </div>
            <div className="space-y-2.5">
              {OCEAN_PREVIEW.map(({ label, score, color }) => (
                <div key={label}>
                  <div className="flex justify-between text-[11px] mb-1">
                    <span style={{ color: "#9CA3AF" }}>{label}</span>
                    <span className="font-bold" style={{ color }}>{score}%</span>
                  </div>
                  <div className="h-1.5 rounded-full overflow-hidden" style={{ background: "rgba(255,255,255,0.07)" }}>
                    <div className="h-full rounded-full" style={{ width: `${score}%`, background: color }} />
                  </div>
                </div>
              ))}
            </div>
            <div className="mt-4 p-2.5 rounded-xl flex items-center gap-2" style={{ background: "rgba(75,123,245,0.12)", border: "1px solid rgba(75,123,245,0.20)" }}>
              <TargetIcon className="h-3.5 w-3.5 shrink-0" style={{ color: "#4B7BF5" }} />
              <p className="text-[11px] font-semibold" style={{ color: "#93B8FC" }}>Тохирол: 92% — Senior Frontend Developer</p>
            </div>
          </div>
        </div>

        {/* Bottom stats */}
        <div className="relative flex items-center gap-8 pt-6" style={{ borderTop: "1px solid rgba(255,255,255,0.07)" }}>
          {[
            { val: "500+", label: "Ажил хайгч" },
            { val: "200+", label: "Ажлын байр" },
            { val: "85%",  label: "Тохирол амжилт" },
          ].map(({ val, label }) => (
            <div key={label}>
              <p className="text-lg font-extrabold" style={{ color: "#93B8FC" }}>{val}</p>
              <p className="text-[11px] mt-0.5" style={{ color: "#6B7280" }}>{label}</p>
            </div>
          ))}
        </div>
      </div>

      {/* ── Right panel — form ── */}
      <div className="flex-1 flex items-center justify-center px-6 py-12 overflow-y-auto">
        <div className="w-full max-w-sm">

          {/* Mobile logo */}
          <div className="flex lg:hidden items-center justify-center gap-2 mb-8">
            <div className="w-9 h-9 rounded-xl flex items-center justify-center" style={{ background: "#111827" }}>
              <BrainCircuitIcon className="h-5 w-5 text-white" />
            </div>
            <span className="text-xl font-extrabold" style={{ color: "#111827" }}>
              Mind<span style={{ color: "#4B7BF5" }}>Match</span>
            </span>
          </div>

          <h1 className="text-2xl font-extrabold mb-1" style={{ color: "#111827" }}>Бүртгэл үүсгэх</h1>
          <p className="text-sm mb-8" style={{ color: "#6B7280" }}>Хэдхэн минутад бүртгүүлж тест өгнө</p>

          {error && (
            <div className="px-4 py-3 rounded-xl text-sm mb-5 flex items-center gap-2" style={{ background: "#FEF2F2", color: "#DC2626", border: "1px solid #FECDD3" }}>
              <span>⚠</span> {error}
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label className="block text-xs font-semibold mb-1.5" style={{ color: "#374151" }}>Таны нэр</label>
              <input
                type="text" required
                value={form.name}
                onChange={(e) => setForm({ ...form, name: e.target.value })}
                placeholder="Бүтэн нэрээ оруулна уу"
                className={inputClass} style={inputStyle}
                onFocus={(e) => (e.target.style.borderColor = "#4B7BF5")}
                onBlur={(e)  => (e.target.style.borderColor = "#E2E7EF")}
              />
            </div>

            <div>
              <label className="block text-xs font-semibold mb-1.5" style={{ color: "#374151" }}>Имэйл хаяг</label>
              <input
                type="email" required
                value={form.email}
                onChange={(e) => setForm({ ...form, email: e.target.value })}
                placeholder="email@example.com"
                className={inputClass} style={inputStyle}
                onFocus={(e) => (e.target.style.borderColor = "#4B7BF5")}
                onBlur={(e)  => (e.target.style.borderColor = "#E2E7EF")}
              />
            </div>

            <div>
              <label className="block text-xs font-semibold mb-1.5" style={{ color: "#374151" }}>Нууц үг</label>
              <div className="relative">
                <input
                  type={showPass ? "text" : "password"} required minLength={6}
                  value={form.password}
                  onChange={(e) => setForm({ ...form, password: e.target.value })}
                  placeholder="Дор хаяж 6 тэмдэгт"
                  className={inputClass + " pr-11"} style={inputStyle}
                  onFocus={(e) => (e.target.style.borderColor = "#4B7BF5")}
                  onBlur={(e)  => (e.target.style.borderColor = "#E2E7EF")}
                />
                <button type="button" onClick={() => setShowPass(!showPass)} className="absolute right-3.5 top-1/2 -translate-y-1/2" style={{ color: "#9CA3AF" }}>
                  {showPass ? <EyeOffIcon className="h-4 w-4" /> : <EyeIcon className="h-4 w-4" />}
                </button>
              </div>
            </div>

            {/* Role selector */}
            <div>
              <label className="block text-xs font-semibold mb-2" style={{ color: "#374151" }}>Та ямар зорилгоор нэвтрэх вэ?</label>
              <div className="grid grid-cols-2 gap-3">
                {[
                  { val: "JOBSEEKER", label: "Ажил хайж байна",   icon: UserIcon,      desc: "Тестэд суурилсан тохирох ажил" },
                  { val: "EMPLOYER",  label: "Ажилтан авч байна",  icon: BriefcaseIcon, desc: "Зан чанарт нийцсэн хүнийг ол" },
                ].map(({ val, label, icon: Icon, desc }) => (
                  <button
                    key={val}
                    type="button"
                    onClick={() => setForm({ ...form, role: val })}
                    className="flex flex-col items-start gap-1.5 p-3.5 rounded-xl border text-left transition-all"
                    style={{
                      borderColor: form.role === val ? "#4B7BF5" : "#E2E7EF",
                      background:  form.role === val ? "#EEF2FE" : "#FFFFFF",
                      boxShadow:   form.role === val ? "0 0 0 3px rgba(75,123,245,0.12)" : "none",
                    }}
                  >
                    <Icon className="h-4 w-4" style={{ color: form.role === val ? "#4B7BF5" : "#9CA3AF" }} />
                    <span className="text-xs font-bold leading-tight" style={{ color: form.role === val ? "#4B7BF5" : "#374151" }}>{label}</span>
                    <span className="text-[10px] leading-tight" style={{ color: "#9CA3AF" }}>{desc}</span>
                  </button>
                ))}
              </div>
            </div>

            <button
              type="submit"
              disabled={loading}
              className="w-full py-3.5 rounded-xl text-sm font-bold text-white flex items-center justify-center gap-2 transition-all hover:opacity-90 disabled:opacity-50"
              style={{ background: "linear-gradient(135deg, #4B7BF5, #3B6AE8)", boxShadow: "0 4px 18px rgba(75,123,245,0.40)" }}
            >
              {loading
                ? <><div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />Бүртгэж байна...</>
                : <>Бүртгүүлж эхлэх <ArrowRightIcon className="h-4 w-4" /></>
              }
            </button>
          </form>

          <div className="mt-6 pt-6 border-t text-center" style={{ borderColor: "#E2E7EF" }}>
            <p className="text-sm" style={{ color: "#6B7280" }}>
              Бүртгэлтэй юу?{" "}
              <Link href="/login" className="font-bold hover:underline" style={{ color: "#4B7BF5" }}>Нэвтрэх</Link>
            </p>
          </div>

        </div>
      </div>
    </div>
  );
}
