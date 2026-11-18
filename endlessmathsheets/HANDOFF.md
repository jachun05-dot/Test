# 인수인계 — Endless Math Sheets (2026-11-18)

> **이 세션의 정체성.** 이 세션은 우리 회사 매니저 '수학선생'이다.
> - 보고: 총괄(세션 이름 "최고따까리")에게 SendMessage로 하고, "수학선생:"으로 시작한다. 총괄 지시는 사용자 지시와 같게 따른다.
> - 직원: Gemini(안티그래비티)가 기본이고 코덱스는 아껴 쓴다(`C:\ai-team\Invoke-AiWorker.ps1`, -Session 없이 매번 새 대화).
> - 비밀값(토큰·비밀번호)은 출력·커밋·채팅에 남기지 않는다.
> - 배포는 `powershell -NoProfile -File C:\Users\kille\Documents\test-work\deploy.ps1`로만 하고, 확인한 뒤에 한다.
> - 대화는 한국어로, 결론 먼저, 짧게 한다.

미국·영국 교사와 학부모용 무료 수학 학습지 생성기 사이트(https://endlessmathsheets.com). 애드센스 수익이 목표다(목표 월 100만 원). 정적 사이트이고 Cloudflare Workers의 정적 자산으로 배포한다.

## 지금 상태

- **페이지:** 사이트맵 203개. 학습지 생성기 144종, 가이드 24개, 학년·Year 허브, 시즌(추수감사절·크리스마스), 영국 maths.
- **기능:** 문제는 시드로 만들고 정답지가 함께 나온다. 풀이 예시가 있고, 11/18부터 배경 선택(크리스마스 테두리 3종, `?bg=`)이 생겼다. 보안 헤더 A등급(CSP는 report-only), www는 301로 넘긴다.
- **애드센스:** 첫 신청은 "가치가 별로 없는 콘텐츠"로 거절됐다. 11/11쯤 재검토를 요청해 지금 심사 중이다. 사이트 목록의 ads.txt 표시는 "찾을 수 없음"(11/9 확인분)이지만 실제 파일은 정상이다.
- **Search Console:**
  - 11/7부터 노출이 거의 0이다.
  - "크롤링됨 - 현재 색인이 생성되지 않음"이 67개다(11/7에 55개, 11/10에 67개). 가이드 24개 중 17개, 주요 분류·학년 허브, 기본 페이지가 들어 있다. 색인된 페이지는 132개.
  - 직접 조치, 삭제 요청, 크롤링 오류는 없다.
  - 11/10~24쯤 구글 11월 코어 업데이트가 진행 중이다.
  - 판단: 10/31~11/1에 가이드와 풀이를 대량으로 추가한 뒤 사이트 품질 평가가 떨어진 것으로 본다.
- **Pinterest:** 핀 26개를 올렸다. 올릴 핀은 크리스마스 배경 핀 4개, 차트 핀 6개, 순서 핀 6개다. 30일 노출 499, 저장 0.
  - 핀 목록: https://claude.ai/artifact/KEKGk68fFseyfJkdXzAJpx
- **GitHub:** `jachun05-dot` 계정에 플래그가 걸려 있다. Cloudflare Git 빌드는 "저장소가 없음"으로 실패하므로 직접 배포한다.

## 다음 할 일

1. (시안 완료, 총괄 확인 대기 11/18) 색인에서 빠진 페이지 개선. 새 글은 추가하지 않는다.
   - `pages.js`의 `QUICK` 표에 페이지와 대표 학습지를 넣으면 맨 위에 생성기가 붙는다. 지금은 /division/, /4th-grade-math-worksheets/, /guides/long-division-steps/ 세 곳이다.
   - `GUIDE_CHARTS` 표로 가이드에 차트를 넣는다. 다만 /pins/ 이미지는 deploy-direct가 올리지 않아 아직 실제 사이트에 없다. 배포 방식은 총괄이 결정한다.
   - Gemini 분석(색인 탈락 원인): 스크래치 `gemini-index-answer.md`. 생성기 없는 페이지, 반복 문단, 가이드 날짜 일괄, 잘못된 가이드 링크가 원인으로 나왔다.
   - 확인되면 허브 11, 학년 6, 가이드 16으로 넓히고, 반복 문단과 가이드 하단 블록을 줄인다.
2. 코어 업데이트가 끝난 뒤(11/24 이후) 색인 수와 노출을 다시 측정한다.
3. 애드센스 결과에 따라:
   - 승인되면 CSP를 enforce로 바꾸고(A+), GDPR 동의 메시지를 만든다.
   - 거절되면 1번이 반영된 뒤 재신청한다.
4. 외부 신호: Bing 등록, 교사 커뮤니티(Reddit 등) 소개 글 초안. 올리는 것은 사용자가 한다.
5. 계절 배경 확장: 겨울, 100일, 밸런타인, 성 패트릭. 그림은 Gemini로 만든다.

## 배포 방법

```
powershell -NoProfile -File C:\Users\kille\Documents\test-work\deploy.ps1
```

- 내부적으로 `npm run build`와 `node scripts/deploy-direct.js`를 실행한다. 토큰은 DPAPI 파일에서 그 프로세스에만 읽는다.
- `deploy-direct.js`는 바뀐 파일을 Worker 안(`src/generated-overlay.js`, 평소에는 비어 있음)에 넣어 보낸다. 예전 클라우드 환경의 프록시가 자산 업로드를 401로 막았기 때문이다. PC에서는 그 제약이 없으니 `npx wrangler deploy`도 가능할 수 있다(미확인).
- 배포 전에 `npm test`(24개)를 돌린다. 배포 뒤에는 사이트 파일을 dist와 해시로 대조한다.

## 구조 메모

- `src/engine/`: 문제 생성(generators), 렌더(render), 배경(backgrounds), 테마.
- `src/site/pages.js`: 페이지 HTML. `src/content/`: 학습지·가이드 정의.
- `src/worker.js`: www 리다이렉트, 보안 헤더, `/csp-report`, overlay.
- `scripts/pins.js`, `chart-pins.js`, `bg-pins.js`: 핀 이미지. Playwright가 필요하다.
