import Link from "next/link";
import { BrainCircuitIcon, TargetIcon, TrendingUpIcon, BriefcaseIcon, SparklesIcon, CheckIcon } from "lucide-react";
import AssessmentWidget from "@/components/AssessmentWidget";
import OpenTestButton from "@/components/OpenTestButton";

const OCEAN_PREVIEW = [
  { label: "Нээлттэй байдал",      score: 78, color: "#4B7BF5" },
  { label: "Хариуцлагатай байдал", score: 85, color: "#059669" },
  { label: "Нийгэмшил",            score: 62, color: "#EA580C" },
  { label: "Нийцтэй байдал",       score: 71, color: "#0284C7" },
  { label: "Сэтгэл хөдлөл",        score: 45, color: "#9333EA" },
];

export default function HomePage() {
  return (
    <div>

      {/* ── HERO ── */}
      <section
        className="relative overflow-hidden"
        style={{
          marginTop: "-4rem",
          marginLeft: "calc(50% - 50vw)",
          width: "100vw",
          background: "#060D1F",
          paddingBottom: "6rem",
        }}
      >
        {/* Radial blue glow top-center */}
        <div
          className="absolute inset-0 pointer-events-none"
          style={{ background: "radial-gradient(ellipse 100% 55% at 50% -5%, rgba(75,123,245,0.38) 0%, transparent 65%)" }}
        />
        {/* Subtle dot grid */}
        <div
          className="absolute inset-0 pointer-events-none"
          style={{
            backgroundImage: "radial-gradient(circle, rgba(255,255,255,0.10) 1px, transparent 1px)",
            backgroundSize: "36px 36px",
          }}
        />

        {/* ── Split layout ── */}
        <div className="relative max-w-6xl mx-auto px-6 sm:px-10 pt-36 pb-4">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-16 items-center">

            {/* Left: text */}
            <div>
              <span
                className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full text-xs font-bold mb-8 border"
                style={{ background: "rgba(75,123,245,0.12)", color: "#93B8FC", borderColor: "rgba(75,123,245,0.30)" }}
              >
                <SparklesIcon className="h-3.5 w-3.5" />
                OCEAN · Big Five · MBTI загваруудад суурилсан
              </span>

              <h1 className="text-5xl sm:text-6xl font-extrabold leading-[1.08] tracking-tight text-white mb-6">
                Таны зан чанарт<br />
                <span style={{ background: "linear-gradient(90deg, #4B7BF5 0%, #93B8FC 100%)", WebkitBackgroundClip: "text", WebkitTextFillColor: "transparent" }}>
                  тохирох ажлыг
                </span>{" "}
                олоорой
              </h1>

              <p className="text-lg leading-relaxed mb-8" style={{ color: "#8BA3C7" }}>
                30 асуулттай сэтгэл зүйн тест өгч, таны OCEAN профайлд нийцэх ажлын байруудыг зан чанараар нь эрэмбэлэн харуулна.
              </p>

              <ul className="space-y-2.5 mb-10">
                {[
                  "Шинжлэх ухаанд суурилсан Big Five тест",
                  "Ажлын байртай % тохирол автомат тооцоолол",
                  "Хувийн карьерийн тайлан болон зөвлөгөө",
                ].map((item) => (
                  <li key={item} className="flex items-center gap-2.5 text-sm" style={{ color: "#8BA3C7" }}>
                    <div className="w-5 h-5 rounded-full flex items-center justify-center shrink-0" style={{ background: "rgba(75,123,245,0.18)" }}>
                      <CheckIcon className="h-3 w-3" style={{ color: "#4B7BF5" }} />
                    </div>
                    {item}
                  </li>
                ))}
              </ul>

              <div className="flex flex-col sm:flex-row gap-3">
                <OpenTestButton />
                <Link
                  href="/jobs"
                  className="inline-flex items-center justify-center gap-2 px-7 py-3.5 rounded-2xl text-sm font-semibold transition-all"
                  style={{ background: "rgba(255,255,255,0.07)", color: "rgba(255,255,255,0.80)", border: "1px solid rgba(255,255,255,0.14)" }}
                >
                  <BriefcaseIcon className="h-4 w-4" /> Ажлын байр харах
                </Link>
              </div>

              {/* Stats */}
              <div className="flex items-center gap-8 mt-10 pt-8" style={{ borderTop: "1px solid rgba(255,255,255,0.08)" }}>
                {[
                  { val: "500+", label: "Ажил хайгч" },
                  { val: "200+", label: "Ажлын байр" },
                  { val: "85%",  label: "Тохирол амжилт" },
                ].map(({ val, label }) => (
                  <div key={label}>
                    <p className="text-xl font-extrabold" style={{ color: "#93B8FC" }}>{val}</p>
                    <p className="text-xs mt-0.5" style={{ color: "rgba(255,255,255,0.40)" }}>{label}</p>
                  </div>
                ))}
              </div>
            </div>

            {/* Right: floating OCEAN card */}
            <div className="flex flex-col gap-4">
              <div
                className="rounded-3xl p-6 border"
                style={{
                  background: "rgba(17,24,39,0.75)",
                  borderColor: "rgba(75,123,245,0.22)",
                  backdropFilter: "blur(16px)",
                  boxShadow: "0 32px 80px rgba(0,0,0,0.55), 0 0 0 1px rgba(75,123,245,0.08)",
                }}
              >
                <div className="flex items-center gap-3 mb-5">
                  <div className="w-9 h-9 rounded-xl flex items-center justify-center" style={{ background: "#4B7BF5" }}>
                    <BrainCircuitIcon className="h-4.5 w-4.5 text-white h-5 w-5" />
                  </div>
                  <div>
                    <p className="text-sm font-bold text-white">OCEAN Профайл</p>
                    <p className="text-xs" style={{ color: "#6B7280" }}>Таны зан чанарын тайлан</p>
                  </div>
                  <span className="ml-auto text-[10px] font-bold px-2.5 py-1 rounded-full" style={{ background: "rgba(75,123,245,0.14)", color: "#93B8FC" }}>Жишээ</span>
                </div>

                <div className="space-y-3 mb-5">
                  {OCEAN_PREVIEW.map(({ label, score, color }) => (
                    <div key={label}>
                      <div className="flex justify-between text-xs mb-1.5">
                        <span style={{ color: "#9CA3AF" }}>{label}</span>
                        <span className="font-bold" style={{ color }}>{score}%</span>
                      </div>
                      <div className="h-1.5 rounded-full overflow-hidden" style={{ background: "rgba(255,255,255,0.08)" }}>
                        <div className="h-full rounded-full" style={{ width: `${score}%`, background: color }} />
                      </div>
                    </div>
                  ))}
                </div>

                <div className="p-3 rounded-xl flex items-center gap-2" style={{ background: "rgba(75,123,245,0.12)", border: "1px solid rgba(75,123,245,0.22)" }}>
                  <TargetIcon className="h-4 w-4 shrink-0" style={{ color: "#4B7BF5" }} />
                  <p className="text-xs font-semibold" style={{ color: "#93B8FC" }}>Тохирох ажлын байр: 92% — Senior Frontend Dev</p>
                </div>
              </div>

              {/* Mini match card */}
              <div
                className="rounded-2xl p-4 border flex items-center gap-4"
                style={{
                  background: "rgba(17,24,39,0.60)",
                  borderColor: "rgba(255,255,255,0.08)",
                  backdropFilter: "blur(12px)",
                }}
              >
                <div className="w-10 h-10 rounded-xl flex items-center justify-center shrink-0" style={{ background: "rgba(5,150,105,0.20)" }}>
                  <BriefcaseIcon className="h-5 w-5" style={{ color: "#059669" }} />
                </div>
                <div className="flex-1 min-w-0">
                  <p className="text-sm font-bold text-white truncate">Product Manager</p>
                  <p className="text-xs" style={{ color: "#6B7280" }}>Mongolian Tech LLC</p>
                </div>
                <div className="text-right shrink-0">
                  <p className="text-lg font-extrabold" style={{ color: "#059669" }}>88%</p>
                  <p className="text-[10px]" style={{ color: "#6B7280" }}>тохирол</p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ── HOW IT WORKS ── */}
      <section className="py-24 mb-4">
        <div className="text-center mb-14">
          <span className="inline-block text-xs font-bold uppercase tracking-widest px-4 py-1.5 rounded-full mb-5" style={{ background: "#EEF2FE", color: "#4B7BF5" }}>
            Хэрхэн ажилладаг вэ
          </span>
          <h2 className="text-4xl sm:text-5xl font-extrabold mb-4 leading-tight" style={{ color: "#111827" }}>
            3 алхамаар ажлаа олоорой
          </h2>
          <p className="text-lg max-w-xl mx-auto" style={{ color: "#6B7280" }}>
            Бүртгүүлэхээс ажил олох хүртэл 10 минутын дотор
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 relative">
          {/* connector lines */}
          <div className="hidden md:block absolute top-10 left-[33%] right-[33%] h-px" style={{ background: "linear-gradient(90deg, #4B7BF5, #93B8FC)" }} />

          {[
            {
              n: "01", icon: BrainCircuitIcon,
              title: "Тест өгнө",
              desc: "30 асуулттай OCEAN тест өгнө. ~10 минут шаарддаг.",
              color: "#4B7BF5", bg: "#EEF2FE",
            },
            {
              n: "02", icon: TargetIcon,
              title: "Профайл гарна",
              desc: "Таны 5 шинж чанарын дэлгэрэнгүй тайлан, карьерийн зөвлөгөө.",
              color: "#3B6AE8", bg: "#D5E3FC",
            },
            {
              n: "03", icon: TrendingUpIcon,
              title: "Ажлаа олно",
              desc: "Тохирол % -аар эрэмбэлэгдсэн ажлын байруудаас сонгоно.",
              color: "#059669", bg: "#D1FAE5",
            },
          ].map(({ n, icon: Icon, title, desc, color, bg }) => (
            <div
              key={n}
              className="rounded-3xl p-8 border flex flex-col items-center text-center"
              style={{ background: "#FFFFFF", borderColor: "#E2E7EF", boxShadow: "0 4px 24px rgba(17,24,39,0.05)" }}
            >
              <div className="w-14 h-14 rounded-2xl flex items-center justify-center mb-5" style={{ background: bg }}>
                <Icon className="h-7 w-7" style={{ color }} />
              </div>
              <span className="text-xs font-extrabold tracking-widest mb-2" style={{ color }}>{n}</span>
              <h3 className="text-lg font-extrabold mb-3" style={{ color: "#111827" }}>{title}</h3>
              <p className="text-sm leading-relaxed" style={{ color: "#6B7280" }}>{desc}</p>
            </div>
          ))}
        </div>
      </section>

      {/* ── OCEAN DETAIL SECTION ── */}
      <section className="grid grid-cols-1 lg:grid-cols-2 items-center mb-28 gap-16">
        <div
          className="rounded-2xl p-7 border"
          style={{ background: "#FFFFFF", borderColor: "#E2E7EF", boxShadow: "0 4px 24px rgba(17,24,39,0.06)" }}
        >
          <div className="flex items-center gap-3 mb-6">
            <div className="w-10 h-10 rounded-xl flex items-center justify-center" style={{ background: "#4B7BF5" }}>
              <BrainCircuitIcon className="h-5 w-5 text-white" />
            </div>
            <div>
              <p className="font-bold text-sm" style={{ color: "#111827" }}>OCEAN Профайл</p>
              <p className="text-xs" style={{ color: "#6B7280" }}>Таны зан чанарын тайлан</p>
            </div>
            <span className="ml-auto text-[10px] font-bold px-2.5 py-1 rounded-full" style={{ background: "#EEF2FE", color: "#4B7BF5" }}>Жишээ</span>
          </div>

          <div className="space-y-4">
            {OCEAN_PREVIEW.map(({ label, score, color }) => (
              <div key={label}>
                <div className="flex justify-between text-xs mb-1.5">
                  <span style={{ color: "#6B7280" }}>{label}</span>
                  <span className="font-bold" style={{ color }}>{score}%</span>
                </div>
                <div className="h-2 rounded-full overflow-hidden" style={{ background: "#E2E7EF" }}>
                  <div className="h-full rounded-full" style={{ width: `${score}%`, background: color }} />
                </div>
              </div>
            ))}
          </div>

          <div className="mt-6 p-4 rounded-xl" style={{ background: "#EEF2FE" }}>
            <p className="text-xs font-semibold" style={{ color: "#374151" }}>
              ✨ Ажлын хэв маяг: Бие даасан, гүнзгий бодох дуртай
            </p>
          </div>
          <div className="flex items-center gap-3 mt-4 p-3 rounded-xl" style={{ background: "#D5E3FC" }}>
            <TargetIcon className="h-4 w-4 shrink-0" style={{ color: "#4B7BF5" }} />
            <p className="text-xs font-bold" style={{ color: "#111827" }}>Тохирох ажлын байр: 92% — Senior Frontend Developer</p>
          </div>
        </div>

        <div>
          <p className="text-xs font-bold uppercase tracking-widest mb-4" style={{ color: "#4B7BF5" }}>Яагаад OCEAN тест вэ</p>
          <h2 className="text-4xl font-extrabold leading-tight mb-5" style={{ color: "#111827" }}>
            Таны зан чанарыг<br />шинжилж, тохирох<br />ажлыг олно
          </h2>
          <p className="text-base leading-relaxed mb-8" style={{ color: "#6B7280" }}>
            OCEAN загвар нь дэлхийд хамгийн өргөн хэрэглэгддэг сэтгэл зүйн тестийн систем.
            30 асуултанд хариулснаар таны давуу тал, ажлын хэв маяг тодорхойлогдоно.
          </p>
          <div className="space-y-4">
            {[
              { n: "01", t: "Бүртгүүлж, тест өгнө",   d: "30 асуулт, ~10 минут" },
              { n: "02", t: "OCEAN профайл гарна",      d: "5 шинж чанарын тайлан" },
              { n: "03", t: "Тохирох ажлаа сонгоно",   d: "% эрэмбэлэгдсэн жагсаалт" },
            ].map((s) => (
              <div key={s.n} className="flex items-start gap-4">
                <div className="w-9 h-9 rounded-xl flex items-center justify-center text-xs font-extrabold shrink-0" style={{ background: "#EEF2FE", color: "#4B7BF5" }}>
                  {s.n}
                </div>
                <div className="pt-0.5">
                  <p className="font-bold text-sm" style={{ color: "#111827" }}>{s.t}</p>
                  <p className="text-xs mt-0.5" style={{ color: "#6B7280" }}>{s.d}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ── FEATURES ── */}
      <section className="mb-28">
        <div className="text-center mb-16">
          <span className="inline-block text-xs font-bold uppercase tracking-widest px-4 py-1.5 rounded-full mb-5" style={{ background: "#EEF2FE", color: "#4B7BF5" }}>
            Давуу тал
          </span>
          <h2 className="text-4xl sm:text-5xl font-extrabold mb-5 leading-tight" style={{ color: "#111827" }}>
            Яагаад MindMatch вэ?
          </h2>
          <p className="text-lg max-w-2xl mx-auto leading-relaxed" style={{ color: "#6B7280" }}>
            Зөвхөн CV биш — таны зан чанар, ажлын соёл, харилцааны хэв маягийг
            нарийвчлан шинжлэн тохирох ажлыг олно
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {[
            {
              icon: BrainCircuitIcon,
              iconBg: "linear-gradient(135deg, #111827, #1F2937)",
              accent: "#4B7BF5", accentBg: "#EEF2FE",
              title: "Big Five тест",
              desc: "OCEAN загварт суурилсан 30 асуулт. Нээлттэй байдал, хариуцлага, нийгэмшил, нийцтэй байдал, сэтгэл хөдлөл — таны зан чанарын бүрэн зураглал.",
              tag: "Шинжлэх ухаанд суурилсан",
              stat: "30 асуулт · 10 мин",
            },
            {
              icon: TargetIcon,
              iconBg: "linear-gradient(135deg, #4B7BF5, #3B6AE8)",
              accent: "#3B6AE8", accentBg: "#D5E3FC",
              title: "Ухаалаг тохируулга",
              desc: "Таны OCEAN оноог ажлын байрны шаардлагатай харьцуулан тохирох хувийг бодит цагт тооцоолно. Хамгийн тохирохыг эрэмбэлэн харуулна.",
              tag: "Автомат тооцоолол",
              stat: "% тохирол · Эрэмбэлэл",
            },
            {
              icon: TrendingUpIcon,
              iconBg: "linear-gradient(135deg, #059669, #047857)",
              accent: "#059669", accentBg: "#D1FAE5",
              title: "AI Карьер зөвлөх",
              desc: "Таны OCEAN профайлд суурилсан хувийн карьерийн зөвлөгөө. Ярилцлагад бэлдэх, CV бичих, мэргэжил сонгох зэрэгт бодит дэмжлэг.",
              tag: "Хувийн тайлан",
              stat: "AI · Бодит цаг",
            },
          ].map(({ icon: Icon, iconBg, accent, accentBg, title, desc, tag, stat }, i) => (
            <div
              key={i}
              className="group rounded-3xl p-9 border flex flex-col transition-all duration-300 hover:-translate-y-2 hover:shadow-2xl cursor-default"
              style={{ background: "#FFFFFF", borderColor: "#E2E7EF", boxShadow: "0 4px 24px rgba(17,24,39,0.06)" }}
            >
              <div className="w-16 h-16 rounded-2xl flex items-center justify-center mb-7 shrink-0" style={{ background: iconBg, boxShadow: `0 8px 24px ${accent}33` }}>
                <Icon className="h-8 w-8 text-white" />
              </div>
              <h3 className="text-2xl font-extrabold mb-3 leading-tight" style={{ color: "#111827" }}>{title}</h3>
              <p className="text-base leading-relaxed mb-7 flex-1" style={{ color: "#6B7280" }}>{desc}</p>
              <div className="flex items-center justify-between pt-5 border-t" style={{ borderColor: "#F3F4F6" }}>
                <span className="text-xs font-bold px-3 py-1.5 rounded-full" style={{ background: accentBg, color: accent }}>{tag}</span>
                <span className="text-xs font-semibold" style={{ color: "#9CA3AF" }}>{stat}</span>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* ── ASSESSMENT CTA ── */}
      <AssessmentWidget />

    </div>
  );
}
