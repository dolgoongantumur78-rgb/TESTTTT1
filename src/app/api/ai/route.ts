import { NextRequest, NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { deriveInsights, deriveMBTI, deriveEQ, deriveAnalytical, calculateMatchScore, BigFiveScores } from "@/lib/psychology";
import Groq from "groq-sdk";

const groq = new Groq({ apiKey: process.env.GROQ_API_KEY });

async function buildDbContext(userId: string): Promise<string> {
  const [user, jobs] = await Promise.all([
    prisma.user.findUnique({
      where: { id: userId },
      include: {
        profile: true,
        assessment: true,
        applications: {
          include: { job: { select: { title: true, category: true, location: true } } },
          orderBy: { createdAt: "desc" },
          take: 10,
        },
      },
    }),
    prisma.job.findMany({
      where: { isActive: true },
      select: {
        id: true, title: true, category: true, location: true, jobType: true, salary: true,
        openness: true, conscientiousness: true, extraversion: true, agreeableness: true, neuroticism: true,
      },
      take: 100,
    }),
  ]);

  if (!user) return "";

  const lines: string[] = [];

  // --- User identity ---
  lines.push("=== ХЭРЭГЛЭГЧИЙН БҮРЭН ПРОФАЙЛ ===");
  lines.push(`Нэр: ${user.name ?? "Тодорхойгүй"}`);
  lines.push(`Имэйл: ${user.email}`);
  lines.push(`Үүрэг: ${user.role === "JOBSEEKER" ? "Ажил хайгч" : "Ажил олгогч"}`);

  // --- Profile ---
  const p = user.profile;
  if (p) {
    if (p.location)   lines.push(`Байршил: ${p.location}`);
    if (p.phone)      lines.push(`Утас: ${p.phone}`);
    if (p.bio)        lines.push(`Товч танилцуулга: ${p.bio}`);
    if (p.skills)     lines.push(`Ур чадварууд: ${p.skills}`);
    if (p.experience) lines.push(`Туршлага: ${p.experience}`);
  }

  // --- Assessment / OCEAN ---
  const a = user.assessment;
  if (a) {
    const scores: BigFiveScores = {
      openness: a.openness,
      conscientiousness: a.conscientiousness,
      extraversion: a.extraversion,
      agreeableness: a.agreeableness,
      neuroticism: a.neuroticism,
    };
    const level = (s: number) => s >= 70 ? "Өндөр" : s >= 40 ? "Дунд" : "Бага";
    const ins  = deriveInsights(scores);
    const mbti = deriveMBTI(scores);
    const eq   = deriveEQ(scores);
    const iq   = deriveAnalytical(scores);

    lines.push("\n=== OCEAN ЗАН ЧАНАРЫН ДҮГНЭЛТ ===");
    lines.push(`Нээлттэй байдал (Openness):          ${a.openness}% — ${level(a.openness)}`);
    lines.push(`Хариуцлагатай байдал (Conscient.):   ${a.conscientiousness}% — ${level(a.conscientiousness)}`);
    lines.push(`Нийгэмшил (Extraversion):            ${a.extraversion}% — ${level(a.extraversion)}`);
    lines.push(`Нийцтэй байдал (Agreeableness):      ${a.agreeableness}% — ${level(a.agreeableness)}`);
    lines.push(`Сэтгэл хөдлөл (Neuroticism):         ${a.neuroticism}% — ${level(a.neuroticism)}`);
    lines.push(`Ажлын хэв маяг: ${ins.workStyle}`);
    lines.push(`Давуу талууд: ${ins.strengths}`);
    lines.push(`Тохирох орчин: ${ins.idealEnvironment}`);

    lines.push("\n=== MBTI / EQ / IQ ===");
    lines.push(`MBTI төрөл: ${mbti.type} — ${mbti.nickname}`);
    lines.push(`MBTI тайлбар: ${mbti.description}`);
    lines.push(`EQ (сэтгэл хөдлөлийн оюун): ${eq.score}/100 — ${eq.level} — ${eq.description}`);
    lines.push(`IQ/Аналитик: ${iq.score}/100 — ${iq.level} — ${iq.description}`);

    // Top job matches from DB
    if (jobs.length > 0) {
      const scored = jobs
        .map((j) => ({
          title: j.title,
          category: j.category,
          location: j.location,
          jobType: j.jobType,
          salary: j.salary,
          match: calculateMatchScore(scores, {
            openness: j.openness,
            conscientiousness: j.conscientiousness,
            extraversion: j.extraversion,
            agreeableness: j.agreeableness,
            neuroticism: j.neuroticism,
          }),
        }))
        .sort((a, b) => b.match - a.match)
        .slice(0, 8);

      lines.push("\n=== ТОХИРОХ АЖЛЫН БАЙРУУД (автомат тооцоолол) ===");
      scored.forEach((j, i) => {
        lines.push(`${i + 1}. ${j.title} — ${j.match}% тохирол | ${j.category} | ${j.location} | ${j.jobType}${j.salary ? ` | ${j.salary}` : ""}`);
      });
    }
  } else {
    lines.push("\n(Хэрэглэгч одоогоор OCEAN тест өгөөгүй байна)");
  }

  // --- Application history ---
  if (user.applications.length > 0) {
    lines.push("\n=== ӨРГӨДЛИЙН ТҮҮХ ===");
    user.applications.forEach((app) => {
      const statusMap: Record<string, string> = {
        PENDING: "Хүлээгдэж байна",
        REVIEWED: "Шалгагдаж байна",
        ACCEPTED: "Хүлээн авсан",
        REJECTED: "Татгалзсан",
      };
      lines.push(
        `• ${app.job.title} (${app.job.category}, ${app.job.location}) — ${statusMap[app.status] ?? app.status}` +
        (app.matchScore != null ? ` | тохирол: ${app.matchScore}%` : "")
      );
    });
  }

  return lines.join("\n");
}

export async function POST(req: NextRequest) {
  const session = await getServerSession(authOptions);

  let messages: unknown[];
  let clientContext = "";
  try {
    const body = await req.json();
    messages = body.messages ?? [];
    clientContext = typeof body.context === "string" ? body.context : "";
  } catch {
    return NextResponse.json({ error: "Буруу хүсэлтийн формат" }, { status: 400 });
  }

  // Build rich context: prefer DB data for logged-in users, fall back to client context for guests
  let context = clientContext;
  if (session?.user?.id) {
    try {
      const dbCtx = await buildDbContext(session.user.id);
      if (dbCtx) context = dbCtx;
    } catch {
      // keep clientContext if DB fails
    }
  }

  const systemContent =
    "Чи MindMatch AI — Монгол хэл дээр ажилладаг мэргэжлийн карьерийн зөвлөх. " +
    "MindMatch платформ нь Big Five (OCEAN) сэтгэл зүйн загварыг ашиглан ажил хайгчийг тохирох ажлын байртай холбодог.\n\n" +
    "Дараах чиглэлүүдээр нарийвчилсан, практик зөвлөгөө өг:\n" +
    "• Карьерийн чиглэл — зан чанарт тохирох мэргэжил, салбарууд, алхам алхамаар төлөвлөгөө\n" +
    "• Ярилцлагын бэлтгэл — тодорхой асуулт-хариултын жишээ, биеэ авч явах арга\n" +
    "• CV болон өргөдлийн бичиг — онцолж бичих зүйлс, бүтэц, хэл найруулга\n" +
    "• OCEAN / MBTI / EQ / IQ тайлбар — давуу тал, сул тал, хэрхэн хөгжүүлэх\n" +
    "• Мэргэжлийн өсөлт — ур чадвар, сэтгэлгээ, харилцааны хөгжил\n" +
    "• Өргөдлийн статус — хэрэглэгчийн илгээсэн өргөдлүүдийн байдлыг тайлбарлах\n" +
    (context
      ? `\nХЭРЭГЛЭГЧИЙН ХУВИЙН МЭДЭЭЛЭЛ (энэ мэдээллийг заавал үндэслэн хувийн зөвлөмж өг, ерөнхий хариу өгөхгүй):\n${context}\n`
      : "\n(Хэрэглэгч нэвтрээгүй — ерөнхий зөвлөгөө өг)\n") +
    "\nЗААВАЛ МОНГОЛ ХЭЛЭЭР хариулна. Хариулт дэлгэрэнгүй, тодорхой, практик байх ёстой. " +
    "Тоочсон жагсаалт, алхам алхамаар зааварчилгааг ашиглах нь дээр. " +
    "Хэрэглэгчийн зан чанар, туршлага, ур чадвар, өргөдлийн түүхэд тулгуурлан хувийн зөвлөмж өг.";

  try {
    const stream = await groq.chat.completions.create({
      model: "llama-3.3-70b-versatile",
      messages: [
        { role: "system", content: systemContent },
        ...(messages as Parameters<typeof groq.chat.completions.create>[0]["messages"]),
      ],
      stream: true,
      max_tokens: 2048,
    });

    const encoder = new TextEncoder();
    const readable = new ReadableStream({
      async start(controller) {
        try {
          for await (const chunk of stream) {
            const text = chunk.choices[0]?.delta?.content ?? "";
            if (text) controller.enqueue(encoder.encode(text));
          }
        } finally {
          controller.close();
        }
      },
    });

    return new Response(readable, {
      headers: { "Content-Type": "text/plain; charset=utf-8" },
    });
  } catch {
    return NextResponse.json({ error: "AI серверт холбогдоход алдаа гарлаа" }, { status: 500 });
  }
}
