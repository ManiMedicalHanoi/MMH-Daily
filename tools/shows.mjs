// MMH Daily — các chương trình podcast (đổi theo ngày, không ngày nào giống ngày nào) + giọng đọc + bảng thuật ngữ.
// Giọng: Microsoft Edge neural (edge-tts, miễn phí). Mỗi chương trình có người dẫn riêng ⇒ nghe là nhận ra.

export const SHOWS = {
  /* ── 5 SERIES CỐ ĐỊNH (23/11/2026, người dùng duyệt) — nhân vật, tính cách, giọng không đổi giữa các số; xem PODCAST.md ▸ 7 ── */
  talk: {
    name: 'MMH Talk', vi: 'Trò chuyện MMH', style: 'duo', mode: 'duo', rate: '-4%', series: true,
    desc: 'Emma and Daniel talk through the stories that matter most for MMH this week.',
    hosts: [
      { id: 'A', name: 'Emma', voice: 'en-US-EmmaMultilingualNeural', el: 'hpp4J3VqNfWAUOO0d1Us', role: 'Host',
        bio: 'Emma, the main host. Curious, warm, asks the questions a busy sales person would ask; likes concrete examples; laughs easily but never at bad news.' },
      { id: 'B', name: 'Daniel', voice: 'en-US-BrianMultilingualNeural', el: 'iP95p4xoKVk53GoZ742B', role: 'Co-host',
        bio: 'Daniel, co-host. Used to work in hospital procurement before joining the industry side; calm, a little sceptical, explains how tenders and hospital budgets really work; pushes back politely, then finds common ground.' }],
    color: '#1F5E8C',
  },
  clinicroom: {
    name: 'The Clinic Room', vi: 'Phòng khám · Nhãn khoa', style: 'duo', mode: 'duo', rate: '-6%', series: true, kind: 'know', track: 'nhan',
    desc: 'Eye care, one topic at a time: Dr. Sarah teaches anatomy, disease and surgery step by step, and Minh asks what everyone is wondering.',
    hosts: [
      { id: 'A', name: 'Sarah', voice: 'en-GB-SoniaNeural', el: 'Xb7hH8MSUJpSbSDYk0k2', role: 'Clinical educator',
        bio: 'Dr. Sarah, a British eye surgeon who teaches workshops. Clear, patient, uses simple images ("think of the cornea as a window"); explains WHY before HOW; says which step of the operation each instrument is for; admits uncertainty plainly.' },
      { id: 'B', name: 'Minh', voice: 'en-US-AndrewMultilingualNeural', el: 'bIHbv24MWmeRgasZH58o', role: 'Sales rep, learning',
        bio: 'Minh, a young MMH sales rep who visits eye hospitals. Friendly, honest about what he does not know, sometimes sums up slightly wrong so Sarah can correct him, tells what surgeons said to him on visits only in general terms.' }],
    color: '#2E7D8C',
  },
  /* ── 06/12/2026 (người dùng: "1 ngày 1 bài 7–8 phút, nhiều định dạng — tin · kiến thức · self-help, tiếng Anh hết") — Giảng đường chuyển sang tiếng Anh ── */
  dentalroom: {
    name: 'The Dental Chair', vi: 'Ghế nha · Nha khoa', style: 'duo', mode: 'duo', rate: '-6%', series: true, kind: 'know', track: 'nha',
    desc: 'Dentistry, one topic at a time: Dr. James explains teeth, disease and treatment step by step, and Linh asks the questions.',
    hosts: [
      { id: 'A', name: 'James', voice: 'en-GB-RyanNeural', el: 'CwhRBWXzGAHq8TQ4Fs17', role: 'Dental educator',
        bio: 'Dr. James, a calm, experienced dentist and lecturer. Numbers his points ("first… second…"), gives the correct clinical name first and then the everyday name, likes small hands-on images ("a root canal is a tunnel, not a pipe"), dry humour.' },
      { id: 'B', name: 'Linh', voice: 'en-US-AriaNeural', el: 'FGY2WhTYpPnrIDTdsKH5', role: 'Dental marketing, learning',
        bio: 'Linh, MMH\'s dental marketing executive. Quick, curious, asks "why" a lot, repeats ideas in her own words to check, links answers to what she hears at dental workshops.' }],
    color: '#8C5A1F',
  },
  productlab: {
    name: 'MANI Product Lab', vi: 'Phòng thí nghiệm sản phẩm MANI', style: 'duo', mode: 'duo', rate: '-6%', series: true, kind: 'know', track: 'mani',
    desc: 'One MANI product line per episode: what it is, the technology inside, which step of the procedure it is used in, and how to explain it to a doctor.',
    hosts: [
      { id: 'A', name: 'Hannah', voice: 'en-GB-LibbyNeural', el: 'pFZP5JQG7iQjIQuC4Bku', role: 'Product specialist',
        bio: 'Hannah, MMH\'s product specialist. Knows the catalogue by heart but always starts from what the doctor needs; precise with specifications, never says more than the documents say.' },
      { id: 'B', name: 'Duc', voice: 'en-US-ChristopherNeural', el: 'cjVigY5qzO86Huf0OWal', role: 'Sales rep',
        bio: 'Duc, a sales rep who visits hospitals and clinics every day; asks the questions customers ask him, tries out his own one-line pitch and lets Hannah sharpen it.' }],
    color: '#A33A2F',
  },
  discipline: {
    name: 'Iron Discipline', vi: 'Kỷ luật thép', style: 'solo', mode: 'm', rate: '-4%', series: true, kind: 'story',
    desc: 'One true story of iron discipline, told from start to finish — what the person did every day, what it cost, what it built, and one move you can make today.',
    hosts: [{ id: 'A', name: 'Adam', voice: 'en-US-GuyNeural', el: 'pNInz6obpgDQGcFmaJgB', role: 'Storyteller',
      bio: 'Adam, a firm, warm storyteller. Builds scenes with concrete details, lets silence work, short lines at the key moments, speaks straight to the listener ("you"), no hype words.' }],
    color: '#8A2B12',
  },
  lawdesk: {
    name: 'Law & Tender Desk', vi: 'Bàn luật & thầu', style: 'solo', mode: 'm', rate: '-7%', series: true,
    desc: 'Thomas walks through new laws, decrees and tender rules — what changed, who is affected, from when, what MMH should do.',
    hosts: [
      { id: 'A', name: 'Thomas', voice: 'en-GB-ThomasNeural', el: 'JBFqnCBsd6RMkjVDRZzb', role: 'Legal explainer',
        bio: 'Thomas, a calm British legal explainer. Speaks slowly and precisely, numbers his points ("First… Second…"), translates legal language into plain English, ends each item with what to watch next.' }],
    color: '#5B3F8C',
  },
  headlines: {
    name: 'Morning Headlines', vi: 'Thời sự buổi sáng', style: 'solo', mode: 'm', rate: '-5%', series: true,
    desc: 'Andrew, news anchor: the hottest economy, politics, society and health headlines — and what each means for MMH.',
    hosts: [
      { id: 'A', name: 'Andrew', voice: 'en-GB-RyanNeural', el: 'onwK4e9ZLuTAKqWW03F9', role: 'News anchor',
        bio: 'Andrew, a steady broadcast anchor. Crisp, confident, slightly faster pace; short punchy sentences; ' }],
    color: '#A23B3B',
  },
  english: {
    name: 'English at Work', vi: 'Tiếng Anh công sở', style: 'duo', mode: 'duo', rate: '-7%', series: true,
    desc: 'Saturday class: Ms. Olivia and Minh review the week\'s words and phrases and role-play real MMH situations.',
    hosts: [
      { id: 'A', name: 'Olivia', voice: 'en-US-AvaMultilingualNeural', el: 'XrExE9yKIg1WjnnlVkGX', role: 'English teacher',
        bio: 'Ms. Olivia, an English teacher for business people. Encouraging, structured, corrects gently ("Nice try — we usually say…"), gives the learner time to answer.' },
      { id: 'B', name: 'Minh', voice: 'en-US-AndrewMultilingualNeural', el: 'bIHbv24MWmeRgasZH58o', role: 'Learner (MMH sales rep)',
        bio: 'Minh, the same young MMH sales rep from The Clinic Room, now as the student; makes the typical small mistakes of a Vietnamese B1 speaker and improves during the lesson.' }],
    color: '#8A5A00',
  },
  /* ── 24/11/2026 (người dùng yêu cầu): series AI — phong cách YouTuber review công nghệ, tin AI quốc tế, góc ứng dụng cho MMH chỉ khi thực tế ── */
  aipulse: {
    name: 'AI Pulse', vi: 'Nhịp AI', style: 'solo', mode: 'm', rate: '-3%', series: true, ai: true,
    desc: 'Liam, tech creator: what the people building AI are saying, the newest models and tools explained, and how sales & marketing teams use them.',
    hosts: [
      { id: 'A', name: 'Liam', voice: 'en-US-RogerNeural', el: 'TX3LPaxmHKxFdv7VOQHJ', role: 'Tech creator',
        bio: 'Liam, a popular tech YouTuber who reviews AI every week. Energetic, quick, genuinely excited by good engineering but allergic to hype; always separates "announced" from "you can use it today" and "rumour" from "confirmed"; explains how things work with everyday images ("a context window is the model\'s desk — how many pages it can keep open at once"); credits who said or showed what; ends segments with a punchy one-line takeaway.' }],
    color: '#3949AB',
  },
  /* ── các chương trình cũ: giữ để mở lại số cũ (không còn trong lịch) ── */
  briefing: {
    mode: 'm', rate: '-6%',
    name: 'The Morning Briefing', vi: 'Bản tin sáng', style: 'solo',
    desc: 'One anchor, the day’s essential stories in about four minutes.',
    hosts: [{ id: 'A', name: 'Andrew', voice: 'en-US-AndrewMultilingualNeural', role: 'Anchor' }],
    color: '#1F4E79',
  },
  twotakes: {
    mode: 'duo', rate: '-4%',
    name: 'Two Takes', vi: 'Hai góc nhìn', style: 'duo',
    desc: 'Two hosts trade views on the stories everyone will talk about today.',
    hosts: [{ id: 'A', name: 'Emma', voice: 'en-US-EmmaMultilingualNeural', role: 'Host' }, { id: 'B', name: 'Brian', voice: 'en-US-BrianMultilingualNeural', role: 'Co-host' }],
    color: '#7A3E9D',
  },
  healthdesk: {
    mode: 'duo', rate: '-5%',
    name: 'Health Desk', vi: 'Bàn tin Y tế', style: 'desk',
    desc: 'Tenders, policy, public investment and the big hospitals — the health sector in depth.',
    hosts: [{ id: 'A', name: 'Ava', voice: 'en-US-AvaMultilingualNeural', role: 'Host' }, { id: 'B', name: 'Ryan', voice: 'en-GB-RyanNeural', role: 'Health correspondent' }],
    color: '#0E7C6B',
  },
  markets: {
    mode: 'duo', rate: '-5%',
    name: 'Market Watch', vi: 'Nhịp kinh tế', style: 'duo',
    desc: 'Growth, trade, investment and the money stories behind the headlines.',
    hosts: [{ id: 'A', name: 'Christopher', voice: 'en-US-ChristopherNeural', role: 'Host' }, { id: 'B', name: 'Libby', voice: 'en-GB-LibbyNeural', role: 'Economics analyst' }],
    color: '#B8641B',
  },
  editor: {
    mode: 'duo', rate: '-5%',
    name: 'Ask the Editor', vi: 'Hỏi biên tập viên', style: 'qa',
    desc: 'A host puts the listener’s questions to the editor: what happened, why it matters, what next.',
    hosts: [{ id: 'A', name: 'Jenny', voice: 'en-US-JennyNeural', role: 'Host' }, { id: 'B', name: 'Thomas', voice: 'en-GB-ThomasNeural', role: 'Editor' }],
    color: '#2F6F9F',
  },
  explainer: {
    mode: 'duo', rate: '-6%',
    name: 'The Explainer', vi: 'Giải thích', style: 'deep',
    desc: 'One big story, unpacked step by step — then the rest of the news in brief.',
    hosts: [{ id: 'A', name: 'Michelle', voice: 'en-US-MichelleNeural', role: 'Host' }, { id: 'B', name: 'Guy', voice: 'en-US-GuyNeural', role: 'Reporter' }],
    color: '#A23B3B',
  },
  // ── thêm 23/11/2026: đa dạng kiểu trình bày + giọng (xem PODCAST.md) ──
  notes: {
    name: 'Morning Notes', vi: 'Ghi chú buổi sáng', style: 'solo', mode: 'f', rate: '-7%',
    desc: 'One calm voice walks you through what matters this morning, story by story.',
    hosts: [{ id: 'A', name: 'Ava', voice: 'en-US-AvaMultilingualNeural', role: 'Host' }],
    color: '#6B4E9B',
  },
  clinic: {
    name: 'Clinic Notes', vi: 'Góc lâm sàng', style: 'duo', mode: 'duo', rate: '-5%',
    desc: 'Eye care and dentistry: what is changing in the clinic, and what it means for the products we sell.',
    hosts: [{ id: 'A', name: 'Sonia', voice: 'en-GB-SoniaNeural', role: 'Host' }, { id: 'B', name: 'Andrew', voice: 'en-US-AndrewMultilingualNeural', role: 'Clinical reporter' }],
    color: '#2E7D8C',
  },
  story: {
    name: 'One Story', vi: 'Một câu chuyện', style: 'deep', mode: 'm', rate: '-7%',
    desc: 'One storyteller takes the biggest story of the day and tells it from start to finish.',
    hosts: [{ id: 'A', name: 'Ryan', voice: 'en-GB-RyanNeural', role: 'Storyteller' }],
    color: '#5A4632',
  },
  quickfive: {
    name: 'Quick Five', vi: 'Năm tin nhanh', style: 'duo', mode: 'duo', rate: '-5%',
    desc: 'Five short stories, each with a quick question for you — fast, light, easy to follow.',
    hosts: [{ id: 'A', name: 'Libby', voice: 'en-GB-LibbyNeural', role: 'Host' }, { id: 'B', name: 'Christopher', voice: 'en-US-ChristopherNeural', role: 'Co-host' }],
    color: '#C0582B',
  },
  weekly: {
    mode: 'duo', rate: '-5%', series: true,
    name: 'Week in Review', vi: 'Nhìn lại tuần', style: 'duo',
    desc: 'Sunday: Emma and Daniel (MMH Talk) connect the week\'s stories and say what to watch next week.',
    hosts: [
      { id: 'A', name: 'Emma', voice: 'en-US-EmmaMultilingualNeural', el: 'hpp4J3VqNfWAUOO0d1Us', role: 'Host', bio: 'Emma from MMH Talk (same personality).' },
      { id: 'B', name: 'Daniel', voice: 'en-US-BrianMultilingualNeural', el: 'iP95p4xoKVk53GoZ742B', role: 'Co-host', bio: 'Daniel from MMH Talk (same personality).' }],
    color: '#3D5A3D',
  },
};

// MMH REPORT — bản tin nội bộ sáng thứ Hai (24/11/2026, người dùng yêu cầu): 1 người dẫn kiểu MC thời sự, giàu năng lượng; MỖI TẬP MỘT NGƯỜI DẪN KHÁC (xoay vòng theo số tập).
// el = giọng ElevenLabs riêng (không trùng giọng các series hằng ngày), voice = giọng miễn phí dự phòng.
export const REPORT = {
  id: 'report', name: 'MMH Report', vi: 'MMH Report', style: 'solo', color: '#9B2C2C',
  desc: 'Monday morning news bulletin about MMH itself: what every Vietnam team did last week, how last week\'s plans turned out, and what is coming this week.',
  anchors: [
    { id: 'A', key: 'brian', name: 'Brian', voice: 'en-US-ChristopherNeural', el: 'nPczCjzI2devNBz1zQrb', role: 'Anchor', bio: 'Deep, confident US news-anchor voice; crisp headlines, big energy on wins.' },
    { id: 'A', key: 'laura', name: 'Laura', voice: 'en-US-AriaNeural', el: 'FGY2WhTYpPnrIDTdsKH5', role: 'Anchor', bio: 'Bright, upbeat US anchor; quick pace, loves a good number.' },
    { id: 'A', key: 'lily', name: 'Lily', voice: 'en-GB-LibbyNeural', el: 'pFZP5JQG7iQjIQuC4Bku', role: 'Anchor', bio: 'British newsreader; polished, warm, a touch of dry humour.' },
    { id: 'A', key: 'charlie', name: 'Charlie', voice: 'en-AU-WilliamNeural', el: 'IKne3meq5aSn9XLyUdCD', role: 'Anchor', bio: 'Australian, energetic morning-show style; friendly shout-outs.' },
    { id: 'A', key: 'jessica', name: 'Jessica', voice: 'en-US-JennyNeural', el: 'cgSgspJ2msm6clMCkdW9', role: 'Anchor', bio: 'Young, lively US anchor; conversational, fast transitions.' },
    { id: 'A', key: 'roger', name: 'Roger', voice: 'en-US-GuyNeural', el: 'CwhRBWXzGAHq8TQ4Fs17', role: 'Anchor', bio: 'Seasoned US anchor; authoritative, measured, strong sign-off.' },
  ],
};
/** Tập n ⇒ người dẫn (xoay vòng, tập 1 = Brian). */
export function reportShow(ep) {
  const a = REPORT.anchors[((Math.max(1, ep) - 1) % REPORT.anchors.length)];
  return { id: REPORT.id, name: REPORT.name, anchor: a.key, color: REPORT.color, style: REPORT.style, desc: REPORT.desc, hosts: [a] };
}
export const SHOWS_INTERNAL = { report: REPORT };

/* Lịch tuần (06/12/2026, người dùng: "mỗi ngày MỘT bài 7–8 phút, tiếng Anh, nhiều định dạng — giảm tin, tăng kiến thức, self-help thỉnh thoảng"):
   CN MANI Product Lab · T2 MMH Talk · T3 The Clinic Room (nhãn khoa) · T4 Law & Tender Desk · T5 The Dental Chair (nha khoa) · T6 AI Pulse ·
   T7 Iron Discipline (tuần lẻ) / English at Work (tuần chẵn). Tin: 3 ngày, kiến thức: 3 ngày, self-help / lớp tiếng Anh: xen kẽ T7. */
export const SCHEDULE = ['productlab', 'talk', 'clinicroom', 'lawdesk', 'dentalroom', 'aipulse', 'sat'];
export const kindOf = id => SHOWS[id]?.kind || (id === 'english' ? 'class' : 'news');
const isoWeek = ds => { const d = new Date(ds + 'T00:00:00Z'); d.setUTCDate(d.getUTCDate() + 4 - (d.getUTCDay() || 7)); return Math.ceil(((d - Date.UTC(d.getUTCFullYear(), 0, 1)) / 864e5 + 1) / 7); };
/* Cách trình bày từng chương trình (đưa vào lời dặn AI). */
export const HOW = {
  talk: 'MMH Talk: Emma and Daniel in a real conversation about the ONE or TWO stories that matter most for MMH, told properly (what happened, why, who wins and loses, what to watch), then at most two one-sentence quick items. Emma asks, Daniel brings the hospital-procurement view; they may disagree a little. Mention MMH only where a story touches its products, customers or tenders directly — never as a ritual line after every story.',
  clinicroom_old: 'The Clinic Room: a teaching episode on eye care or dentistry built on today\'s clinical / hospital stories (or, if few, one condition or procedure linked to the news). Dr. Sarah explains the condition, the procedure step by step and where instruments are used (ophthalmic knives, sutures, micro forceps, trabeculotomy hook, endo files, diamond burs, composites); Minh asks plain questions and says what he hears from doctors. Other news: at most two sentences at the end.',
  lawdesk: 'Law & Tender Desk: Thomas alone. For each legal item (law, decree, circular, tender rule, insurance price list): 1) what changed, 2) who is affected, 3) from when, 4) what a company that sells medical devices to hospitals would check (only when it really applies). Explain every legal term in plain English. If there are few legal items, explain one in depth and add the most relevant tender / hospital-procurement news.',
  headlines: 'Morning Headlines: Andrew alone, broadcast style. 3–4 headlines across health, economy, policy and society — only those with a link to MMH — each 2–3 sentences. Lead with the most important one.',
  clinicroom: 'The Clinic Room (eye care): a teaching episode on ONE topic from the learning path. Dr. Sarah teaches, Minh asks. Go from structure to function to what goes wrong to how doctors find it and treat it, as far as today\'s topic needs. Each hard idea: one-sentence definition, one everyday image, why it matters in the clinic or operating room.',
  dentalroom: 'The Dental Chair (dentistry): a teaching episode on ONE topic from the learning path. Dr. James teaches, Linh asks. Same method as a good lecture: structure, then what goes wrong, then diagnosis and treatment, as far as today\'s topic needs. Correct clinical names first, everyday names second.',
  productlab: 'MANI Product Lab: ONE product line from the learning path. Hannah explains what it is, the technology in plain words, the specifications that matter, which step of which procedure it is used in, and how a rep can explain it to a doctor without overclaiming. Duc asks customer questions and tries his own pitch.',
  discipline: 'Iron Discipline: Adam tells ONE true story from beginning to end like a short documentary: an opening scene, who the person was before, the hard moment, the daily discipline in concrete detail (times, habits, numbers that are in the material), the cost, the turning point, what it built, then the lesson and one small move the listener can make today.',
  english: 'English at Work (Saturday class): NOT a news show. Ms. Olivia teaches Minh using words, phrases and grammar from THIS WEEK\'s episodes (list given) plus one or two of this week\'s MMH stories as context: one-line warm-up, 2 phrase drills, one short role-play of a real MMH situation (calling a hospital, a distributor meeting, a tender email), quick quiz. Minh makes typical B1 mistakes; Olivia corrects gently. Mark 3–5 drill sentences for the listener with rep=true.',
  briefing: 'One male anchor. Clear, warm, steady. Lead story in depth, then 3–4 shorter stories with smooth links.',
  notes: 'One female host, calm and friendly, like a colleague summarising the morning for you. Short sections, each ends with one plain-English takeaway.',
  twotakes: 'Two hosts with two angles on the hottest, most-read stories: one optimistic, one sceptical. Gentle disagreement, then common ground.',
  healthdesk: 'Host + health correspondent. The correspondent carries tenders, hospitals and policy in depth with concrete numbers; the host asks what it means for distributors like MMH.',
  markets: 'Host + economics analyst. Numbers first, then why they matter for imported Japanese medical products (yen, import costs, hospital budgets).',
  editor: 'Host asks the questions a listener would ask (What changed? Who is affected? From when? What should we do?); the editor answers simply, step by step.',
  explainer: 'Host + reporter. Spend half the show explaining the lead story step by step (background, what changed, who is affected, what to watch), then a quick round-up.',
  clinic: 'Two people who know the clinic: eye care and dentistry stories — the condition, the technique, the trend among doctors, and the link to MMH products (ophthalmic knives and sutures, micro forceps, endo files, diamond burs, composites).',
  story: 'One storyteller, narrative style: set the scene, what happened, why it matters, what to watch. The other stories only get one or two sentences at the end.',
  quickfive: 'Exactly three short stories. Each: 2–3 sentences, then a quick question to the listener ("Quick question: …?"), a short pause line, and the answer. Light and fast-paced in structure, but simple language.',
  weekly: 'Sunday: Emma and Daniel look back on the week — the two stories that mattered most for MMH, then what to watch next week.',
  aipulse: 'AI Pulse: Liam alone, tech-YouTuber style, ONLY international AI stories (no Vietnamese sources). Order: (1) cold open with the single biggest AI story in one punchy line; (2) "What the builders are saying" — what leaders of OpenAI, Anthropic, Meta, Google DeepMind, NVIDIA, Microsoft said, wrote or posted, and what it signals; (3) "New tech, explained" — the 1–2 most important new models, features or techniques, each: what is new, how it works in plain words, what it can and cannot do yet, who can use it and when; (4) "AI at work" — ONE way sales or marketing teams use AI, only if the sources give one; (5) at most two one-line quick hits; (6) OPTIONAL "MMH corner" (see the instructions); (7) learning segment and sign-off. Go deep on the technology, keep the MMH reflection short.'
};
/* Phần học tiếng Anh trong số (xoay theo ngày, xem PODCAST.md §3). */
export const LEARN = {
  class: 'The whole episode is the lesson (see HOW). Keep it practical for MMH work.',
  legal: 'Legal English: explain 2 legal terms used today (e.g. decree, circular, take effect, bidder, procuring entity) in plain words, each with one MMH example sentence.',
  spotlight: 'Word Spotlight: pick ONE useful word or phrase from today\'s stories; explain it simply and give two short example sentences from MMH work.',
  phrase: 'Phrase for Work: teach ONE sentence pattern useful in meetings, emails or presentations, inspired by today\'s news, with two examples.',
  repeat: 'Listen & Repeat: say "Say it with me." then two short sentences (max 10 words each) taken from today\'s stories; mark those two turns with rep=true.',
  terms: 'Key Terms: near the end, the teacher goes back over TWO key terms from today — each with a plain meaning and one sentence a rep could say to a doctor — then "two things to remember" in one breath each.',
  story: 'Say It With Me: just before the goodbye, say "Say it with me." then TWO short lines (max 10 words) that carry the lesson; mark those two turns with rep=true.',
  quiz: 'Quick Quiz: ask the listener ONE short question about stories in this episode, give a beat ("Think about it…"), then answer it.',
  tech: 'Tech Talk English: pick ONE AI / tech term heard today (e.g. "context window", "open-weight", "agent", "rolled out", "benchmark"); explain it in plain words and give one example sentence an MMH colleague could say at work.'
};
export const learnFor = (dateStr, show) => { if (show === 'english') return 'class'; if (SHOWS[show]?.kind === 'know') return 'terms'; if (SHOWS[show]?.kind === 'story') return 'story'; if (show === 'lawdesk') return 'legal'; if (show === 'aipulse') return 'tech'; const k = ['spotlight', 'phrase', 'repeat', 'quiz']; return k[Math.floor(new Date(dateStr + 'T00:00:00Z') / 864e5) % k.length]; };

/* Chọn chương trình (06/12/2026): theo lịch tuần, KHÔNG còn đổi chỗ vì "nhiều tin luật / nhãn khoa" (trước đây làm Law & Tender Desk + The Clinic Room chiếm gần hết tuần).
   Chỉ đổi khi thiếu tư liệu: Law & Tender Desk cần ≥ 2 văn bản / tin thầu chưa lên sóng, AI Pulse cần ≥ 3 tin AI chưa lên sóng ⇒ thiếu thì MMH Talk (hoặc The Clinic Room nếu MMH Talk vừa phát hôm qua). */
export function pickShow(dateStr, picked, history = []) {
  const day = new Date(dateStr + 'T00:00:00Z').getUTCDay();
  let base = SCHEDULE[day];
  if (base === 'sat') base = isoWeek(dateStr) % 2 ? 'discipline' : 'english';
  const yday = history[0]?.show;
  const newsBackup = () => (yday === 'talk' ? 'clinicroom' : 'talk');
  if (base === 'aipulse') return (picked.aiPod || []).length >= 3 ? 'aipulse' : newsBackup();
  if (base === 'lawdesk') {
    const fresh = x => !picked.AIR?.is?.(x);
    const xs = Object.values(picked.sections || {}).flat();
    const legal = (picked.docs || []).filter(fresh).length + xs.filter(x => fresh(x) && (x.tags || []).some(t => t === 'tender' || t === 'policy')).length;
    return legal >= 2 ? 'lawdesk' : newsBackup();
  }
  return base;
}
/** Chủ nhật = Week in Review; ngày khác xoay vòng theo số ngày, không trùng hôm trước. */
export function showFor(dateStr) {
  const b = SCHEDULE[new Date(dateStr + 'T00:00:00Z').getUTCDay()];
  return b === 'sat' ? (isoWeek(dateStr) % 2 ? 'discipline' : 'english') : b;   // dự phòng khi không có dữ liệu tin
}

// Thuật ngữ Anh – Việt hay gặp trong tin (dùng cho mục "Học từ vựng" khi chưa có AI).
export const GLOSSARY = [
  ['public investment', 'đầu tư công'], ['disbursement', 'giải ngân'], ['tender', 'đấu thầu'], ['bidding', 'đấu thầu'], ['procurement', 'mua sắm'],
  ['contractor', 'nhà thầu'], ['medical equipment', 'trang thiết bị y tế'], ['medical supplies', 'vật tư y tế'], ['health insurance', 'bảo hiểm y tế'],
  ['decree', 'nghị định'], ['circular', 'thông tư'], ['draft law', 'dự thảo luật'], ['National Assembly', 'Quốc hội'], ['Ministry of Health', 'Bộ Y tế'],
  ['hospital autonomy', 'tự chủ bệnh viện'], ['provincial hospital', 'bệnh viện tỉnh'], ['central hospital', 'bệnh viện trung ương'], ['outbreak', 'đợt bùng phát dịch'],
  ['dengue fever', 'sốt xuất huyết'], ['vaccination', 'tiêm chủng'], ['pharmaceutical', 'dược phẩm'], ['drug shortage', 'thiếu thuốc'],
  ['GDP growth', 'tăng trưởng GDP'], ['inflation', 'lạm phát'], ['consumer price index', 'chỉ số giá tiêu dùng (CPI)'], ['exports', 'xuất khẩu'],
  ['foreign direct investment', 'đầu tư trực tiếp nước ngoài (FDI)'], ['trade surplus', 'thặng dư thương mại'], ['interest rate', 'lãi suất'],
  ['exchange rate', 'tỷ giá'], ['state budget', 'ngân sách nhà nước'], ['infrastructure', 'hạ tầng'], ['expressway', 'đường cao tốc'],
  ['real estate', 'bất động sản'], ['stock market', 'thị trường chứng khoán'], ['per capita income', 'thu nhập bình quân đầu người'],
  ['administrative reform', 'cải cách hành chính'], ['streamline', 'tinh gọn'], ['merger', 'sáp nhập'], ['resolution', 'nghị quyết'],
  ['Prime Minister', 'Thủ tướng'], ['General Secretary', 'Tổng Bí thư'], ['diplomatic ties', 'quan hệ ngoại giao'], ['comprehensive strategic partnership', 'đối tác chiến lược toàn diện'],
  ['social welfare', 'an sinh xã hội'], ['flooding', 'ngập lụt'], ['typhoon', 'bão'], ['traffic accident', 'tai nạn giao thông'], ['labor market', 'thị trường lao động'],
  ['minimum wage', 'lương tối thiểu'], ['tuition', 'học phí'], ['food safety', 'an toàn thực phẩm'], ['heritage', 'di sản'], ['festival', 'lễ hội'], ['tourism', 'du lịch'],
];

/* ── IRON DISCIPLINE (29/11/2026, người dùng yêu cầu): podcast self-help NGẮN (3–5 phút), giọng mạnh mẽ; mỗi tập = câu chuyện có thật của một doanh nhân /
   người nổi tiếng về kỷ luật thép. KHÔNG theo lịch ngày: mỗi tuần 1–2 tập vào ngày ngẫu nhiên (tools/grit.mjs ▸ plan). Viết theo GRIT.md, kho bài data/grit/bank. ── */
export const GRIT = {
  id: 'grit', name: 'Iron Discipline', vi: 'Kỷ luật thép', style: 'solo', mode: 'm', rate: '-4%', color: '#8A2B12',
  desc: 'Short, true stories of entrepreneurs and great people who built iron discipline — what they did every day, and one move you can make today.',
  hosts: [{ id: 'A', name: 'Adam', voice: 'en-US-GuyNeural', el: 'pNInz6obpgDQGcFmaJgB', role: 'Storyteller',
    bio: 'Adam, a firm, powerful storyteller and coach. Short punchy lines, real facts only, no hype words; speaks straight to the listener ("you").' }],
};

/* ── GIẢNG ĐƯỜNG MMH (02/12/2026, người dùng yêu cầu): podcast HỌC THUẬT TIẾNG VIỆT, 2 series riêng — Nhãn khoa (thứ Tư) · Nha khoa (Chủ nhật).
   Giảng sâu theo chuỗi (giải phẫu → bệnh học → chẩn đoán → thủ thuật điều trị → kỹ thuật mới), nguồn chính thống: văn bản Bộ Y tế (hướng dẫn chẩn đoán điều trị,
   quy trình kỹ thuật, danh mục kỹ thuật), giáo trình, hướng dẫn hội chuyên ngành, nghiên cứu quan trọng; thuật ngữ chuẩn (glossary MMH Library).
   Mỗi tập một cách trình bày khác tập trước của cùng series (FORMATS). 02/12/2026 (lần 2): app tách nhánh Tiếng Anh / Tiếng Việt; thêm series Sản phẩm MANI (thứ Sáu); giảng dễ hiểu, ít dẫn nghiên cứu; mỗi tập + mỗi chặng có bài kiểm tra chuyên môn phải đạt ≥ 80%. Viết theo ACADEMY.md, kho bài data/acad/bank, lịch tools/acad.mjs.
   Giọng: ElevenLabs giọng người Việt (đã có trong thư viện giọng của tài khoản), dự phòng Microsoft vi-VN. ── */
export const ACAD = {
  id: 'acad', name: 'Giảng đường MMH', en: 'MMH Lecture Hall', color: '#1F4D5C', lang: 'vi', rate: '-2%',
  desc: 'Podcast học thuật tiếng Việt: giải phẫu, bệnh học, thủ thuật điều trị và kỹ thuật mới trong nhãn khoa và nha khoa — theo tài liệu Bộ Y tế và nghiên cứu chính thống.',
  start: '2026-12-06',   // tập đầu: Nha khoa CN 06/12, Nhãn khoa T4 09/12
  series: {
    nhan: {
      id: 'nhan', name: 'Nhãn khoa chuyên sâu', short: 'Nhãn khoa', en: 'Ophthalmology in depth', day: 3, dayVi: 'Thứ Tư', color: '#1F6F78',
      desc: 'Đi từ giải phẫu nhãn cầu tới bệnh học, chẩn đoán và phẫu thuật: glôcôm, đục thủy tinh thể, giác mạc, võng mạc – dịch kính, mi mắt, lác.',
      hosts: [
        { id: 'A', name: 'BS. Hiền', voice: 'vi-VN-HoaiMyNeural', el: 'jdlxsPOZOHdGEfcItXVu', role: 'Giảng viên nhãn khoa',
          bio: 'Bác sĩ nhãn khoa, giảng viên lâu năm. Giọng trầm ấm, nói chậm, chắc; luôn đi từ cấu trúc tới chức năng rồi mới tới bệnh; hay dùng hình ảnh đời thường ("góc tiền phòng giống cống thoát nước ở chân tường"); nêu rõ nguồn khi đưa con số.' },
        { id: 'B', name: 'Phong', voice: 'vi-VN-NamMinhNeural', el: '6adFm46eyy74snVn6YrT', role: 'Học viên',
          bio: 'Trình dược viên nhãn khoa trẻ. Hỏi đúng câu người nghe đang thắc mắc, tóm lại bằng lời của mình để giảng viên sửa, kể điều bác sĩ hay nói khi đi bệnh viện.' }],
    },
    mani: {
      id: 'mani', name: 'Sản phẩm MANI', short: 'Sản phẩm MANI', en: 'MANI products', day: 5, dayVi: 'Thứ Sáu', color: '#A33A2F',
      desc: 'MANI là ai, công nghệ lõi, từng dòng sản phẩm nhãn khoa – nha khoa – ngoại khoa, dùng ở bước nào của thủ thuật, khách hàng là ai và cần gì.',
      hosts: [
        { id: 'A', name: 'Chị Thư', voice: 'vi-VN-HoaiMyNeural', el: 'oB9QqBbxmU7RU9GCcDiS', role: 'Chuyên viên sản phẩm',
          bio: 'Chuyên viên sản phẩm, thuộc catalogue như lòng bàn tay nhưng luôn bắt đầu từ việc bác sĩ cần gì; nói rõ ràng, có số liệu từ tài liệu hãng, không nói quá.' },
        { id: 'B', name: 'Đức', voice: 'vi-VN-NamMinhNeural', el: 'XBDAUT8ybuJTTCoOLSUj', role: 'Trình dược viên',
          bio: 'Trình dược viên đi bệnh viện và phòng khám hằng ngày; hỏi những câu khách hàng hay hỏi, thử nói lại thông điệp bằng lời của mình.' }],
    },
    nha: {
      id: 'nha', name: 'Nha khoa chuyên sâu', short: 'Nha khoa', en: 'Dentistry in depth', day: 0, dayVi: 'Chủ nhật', color: '#8C5A1F',
      desc: 'Từ cấu trúc giải phẫu răng và mô quanh răng tới bệnh học sâu răng, tủy, quanh cuống; nội nha; phục hồi và phục hình thẩm mỹ; phẫu thuật, nha chu.',
      hosts: [
        { id: 'A', name: 'BS. Lương', voice: 'vi-VN-NamMinhNeural', el: 'Vr1jwoqy1MDvyAPwDY9C', role: 'Giảng viên Răng Hàm Mặt',
          bio: 'Bác sĩ Răng Hàm Mặt, giảng viên. Giọng điềm tĩnh, mạch lạc, hay đánh số ý ("thứ nhất… thứ hai…"); giải thích tên thủ thuật đúng như văn bản Bộ Y tế rồi mới nói cách gọi quen ở phòng khám.' },
        { id: 'B', name: 'Mai', voice: 'vi-VN-HoaiMyNeural', el: 'd5HVupAWCwe4e6GvMCAL', role: 'Học viên',
          bio: 'Nhân viên marketing nha khoa, tò mò, nhanh nhẹn; hỏi "vì sao", nhắc lại ý để chắc mình hiểu, liên hệ điều nghe được ở hội thảo nha khoa.' }],
    },
  },
};
/** Cách trình bày (mỗi tập một cách, không trùng tập liền trước của cùng series). */
export const ACAD_FORMATS = {
  giang:      { vi: 'Bài giảng', d: 'Giảng viên dẫn mạch, học viên hỏi chen khi chỗ khó.' },
  ca:         { vi: 'Ca lâm sàng', d: 'Bắt đầu từ một người bệnh cụ thể (ẩn danh, hư cấu có ghi rõ), lần theo triệu chứng → khám → chẩn đoán → điều trị.' },
  buoc:       { vi: 'Từng bước thủ thuật', d: 'Đứng "cạnh bàn mổ / ghế nha": đi lần lượt các bước theo quy trình Bộ Y tế, vì sao làm bước đó, sai thì sao.' },
  'phan-biet':{ vi: 'Phân biệt', d: 'Đặt 2–3 thứ dễ nhầm cạnh nhau, so theo từng tiêu chí, kết bằng mẹo nhớ.' },
  'hoi-dap':  { vi: 'Hỏi nhanh – đáp gọn', d: 'Học viên hỏi 10–14 câu ngắn, giảng viên trả lời gọn, có câu hỏi "bẫy".' },
  'thuat-ngu':{ vi: 'Giải mã thuật ngữ', d: 'Đi qua các thuật ngữ chuẩn của chuyên đề: tên Bộ Y tế, gốc Hán Việt / Latinh, tên tiếng Anh, cách dùng đúng – sai.' },
  'cap-nhat': { vi: 'Có gì mới', d: 'Một kỹ thuật, vật liệu hay cách làm mới: là gì, khác cách cũ ở đâu, lợi ích, giới hạn — nói dễ hiểu, không đi sâu số liệu nghiên cứu.' },
  'thi-truong': { vi: 'Thị trường & thực tế lâm sàng', d: 'Một thủ thuật / dòng sản phẩm nhìn từ 3 phía: nhu cầu, thói quen của bác sĩ (khảo sát MMH), chính sách (danh mục, thanh toán BHYT), điều MANI đáp ứng.' },
  'on-tap':   { vi: 'Ôn tập chặng', d: 'Cuối mỗi chặng: nối các tập lại thành một bản đồ, kèm câu đố tình huống.' },
};
