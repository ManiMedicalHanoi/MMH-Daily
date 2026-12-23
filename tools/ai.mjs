// MMH Daily — gọi Claude (chỉ khi có ANTHROPIC_API_KEY). Mặc định Claude Haiku 5.5 (gói Tiết kiệm, ~0,5 USD/tháng);
// đổi bằng biến DAILY_MODEL (vd. claude-sonnet-5-5). Trả về JSON đúng schema (structured outputs), nhận theo luồng.
export const MODEL = process.env.DAILY_MODEL || 'claude-haiku-5-5';
/* 23/12/2026 (người dùng duyệt sau khi so 3 số thật): bước VIẾT và SOÁT kịch bản (askJson({ pro: true })) dùng dòng model mạnh hơn, tự lấy bản mới nhất
   qua Models API; tóm tắt tin, bài học, bài luyện nói vẫn dùng MODEL. DAILY_PRO = tên dòng (mặc định opus) · 0 = tắt. Lỗi / từ chối ⇒ tự viết lại bằng MODEL. */
const PRO = process.env.DAILY_PRO || 'opus';
const USD = { haiku: [0.1, 0.5], sonnet: [2, 10], opus: [4, 20] };   // USD / 1 triệu token (vào, ra) — chỉ để ghi chi phí ước tính vào log
let proId = null, wrote = '';
async function proModel() {
  if (PRO === '0') return '';
  if (proId === null) {
    proId = '';
    try {
      const L = []; for await (const m of client.models.list({ limit: 100 })) if (new RegExp(`^claude-${PRO}-\\d+(-\\d+)?$`).test(m.id)) L.push(m);
      proId = L.sort((a, b) => String(b.created_at).localeCompare(String(a.created_at)))[0]?.id || '';
    } catch (e) { console.log('  Không hỏi được danh sách model: ' + e.message); }
  }
  return proId;
}
/* Gemini (từ 23/11/2026): có GEMINI_API_KEY mà không có ANTHROPIC_API_KEY ⇒ viết bằng Gemini (gói miễn phí của người dùng).
   Google bận (503 / 429 / 500) ⇒ chờ rồi thử lại, đổi sang mẫu Flash khác. KHÔNG in khoá ra log (kho công khai). */
export const PROVIDER = process.env.ANTHROPIC_API_KEY ? 'claude' : process.env.GEMINI_API_KEY ? 'gemini' : '';
const GEM = 'https://generativelanguage.googleapis.com/v1beta';
let gemModels = null, gemLast = '';
async function gemList() {
  if (gemModels) return gemModels;
  const r = await fetch(GEM + '/models?pageSize=200', { headers: { 'x-goog-api-key': process.env.GEMINI_API_KEY } });
  if (!r.ok) throw new Error('Gemini models ' + r.status);
  const d = await r.json();
  const sc = id => { const v = parseFloat((id.match(/gemini-(\d+(?:\.\d+)?)/) || [])[1] || 0); return v * 10 + (/flash/.test(id) ? 30 : 0) + (/latest$/.test(id) ? 5 : 0) - (/lite/.test(id) ? 8 : 0) - (/preview|exp/.test(id) ? 12 : 0); };
  gemModels = (d.models || []).filter(m => (m.supportedGenerationMethods || []).includes('generateContent') && /gemini/.test(m.name) && /flash/.test(m.name)
    && !/(tts|image|embed|live|audio|native|thinking-exp)/i.test(m.name)).map(m => m.name.replace(/^models\//, '')).sort((a, b) => sc(b) - sc(a));
  if (process.env.GEMINI_MODEL) gemModels.unshift(process.env.GEMINI_MODEL);
  return gemModels;
}
const sleep = ms => new Promise(r => setTimeout(r, ms));
async function geminiJson({ system, user, schema, maxTokens }) {
  const prompt = user + '\n\nReturn ONLY one JSON object that matches this JSON Schema exactly (all required keys, no extra keys):\n' + JSON.stringify(schema);
  let last;
  const t0all = Date.now();
  /* Gói miễn phí hay bị Google báo "quá tải" (503) vào giờ cao điểm ⇒ hết danh sách mà chỉ toàn 503 thì nghỉ 3 phút, thử lại cả danh sách (tối đa 3 vòng, ~15 phút). */
  for (let round = 0; round < 3; round++) {
  if (round) { console.log(`  Gemini: mọi mẫu đang quá tải ⇒ nghỉ 3 phút rồi thử lại (vòng ${round + 1}/3)`); await sleep(180000); }
  let busyOnly = true;
  for (const model of (await gemList()).slice(0, 10)) {
    if (Date.now() - t0all > 16 * 60e3) break;
    for (let a = 0; a < 2; a++) {
      const t0 = Date.now();
      let r;
      try {
        r = await fetch(`${GEM}/models/${model}:generateContent`, { method: 'POST', signal: AbortSignal.timeout(300000), headers: { 'Content-Type': 'application/json', 'x-goog-api-key': process.env.GEMINI_API_KEY },
          body: JSON.stringify({ systemInstruction: { parts: [{ text: system }] }, contents: [{ role: 'user', parts: [{ text: prompt }] }],
            generationConfig: { responseMimeType: 'application/json', temperature: 0.6, maxOutputTokens: Math.min(maxTokens, 60000) } }) });
      } catch (e) { last = e; break; }
      if (r.ok) {
        const d = await r.json();
        const txt = (d.candidates?.[0]?.content?.parts || []).filter(p => !p.thought).map(p => p.text || '').join('').trim();
        const u = d.usageMetadata || {};
        console.log(`  Gemini ${model}: vào ${u.promptTokenCount} · ra ${u.candidatesTokenCount} token · ${((Date.now() - t0) / 1000).toFixed(0)} giây`);
        try { gemLast = model; return JSON.parse(txt.replace(/^```(?:json)?\s*|\s*```$/g, '')); } catch (e) { last = new Error('Gemini trả JSON hỏng'); continue; }
      }
      const body = await r.text().catch(() => '');
      const msg = ((body.match(/"message"\s*:\s*"([^"]{0,220})/) || [])[1] || '').replace(/\\n/g, ' ');
      last = new Error(`Gemini ${model} ${r.status}${msg ? ': ' + msg : ''}`);
      console.log(`  Gemini ${model} ${r.status}${msg ? ' — ' + msg : ''}`);
      if (r.status === 404 || r.status === 400) break;                                  // mẫu không dùng được ⇒ mẫu khác
      if (r.status === 429 && /limit: ?0|quota|exceeded|billing/i.test(msg)) { busyOnly = false; break; } // hết / không có hạn mức miễn phí ⇒ đổi mẫu ngay
      if ([429, 500, 502, 503, 504].includes(r.status)) { if (a === 0) { await sleep(r.status === 429 ? 15000 : 6000); continue; } break; }
      throw last;
    }
  }
  if (!busyOnly) break;
  }
  throw last || new Error('Gemini không trả lời');
}
export const usedModel = () => PROVIDER === 'gemini' ? gemLast : wrote || MODEL;
let client;
export async function askJson({ system, user, schema, maxTokens = 32000, effort = 'low', pro = false }) {
  if (process.env.DAILY_FAKE_AI === '1') return fakeJson(schema, user);   // chạy thử luồng không gọi API (kiểm code)
  if (PROVIDER === 'gemini') return geminiJson({ system, user, schema, maxTokens });
  if (!client) { const { default: Anthropic } = await import('@anthropic-ai/sdk'); client = new Anthropic({ apiKey: process.env.ANTHROPIC_API_KEY.trim(), maxRetries: 4 }); }   // khoá dán có thể thừa khoảng trắng / xuống dòng
  const strong = pro ? await proModel() : '';
  if (strong) {
    try { const r = await call(strong, { system, user, schema, maxTokens, effort }); wrote = strong; return r; }
    catch (e) { console.log('  Claude (bản mạnh) lỗi, viết lại bằng bản thường: ' + e.message); }
  }
  if (pro) wrote = '';
  return call(MODEL, { system, user, schema, maxTokens, effort });
}
async function call(model, { system, user, schema, maxTokens, effort }, again = true) {
  const stream = client.messages.stream({
    model, max_tokens: maxTokens,
    output_config: { effort, format: { type: 'json_schema', schema } },
    // 06/12/2026: bỏ đệm lời nhắc — log 62 lượt (23/11–05/12) không lượt nào đọc được đệm (mỗi lượt khác schema / effort ⇒ khác tiền tố), chỉ tốn thêm phí ghi đệm
    system: system, messages: [{ role: 'user', content: user }],
  });
  const res = await stream.finalMessage();
  if (res.stop_reason === 'refusal') throw new Error('Claude từ chối: ' + (res.stop_details?.category || ''));
  if (res.stop_reason === 'schema_enforcement_failed') { if (again) return call(model, { system, user, schema, maxTokens, effort }, false); throw new Error('Claude trả lời sai khung'); }
  if (res.stop_reason === 'max_tokens') throw new Error('Claude trả lời bị cắt (max_tokens)');
  const u = res.usage || {};
  const [pi, po] = USD[Object.keys(USD).find(k => model.includes(k))] || USD.opus;
  console.log(`  Claude ${model}: ≈ ${((u.input_tokens * pi + u.output_tokens * po) / 1e6).toFixed(3)} USD · vào ${u.input_tokens} (+ đệm đọc ${u.cache_read_input_tokens || 0} · ghi ${u.cache_creation_input_tokens || 0}) · ra ${u.output_tokens} token`);
  return JSON.parse(res.content.filter(b => b.type === 'text').map(b => b.text).join(''));
}
const obj = (props) => ({ type: 'object', additionalProperties: false, required: Object.keys(props), properties: props });
export const S = { str: { type: 'string' }, obj, arr: items => ({ type: 'array', items }) };

/* Giả lập trả lời theo schema (DAILY_FAKE_AI=1) — chỉ để kiểm luồng code, không phải nội dung thật. */
function fakeJson(sc, user, key = '') {
  if (sc.enum) return sc.enum[0];
  if (sc.type === 'object') return Object.fromEntries(Object.entries(sc.properties).map(([k, v]) => [k, fakeJson(v, user, k)]));
  if (sc.type === 'array') { const n = key === 'turns' ? 40 : key === 'stories' ? 0 : 3; return Array.from({ length: n }, (_, i) => fakeJson(sc.items, user, key + i)); }
  if (sc.type === 'integer') return 0;
  if (sc.type === 'boolean') return false;
  if (/^turns\d+$/.test(key)) return '';
  return `fake ${key} lorem ipsum dolor sit amet consectetur adipiscing elit sed do eiusmod tempor incididunt ut labore`;
}
