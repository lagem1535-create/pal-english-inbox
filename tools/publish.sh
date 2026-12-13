#!/usr/bin/env bash
# 최신 main 위에서 일을 하고 커밋·push 해요. 다른 워크플로가 먼저 push 해서 거절되면 최신 main 에서 처음부터 다시 해요(충돌을 합치지 않고 새로 계산).
#   사용법: bash tools/publish.sh "커밋 메시지" 명령...
set -u
MSG="$1"; shift
for i in 1 2 3 4 5; do
  git fetch -q origin main && git reset -q --hard origin/main || exit 1
  "$@" || exit 1
  node tools/bank-check.mjs || exit 1
  if [ -z "$(git status --porcelain)" ]; then echo "변경 없음"; exit 0; fi
  git config user.name "pal-english-bot"; git config user.email "actions@users.noreply.github.com"
  git add -A data review && git commit -q -m "$MSG" || exit 1
  if git push -q origin HEAD:main; then echo "올렸어요(시도 $i)"; exit 0; fi
  echo "push 가 거절됐어요(시도 $i) - 최신 main 위에서 다시 해요"; sleep $((RANDOM % 5 + 2))
done
exit 1
