export interface BigFiveScores {
  openness: number;
  conscientiousness: number;
  extraversion: number;
  agreeableness: number;
  neuroticism: number;
}

export function calculateMatchScore(
  candidate: BigFiveScores,
  job: BigFiveScores
): number {
  const weights = {
    openness: 0.2,
    conscientiousness: 0.25,
    extraversion: 0.2,
    agreeableness: 0.2,
    neuroticism: 0.15,
  };

  let score = 0;
  for (const [trait, weight] of Object.entries(weights)) {
    const key = trait as keyof BigFiveScores;
    const diff = Math.abs(candidate[key] - job[key]);
    const traitScore = Math.max(0, 100 - diff);
    score += traitScore * weight;
  }

  return Math.round(score);
}

export function deriveInsights(scores: BigFiveScores): {
  workStyle: string;
  strengths: string;
  idealEnvironment: string;
} {
  const { openness, conscientiousness, extraversion, agreeableness, neuroticism } = scores;

  let workStyle = "";
  if (extraversion > 60) workStyle = "Бүлгийн гишүүн, идэвхтэй харилцааны";
  else if (extraversion < 40) workStyle = "Бие даасан, гүнзгий бодох дуртай";
  else workStyle = "Уян хатан, нөхцөл байдлаас хамаарах";

  const strengthsList: string[] = [];
  if (openness > 60) strengthsList.push("Бүтээлч сэтгэлгээ, шинийг эрэлхийлэх");
  if (conscientiousness > 60) strengthsList.push("Зохион байгуулалт сайтай, найдвартай");
  if (agreeableness > 60) strengthsList.push("Хамтын ажиллагааны сайн, эелдэг");
  if (neuroticism < 40) strengthsList.push("Тогтвортой сэтгэл хөдлөл, дарамтанд тэвчээртэй");
  if (extraversion > 60) strengthsList.push("Харилцаа холбоо сайтай, манлайлах чадвар");

  const strengths = strengthsList.length > 0 ? strengthsList.join(", ") : "Тэнцвэртэй, олон талт";

  let idealEnvironment = "";
  if (conscientiousness > 60 && neuroticism < 50) {
    idealEnvironment = "Бүтэцтэй, тодорхой зорилготой ажлын орчин";
  } else if (openness > 60 && extraversion > 50) {
    idealEnvironment = "Бүтээлч, хамтын ажиллагаатай динамик орчин";
  } else if (agreeableness > 60) {
    idealEnvironment = "Хамтрал, дэмжлэг, харилцааны орчин";
  } else {
    idealEnvironment = "Уян хатан, өөрийн хурдаар ажиллах боломжтой орчин";
  }

  return { workStyle, strengths, idealEnvironment };
}

const MBTI_DESCRIPTIONS: Record<string, { mn: string; desc: string }> = {
  INTJ: { mn: "Стратегич",    desc: "Тусгаар бодолтой, стратегийн сэтгэлгээтэй, зорилгодоо тэмүүлдэг." },
  INTP: { mn: "Логикч",       desc: "Аналитик, онолд дуртай, шинэ санаа эрэлхийлдэг." },
  ENTJ: { mn: "Командлагч",   desc: "Шийдэмгий манлайлагч, зохион байгуулах чадвар сайтай." },
  ENTP: { mn: "Маргаанч",     desc: "Бүтээлч, уян хатан, шинэ сорилтонд дуртай." },
  INFJ: { mn: "Зөвлөгч",      desc: "Гүн ойлголттой, бусдад тусалж чиглүүлдэг." },
  INFP: { mn: "Зуучлагч",     desc: "Үнэт зүйлдэдээ тэмүүлдэг, нийгэмлэг сэтгэлтэй." },
  ENFJ: { mn: "Өгөөмөр",      desc: "Хүмүүст анхааралтай, нийгэмлэг манлайлагч." },
  ENFP: { mn: "Тэмцэгч",      desc: "Идэвхтэй, уран бүтээлч, хүмүүст нийгэмлэг." },
  ISTJ: { mn: "Инспектор",    desc: "Найдвартай, журамч, нарийвчилсан ажилтай." },
  ISTP: { mn: "Виртуоз",      desc: "Практик, асуудал шийдэхдээ шуурхай, бие даасан." },
  ESTJ: { mn: "Гүйцэтгэгч",  desc: "Зохион байгуулагч, дүрэм журмыг эрхэмлэдэг." },
  ESTP: { mn: "Бизнесмен",    desc: "Эрч хүчтэй, практик, хурдан шийдвэр гаргадаг." },
  ISFJ: { mn: "Хамгаалагч",   desc: "Тэвчээртэй, найрсаг, бусдад тусалдаг." },
  ISFP: { mn: "Адал явдалт",  desc: "Нээлттэй, утга учиртай байдалд амьдардаг." },
  ESFJ: { mn: "Консул",       desc: "Анхааралтай, хамтын ажиллагааг эрхэмлэдэг." },
  ESFP: { mn: "Уран бүтээлч", desc: "Хөгжилтэй, нийгэмлэг, амьдралд дуртай." },
};

export function deriveMBTI(scores: BigFiveScores): {
  type: string;
  nickname: string;
  description: string;
  dims: { label: string; left: string; right: string; leftPct: number }[];
} {
  const { openness, conscientiousness, extraversion, agreeableness, neuroticism } = scores;
  const emotionalStability = 100 - neuroticism;

  const E = extraversion;
  const N = openness;
  const F = agreeableness;
  const J = Math.round((conscientiousness * 0.6 + emotionalStability * 0.4));

  const type =
    (E >= 50 ? "E" : "I") +
    (N >= 50 ? "N" : "S") +
    (F >= 50 ? "F" : "T") +
    (J >= 50 ? "J" : "P");

  const info = MBTI_DESCRIPTIONS[type] ?? { mn: type, desc: "" };

  return {
    type,
    nickname: info.mn,
    description: info.desc,
    dims: [
      { label: "E / I", left: "Экстраверт", right: "Интроверт", leftPct: E },
      { label: "N / S", left: "Интуитив",   right: "Мэдрэмжит", leftPct: N },
      { label: "F / T", left: "Мэдрэмж",    right: "Логик",      leftPct: F },
      { label: "J / P", left: "Шийдэмгий",  right: "Уян хатан",  leftPct: J },
    ],
  };
}

export function deriveEQ(scores: BigFiveScores): {
  score: number; level: string; description: string;
  dims: { label: string; score: number; color: string }[];
} {
  const { openness, conscientiousness, extraversion, agreeableness, neuroticism } = scores;
  const stability   = 100 - neuroticism;
  const empathy     = agreeableness;
  const socialSkill = Math.round((extraversion * 0.6 + agreeableness * 0.4));
  const selfAware   = Math.round((openness * 0.5 + stability * 0.5));
  const motivation  = Math.round((conscientiousness * 0.5 + openness * 0.5));

  const score = Math.round(
    stability   * 0.25 +
    empathy     * 0.25 +
    socialSkill * 0.20 +
    selfAware   * 0.15 +
    motivation  * 0.15,
  );

  const level = score >= 75 ? "Өндөр" : score >= 50 ? "Дунд" : "Хөгжиж байгаа";
  const description =
    score >= 75 ? "Сэтгэл хөдлөлөө маш сайн удирдаж, бусдыг гүнзгий ойлгодог." :
    score >= 50 ? "Сэтгэл хөдлөлийн удирдлага хангалттай, цаашид хөгжих боломжтой." :
                  "Сэтгэл хөдлөлийн ухамсраа хөгжүүлэх их боломж байна.";

  return {
    score, level, description,
    dims: [
      { label: "Өөрийгөө мэдрэх",  score: selfAware,   color: "#4B7BF5" },
      { label: "Сэтгэл тогтвортой", score: stability,   color: "#059669" },
      { label: "Эмпати",            score: empathy,     color: "#EA580C" },
      { label: "Нийгэмшил",         score: socialSkill, color: "#0284C7" },
      { label: "Урам зориг",        score: motivation,  color: "#9333EA" },
    ],
  };
}

export function deriveAnalytical(scores: BigFiveScores): {
  score: number; level: string; description: string;
  dims: { label: string; score: number; color: string }[];
} {
  const { openness, conscientiousness, neuroticism } = scores;
  const stability  = 100 - neuroticism;
  const abstract   = openness;
  const systematic = conscientiousness;
  const focus      = Math.round((stability * 0.6 + conscientiousness * 0.4));
  const creativity = Math.round((openness * 0.7 + stability * 0.3));

  const score = Math.round(
    abstract   * 0.35 +
    systematic * 0.30 +
    focus      * 0.20 +
    creativity * 0.15,
  );

  const level = score >= 75 ? "Өндөр" : score >= 50 ? "Дунд" : "Хөгжиж байгаа";
  const description =
    score >= 75 ? "Аналитик сэтгэлгээ хүчтэй, нарийн асуудлыг системтэйгээр шийддэг." :
    score >= 50 ? "Аналитик чадвар хангалттай, цаашид хөгжүүлэх боломжтой." :
                  "Логик, аналитик сэтгэлгээгээ хөгжүүлэх их боломж байна.";

  return {
    score, level, description,
    dims: [
      { label: "Абстракт сэтгэлгээ", score: abstract,   color: "#4B7BF5" },
      { label: "Системт хандлага",   score: systematic,  color: "#059669" },
      { label: "Анхаарал",           score: focus,       color: "#EA580C" },
      { label: "Бүтээлч байдал",     score: creativity,  color: "#9333EA" },
    ],
  };
}

export const BIG_FIVE_QUESTIONS = [
  { id: 1,  trait: "extraversion",      text: "Та шинэ багт орвол эхний ээлжинд хүмүүсийг таних уу эсвэл ажлаа эхлүүлэх үү?",                    reverse: false },
  { id: 2,  trait: "conscientiousness", text: "Та шийдвэр гаргахдаа өгөгдөл, баримтад илүү найддаг уу?",                                           reverse: false },
  { id: 3,  trait: "openness",          text: "Та олон ажлыг зэрэг хийх дуртай юу эсвэл нэгийг дуусгаад дараагийнх руу шилжих үү?",                 reverse: false },
  { id: 4,  trait: "neuroticism",       text: "Төлөвлөгөө өөрчлөгдвөл та тайван байж чаддаг уу?",                                                   reverse: true  },
  { id: 5,  trait: "conscientiousness", text: "Та тодорхой зааварчилгааны оронд өөрөө бүтэц, дэг журам тогтоодог уу?",                              reverse: false },
  { id: 6,  trait: "agreeableness",     text: "Та багийн шийдвэртэй санал нийлэхгүй байсан ч дагаж чаддаг уу?",                                     reverse: false },
  { id: 7,  trait: "extraversion",      text: "Та ажлын байранд нээлттэй харилцааг үр дүнгээс илүү чухалчилдаг уу?",                                reverse: false },
  { id: 8,  trait: "openness",          text: "Та шинэ санаа гаргахдаа чөлөөтэй, хязгааргүй сэтгэдэг үү?",                                         reverse: false },
  { id: 9,  trait: "openness",          text: "Та эрсдэлтэй шийдвэр гаргахаас зайлсхийдэг үү?",                                                    reverse: true  },
  { id: 10, trait: "openness",          text: "Та аливааг нарийвчлахаас илүү ерөнхий дүр зургаар нь харж ойлгодог уу?",                             reverse: false },
  { id: 11, trait: "conscientiousness", text: "Та эцсийн хугацаа ойртоход илүү бүтээмжтэй, идэвхтэй болдог уу?",                                   reverse: false },
  { id: 12, trait: "conscientiousness", text: "Та ажлын орчинд дүрэм журмыг чанд мөрдөх нь чухал гэж үздэг үү?",                                   reverse: false },
  { id: 13, trait: "neuroticism",       text: "Та шүүмжлэл хүлээн авахад сэтгэл хөдлөлгүйгээр тайван хандаж чаддаг уу?",                           reverse: true  },
  { id: 14, trait: "extraversion",      text: "Та ганцаараа биш багтайгаа ажиллахад илүү үр бүтээлтэй байдаг уу?",                                  reverse: false },
  { id: 15, trait: "conscientiousness", text: "Та шийдвэр гаргахдаа хурдан биш, нягт нямбай байхыг илүүд үздэг үү?",                                reverse: false },
  { id: 16, trait: "conscientiousness", text: "Богино хугацаанд их ажил ирэхэд та тэргүүлэх чиглэлийг тогтоож зохицуулж чаддаг уу?",               reverse: false },
  { id: 17, trait: "neuroticism",       text: "Та алдаа гаргасны дараа хурдан сэргэж ажилдаа буцаж чаддаг уу?",                                     reverse: true  },
  { id: 18, trait: "neuroticism",       text: "Та тодорхой бус, тодорхойгүй нөхцөлд ажиллахад тухтай байдаг уу?",                                   reverse: true  },
  { id: 19, trait: "agreeableness",     text: "Та шүүмжлэлд өртөх үед хамгаалахаас илүү суралцах талаас нь хардаг уу?",                             reverse: false },
  { id: 20, trait: "neuroticism",       text: "Төсөл бүтэлгүйтвэл та урам хугарахгүйгээр дахин шинэ аргаар оролдож чаддаг уу?",                    reverse: true  },
  { id: 21, trait: "conscientiousness", text: "Та олон удаа татгалзсан хариу авсан ч зорилгоо орхидоггүй юу?",                                      reverse: false },
  { id: 22, trait: "neuroticism",       text: "Та дарамттай нөхцөлд ч гэсэн тайван, оновчтой шийдвэр гаргаж чаддаг уу?",                            reverse: true  },
  { id: 23, trait: "openness",          text: "Та шинэ орчин, дэг журамд хурдан дасан зохицдог уу?",                                                reverse: false },
  { id: 24, trait: "agreeableness",     text: "Та хэцүү хамтрагчтай ажиллахдаа зөрчилгүйгээр зохицож чаддаг уу?",                                  reverse: false },
  { id: 25, trait: "conscientiousness", text: "Та зорилгодоо хүрэхийн тулд саад бэрхшээл гарсан ч тууштай байдаг уу?",                             reverse: false },
  { id: 26, trait: "openness",          text: "Та өөрчлөлтийг эрсдэл биш боломж гэж хардаг уу?",                                                    reverse: false },
  { id: 27, trait: "conscientiousness", text: "Та ажлын алдаа гарсан үед хариуцлагыг өөртөө хүлээдэг үү?",                                         reverse: false },
  { id: 28, trait: "agreeableness",     text: "Та бусдын санаа бодлыг сонсож, өөрийнхөө үзлийг уян хатнаар тохируулж чаддаг уу?",                  reverse: false },
  { id: 29, trait: "neuroticism",       text: "Та стрессийг үр дүнтэй аргаар бууруулж, тэнцвэртэй байдлаа хадгалдаг уу?",                           reverse: true  },
  { id: 30, trait: "neuroticism",       text: "Та урт хугацааны дарамт, дасгал шаарддаг ажилд тэвчээртэй байж чаддаг уу?",                           reverse: true  },
];
