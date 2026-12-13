// 검수 대기 목록(review/pending.ndjson)을 GitHub 이슈 "검수 대기 목록" 본문으로 올려요. (Gemini 는 이슈 글은 읽을 수 있어요)
//   node tools/review-issue.mjs            (GH_TOKEN 과 GITHUB_REPOSITORY 필요. 워크플로에 issues: write 권한)
//   node tools/review-issue.mjs --dry      올리지 않고 본문만 출력
//   · 열린 이슈 중 제목이 "검수 대기 목록" 인 것 하나를 계속 고쳐 써요(없으면 새로 만들어요). 새 이슈를 계속 만들지 않아요.
//   · 이슈 본문 한도(65,536자) 안에서 60,000자까지만 담고, 나머지는 다음 검수 때 담아요.
import fs from 'node:fs';
import path from 'node:path';
import { spawnSync } from 'node:child_process';
import { ROOT } from './bank-io.mjs';

const TITLE = '검수 대기 목록', BUDGET = 60000, repo = process.env.GITHUB_REPOSITORY || 'lagem1535-create/pal-english-inbox';
const f = path.join(ROOT, 'review', 'pending.ndjson');
const all = fs.existsSync(f) ? fs.readFileSync(f, 'utf8').split('\n').filter((l) => l.startsWith('{')) : [];
const lines = []; let used = 0;
for (const l of all) { if (used + l.length + 1 > BUDGET) break; lines.push(l); used += l.length + 1; }
const kst = new Date(Date.now() + 9 * 3600e3).toISOString().replace('T', ' ').slice(0, 16);
const body = lines.length
  ? `갱신: ${kst} (한국 시간) · 검수 대기 ${lines.length}개${all.length > lines.length ? ` (전체 ${all.length}개 중 앞쪽만)` : ''}\n\n한 줄이 문제 하나예요(JSON). id 로 판정을 적어요.\n\n\`\`\`ndjson\n${lines.join('\n')}\n\`\`\`\n`
  : `갱신: ${kst} (한국 시간) · 검수 대기 0개\n\n지금 검수할 문제가 없어요. 아무 파일도 올리지 마세요.\n`;
if (process.argv.includes('--dry')) { console.log(body); process.exit(0); }
const gh = (args, input) => { const r = spawnSync('gh', ['api', ...args], { encoding: 'utf8', input }); if (r.status !== 0) throw new Error((r.stderr || r.stdout).slice(0, 300)); return r.stdout; };
const open = JSON.parse(gh([`repos/${repo}/issues?state=open&per_page=50`]));
const cur = open.find((i) => !i.pull_request && i.title === TITLE);
const payload = JSON.stringify({ title: TITLE, body });
if (cur) { gh(['-X', 'PATCH', `repos/${repo}/issues/${cur.number}`, '--input', '-'], payload); console.log(`이슈 #${cur.number} 갱신 (대기 ${lines.length}개)`); }
else { const n = JSON.parse(gh(['-X', 'POST', `repos/${repo}/issues`, '--input', '-'], payload)); console.log(`이슈 #${n.number} 새로 만듦 (대기 ${lines.length}개)`); }
