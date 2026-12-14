# pal-english-inbox — PALEnglishBank 문제 공장

PAL 영어 문제은행(PALEnglish)에 들어갈 문제를 **만들고 · 검수하는 곳**이에요. 여기서 완성된(검수 통과) 문제만 매일 00:07 에 Pal 이 가져가요.
이 저장소에는 Pal 홈페이지 코드나 비밀값이 없어요. 문제 데이터와 도구, Gemini 지시문만 있어요.

## 하루 시간표 (한국 시간)
| 시각 | 누가 | 하는 일 |
|---|---|---|
| 01:00 | Gemini | 짧은 독해 (학교급마다 50문제) → `prompts/reading.md` |
| 03:17 | GitHub Actions `generate` | 단어·문법 자동 생성 (문법 14종: be·have·대명사·관사·전치사·조동사·do·접속사·의문사·동사변화·단수복수·비교급·품사 퀴즈). 안전한 묶음(be·have·관사·대명사·접속사 아닌 품사 퀴즈 일부)은 바로 통과, 나머지는 검수 전 |
| 09:00 | Gemini | 긴 독해 (학교급마다 20문제) |
| 12:00 | Gemini | 03:17분 단어·문법 검수 (점심) → `prompts/review.md` |
| 13:00 | Gemini | 짧은 독해 20 + 긴 독해 10 |
| 15:17 | GitHub Actions `generate` | 단어·문법 2차 생성 |
| 17:00 | Gemini | 리스닝 (학교급마다 60문제) → `prompts/listening.md` |
| 21:00 | Gemini | 15:17분 단어·문법 + 리스닝 검수, 긴 독해 10 |
| 22:30 | GitHub Actions `ingest` | 아직 처리 안 된 파일 정리(안전망) |
| 00:07 | Pal 의 Actions | 이 저장소에서 검수 통과분을 가져가 main 에 반영 |

학교급마다 만드니 하루 170×3 = 510문제예요. (개수는 "문제 수" 기준이에요. 바꾸려면 `prompts/` 의 맨 윗줄만 고치세요.)

## 흐름
```
Gemini ──MCP──▶ incoming/*.json ──push──▶ ingest 워크플로 ──▶ data/*.ndjson ◀── generate (03:17·15:17)
                                                         └▶ review/pending.ndjson ──▶ Gemini 검수 ──▶ incoming/decisions-*.json
Pal(00:07) ◀── data/ 에서 v≥2(검수 통과)이고 격리 안 된 문제만 가져가요
```
- `incoming/reading-*.json` 독해(검사 통과분은 바로 검수 통과) · `incoming/listening-*.json` 리스닝(검수 전으로 들어가 21:00 점검) · `incoming/decisions-*.json` 검수 결과.
- `tools/` 의 `bank-add`(형식·중복 검사) `bank-review`(검수 적용) `bank-check`(전체 검사) `ingest`(편지함 처리)가 모든 걸 검증해요. 잘못된 문제는 들어오지 않고 로그에 이유가 남아요.
- 문제 파일 하나가 4MB 를 넘으면 `ingest` 가 멈추고 알려요(월별로 나누는 작업이 필요해요).

## Gemini 연결 (한 번만)
1. 이 저장소 **하나에만** 쓰는 세분화 토큰을 만들어요: GitHub → Settings → Developer settings → Fine-grained tokens → Repository access: *Only select repositories → pal-english-inbox*, Permissions → **Contents: Read and write**, 만료일 지정. **토큰을 채팅·문서·코드에 붙여 넣지 마세요.**
2. Gemini → 맞춤설정 → 커넥터 → MCP 서버에 연결 → URL `https://api.githubcopilot.com/mcp/`, 추가 설정에서 인증(헤더 `Authorization: Bearer 토큰`)을 넣어요.
3. 예약 작업을 6개 만들어요(위 시간표). 지시문은 `prompts/` 에 있어요.
4. Actions 탭이 비활성이면 켜 주세요. Settings → Actions → General → Workflow permissions 는 **Read and write**.
