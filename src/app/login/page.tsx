"use client";

import { useState, Suspense } from "react";
import { signIn, getSession } from "next-auth/react";
import { useRouter, useSearchParams } from "next/navigation";
import Link from "next/link";
import { BrainCircuitIcon, EyeIcon, EyeOffIcon, ArrowRightIcon, SparklesIcon, TargetIcon, TrendingUpIcon } from "lucide-react";

function LoginForm() {
  const router = useRouter();
  const params = useSearchParams();
  const [form, setForm]         = useState({ email: "", password: "" });
  const [error, setError]       = useState("");
  const [loading, setLoading]   = useState(false);
  const [showPass, setShowPass] = useState(false);

  async function handleSubmit(e: { preventDefault(): void }) {
    e.preventDefault();
    setLoading(true); setError("");
    const res = await signIn("credentials", { ...form, redirect: false });
    setLoading(false);
    if (res?.error) {
      setError("Имэйл эсвэл нууц үг буруу байна");
    } else {
      const session = await getSession();
      if (session?.user?.role === "EMPLOYER") {
        router.push("/employer/dashboard");
      } else {
        router.push("/");
      }
    }
  }

  return (
    <div className="fixed inset-0 flex z-50" style={{ background: "#F7F8FA" }}>

      {/* Left panel — exactly 50% fullscreen */}
      <div
        className="hidden lg:flex lg:w-1/2 flex-col justify-between p-14 relative overflow-hidden"
        style={{ background: "linear-gradient(145deg, #060D1F 0%, #0D1525 50%, #111827 100%)", height: "100%" }}
      >
        {/* Glows */}
        <div className="absolute inset-0 pointer-events-none" style={{ background: "radial-gradient(ellipse 70% 50% at 30% 20%, rgba(75,123,245,0.22) 0%, transparent 60%)" }} />
        <div className="absolute inset-0 pointer-events-none" style={{ background: "radial-gradient(ellipse at 80% 90%, rgba(99,102,241,0.10) 0%, transparent 50%)" }} />
        <div className="absolute inset-0 pointer-events-none opacity-[0.07]" style={{ backgroundImage: "radial-gradient(circle, white 1px, transparent 1px)", backgroundSize: "32px 32px" }} />

        {/* Logo */}
        <div className="relative flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl flex items-center justify-center" style={{ background: "rgba(75,123,245,0.20)", border: "1px solid rgba(75,123,245,0.35)" }}>
            <BrainCircuitIcon className="h-5 w-5" style={{ color: "#93B8FC" }} />
          </div>
          <span className="text-xl font-extrabold text-white">
            Mind<span style={{ color: "#93B8FC" }}>Match</span>
          </span>
        </div>

        {/* Center — fully centered */}
        <div className="relative text-center">
          <span className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-widest px-4 py-1.5 rounded-full mb-8" style={{ background: "rgba(75,123,245,0.15)", color: "#93B8FC", border: "1px solid rgba(75,123,245,0.25)" }}>
            <SparklesIcon className="h-3.5 w-3.5" /> Big Five · OCEAN загвар
          </span>
          <h2 className="text-5xl font-extrabold text-white leading-[1.1] mb-5">
            Таны зан чанарт<br />
            <span style={{ background: "linear-gradient(90deg, #4B7BF5, #93B8FC)", WebkitBackgroundClip: "text", WebkitTextFillColor: "transparent" }}>
              тохирох ажлыг
            </span><br />
            олоорой
          </h2>
          <p className="text-base leading-relaxed mb-10" style={{ color: "#8BA3C7" }}>
            30 асуулт, ~10 минут. Нэвтрэхгүйгээр ч тест өгч дүнгээ харах боломжтой.
          </p>

          <div className="space-y-3 mb-10 text-left inline-block w-full max-w-xs mx-auto">
            {[
              { icon: SparklesIcon,   text: "Big Five (OCEAN) тест — 30 асуулт, ~10 минут" },
              { icon: TargetIcon,     text: "Ажлын байртай % тохирол тооцоолол" },
              { icon: TrendingUpIcon, text: "Хувийн карьерийн тайлан болон AI зөвлөгөө" },
            ].map(({ icon: Icon, text }, i) => (
              <div key={i} className="flex items-center gap-3">
                <div className="w-9 h-9 rounded-xl flex items-center justify-center shrink-0" style={{ background: "rgba(75,123,245,0.15)", border: "1px solid rgba(75,123,245,0.22)" }}>
                  <Icon className="h-4.5 w-4.5 h-5 w-5" style={{ color: "#93B8FC" }} />
                </div>
                <p className="text-sm font-medium" style={{ color: "#C4D3F8" }}>{text}</p>
              </div>
            ))}
          </div>

          {/* CTA button */}
          <div>
            <Link
              href="/?test=1"
              className="inline-flex items-center gap-2 px-8 py-3.5 rounded-2xl text-base font-bold text-white transition-all hover:opacity-90 hover:scale-[1.02]"
              style={{ background: "#4B7BF5", boxShadow: "0 4px 28px rgba(75,123,245,0.50)" }}
            >
              <BrainCircuitIcon className="h-5 w-5" />
              Тест эхлэх
              <ArrowRightIcon className="h-5 w-5" />
            </Link>
          </div>
        </div>

        {/* Bottom stats — centered */}
        <div className="relative flex items-center justify-center gap-10 pt-6" style={{ borderTop: "1px solid rgba(255,255,255,0.07)" }}>
          {[{ val: "500+", label: "Ажил хайгч" }, { val: "200+", label: "Ажлын байр" }, { val: "85%", label: "Тохирох амжилт" }].map(({ val, label }) => (
            <div key={label} className="text-center">
              <p className="text-xl font-extrabold" style={{ color: "#93B8FC" }}>{val}</p>
              <p className="text-xs mt-0.5" style={{ color: "#6B7280" }}>{label}</p>
            </div>
          ))}
        </div>
      </div>

      {/* Right panel — form */}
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

          <h1 className="text-2xl font-extrabold mb-1" style={{ color: "#111827" }}>Сайн уу, буцаж ирлээ</h1>
          <p className="text-sm mb-8" style={{ color: "#6B7280" }}>Бүртгэлдээ нэвтэрнэ үү</p>

          {params.get("registered") && (
            <div className="px-4 py-3 rounded-xl text-sm mb-5 flex items-center gap-2" style={{ background: "#EEF2FE", color: "#3B6AE8", border: "1px solid #D5E3FC" }}>
              <span className="text-base">✓</span> Бүртгэл амжилттай үүслээ. Нэвтэрнэ үү.
            </div>
          )}
          {error && (
            <div className="px-4 py-3 rounded-xl text-sm mb-5 flex items-center gap-2" style={{ background: "#FEF2F2", color: "#DC2626", border: "1px solid #FECDD3" }}>
              <span>⚠</span> {error}
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label className="block text-xs font-semibold mb-1.5" style={{ color: "#374151" }}>Имэйл хаяг</label>
              <input
                type="email"
                required
                value={form.email}
                onChange={(e) => setForm({ ...form, email: e.target.value })}
                placeholder="email@example.com"
                className="w-full rounded-xl px-4 py-3 text-sm outline-none transition-all"
                style={{ border: "1.5px solid #E2E7EF", background: "#F7F8FA", color: "#111827" }}
                onFocus={(e) => (e.target.style.borderColor = "#4B7BF5")}
                onBlur={(e) => (e.target.style.borderColor = "#E2E7EF")}
              />
            </div>

            <div>
              <label className="block text-xs font-semibold mb-1.5" style={{ color: "#374151" }}>Нууц үг</label>
              <div className="relative">
                <input
                  type={showPass ? "text" : "password"}
                  required
                  value={form.password}
                  onChange={(e) => setForm({ ...form, password: e.target.value })}
                  placeholder="••••••••"
                  className="w-full rounded-xl px-4 py-3 text-sm outline-none transition-all pr-11"
                  style={{ border: "1.5px solid #E2E7EF", background: "#F7F8FA", color: "#111827" }}
                  onFocus={(e) => (e.target.style.borderColor = "#4B7BF5")}
                  onBlur={(e) => (e.target.style.borderColor = "#E2E7EF")}
                />
                <button type="button" onClick={() => setShowPass(!showPass)} className="absolute right-3.5 top-1/2 -translate-y-1/2" style={{ color: "#9CA3AF" }}>
                  {showPass ? <EyeOffIcon className="h-4 w-4" /> : <EyeIcon className="h-4 w-4" />}
                </button>
              </div>
            </div>

            <button
              type="submit"
              disabled={loading}
              className="w-full py-3 rounded-xl text-sm font-bold text-white flex items-center justify-center gap-2 transition-all hover:opacity-90 disabled:opacity-50 mt-2"
              style={{ background: "linear-gradient(135deg, #4B7BF5, #3B6AE8)", boxShadow: "0 4px 18px rgba(75,123,245,0.40)" }}
            >
              {loading
                ? <><div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />Нэвтэрж байна...</>
                : <>Нэвтрэх <ArrowRightIcon className="h-4 w-4" /></>
              }
            </button>
          </form>

          <div className="mt-6 pt-6 border-t text-center" style={{ borderColor: "#E2E7EF" }}>
            <p className="text-sm" style={{ color: "#6B7280" }}>
              Бүртгэлгүй юу?{" "}
              <Link href="/register" className="font-bold hover:underline" style={{ color: "#4B7BF5" }}>Бүртгүүлэх</Link>
            </p>
          </div>

        </div>
      </div>
    </div>
  );
}

export default function LoginPage() {
  return <Suspense><LoginForm /></Suspense>;
}
