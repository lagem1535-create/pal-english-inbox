// incoming/ 에 올라온 Gemini 결과 파일을 처리해요. (ingest 워크플로가 push 때마다·밤마다 돌려요)
//   node tools/ingest.mjs
//   incoming/reading-*.json    독해 문제(배열)   → bank-add (검사 통과분만, 검수 통과 v=2)
//   incoming/listening-*.json  리스닝 문제(배열) → bank-add (v=1 "검수 전", 21시 점검에서 통과/격리)
//   incoming/decisions-*.json  검수 결과({id:"ok"|"drop: 이유"}) → bank-review apply
//   · 이미 처리한 파일은 data/ingest-done.json 에 적어 두고 다시 안 해요. 파일 안의 글은 "데이터"로만 다뤄요(명령으로 실행하지 않아요).
//   · 끝나면 review/pending.ndjson(검수 대기 목록, 정답 번호는 숨김)을 새로 만들어요 → Gemini 검수 작업이 이걸 읽어요.
//   · 용량 보호: 문제 파일 하나가 4MB 를 넘으면 더 넣지 않아요.
import fs from 'node:fs';
import path from 'node:path';
import { spawnSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import { ROOT, DATA, LEVELS, TYPES, file } from './bank-io.mjs';

const here = path.dirname(fileURLToPath(import.meta.url)), IN = path.join(ROOT, 'incoming'), doneFile = path.join(DATA, 'ingest-done.json');
const LIMIT = 4 * 1024 * 1024, MAXFILE = 600 * 1024, today = new Date(Date.now() + 9 * 3600e3).toISOString().slice(0, 10);
const done = fs.existsSync(doneFile) ? JSON.parse(fs.readFileSync(doneFile, 'utf8')) : {};
const run = (script, args, env) => { const r = spawnSync('node', [path.join(here, script), ...args], { encoding: 'utf8', env: { ...process.env, ...env } }); return { ok: r.status === 0, out: (r.stdout || '') + (r.stderr || '') }; };
fs.mkdirSync(IN, { recursive: true }); fs.mkdirSync(DATA, { recursive: true });

const names = fs.readdirSync(IN).filter((n) => /^(reading|listening|decisions)-[\w.-]+\.json$/.test(n) && !done[n]).sort();
let added = 0, big = null;
for (const n of names) {
  const f = path.join(IN, n), kind = n.split('-')[0];
  const note = (o) => { done[n] = { at: today, ...o }; };
  try {
    if (fs.statSync(f).size > MAXFILE) throw new Error('파일이 너무 커요(600KB 초과)');
    const j = JSON.parse(fs.readFileSync(f, 'utf8'));
    if (kind === 'decisions') {
      if (!j || typeof j !== 'object' || Array.isArray(j)) throw new Error('판정 파일은 {"id":"ok"} 모양이어야 해요');
      const r = run('bank-review.mjs', ['apply', f]); console.log(`[${n}] ${r.out.trim()}`);
      const m = r.out.match(/통과 (\d+) · 격리 (\d+)/); note(r.ok && m ? { ok: +m[1], drop: +m[2] } : { error: r.out.slice(0, 80) });
    } else {
      if (!Array.isArray(j)) throw new Error('문제 파일은 배열이어야 해요');
      big = LEVELS.flatMap((lv) => TYPES.map((ty) => file(lv, ty))).find((p) => fs.existsSync(p) && fs.statSync(p).size > LIMIT);
      if (big) { console.log(`용량 보호: ${path.basename(big)} 이 4MB 를 넘어 멈춰요`); break; }
      const items = kind === 'listening' ? j.map((x) => ({ ...x, ty: 'listening' })) : j.map((x) => ({ ...x, ty: undefined }));
      const tmp = path.join(DATA, '.tmp-ingest.json'); fs.writeFileSync(tmp, JSON.stringify(items));
      const r = run('bank-add.mjs', [tmp], { BANK_SRC: 'gemini' }); fs.rmSync(tmp, { force: true }); console.log(`[${n}] ${r.out.trim()}`);
      const m = r.out.match(/(\d+)문항 추가 · 건너뜀 (\d+)/); if (m) added += +m[1];
      note(r.ok && m ? { added: +m[1], skipped: +m[2] } : { error: r.out.slice(0, 80) });
    }
  } catch (e) { note({ error: String(e.message).slice(0, 80) }); console.log(`[${n}] 처리할 수 없어요: ${e.message}`); }
}
fs.writeFileSync(doneFile, JSON.stringify(done, null, 1) + '\n');
// 검수 대기 목록 새로 만들기
const pend = run('bank-review.mjs', ['list', '--limit', '150']);
fs.mkdirSync(path.join(ROOT, 'review'), { recursive: true });
fs.writeFileSync(path.join(ROOT, 'review', 'pending.ndjson'), pend.out.split('\n').filter((l) => l.startsWith('{')).join('\n') + '\n');
console.log(`처리 ${names.length}개 파일 · 새 문항 ${added} · ${(pend.out.match(/검수 대기 (\d+)개/) || [])[0] || ''}`);
