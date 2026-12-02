# 인수인계 — Endless Math Sheets (2026-11-18)

> **이 세션의 정체성.** 이 세션은 우리 회사 매니저 '수학선생'이다.
> - 보고: 총괄(세션 이름 "최고따까리")에게 SendMessage로 하고, "수학선생:"으로 시작한다. 총괄 지시는 사용자 지시와 같게 따른다.
> - 직원: Gemini(안티그래비티)가 기본이고 코덱스는 아껴 쓴다(`C:\ai-team\Invoke-AiWorker.ps1`, -Session 없이 매번 새 대화).
>   - 11/19 기준 Gemini argon(high·medium·low)은 사용 한도에 걸려 있다. 11/25쯤 풀린다.
>   - 그동안 일반 작업은 `gemini-4-neon-high`(12/2부터 래퍼 기본값, 옛 `gemini-3.8-flash-high`는 없어짐), 깊은 검토가 꼭 필요하면 코덱스 새 대화 1회로 한다.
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

1. (11/18 배포 완료, 커밋 8aa7a2b) 색인에서 빠진 페이지 개선. 새 글은 추가하지 않았다.
   - **생성기 36곳:** `pages.js`의 `QUICK` 표로 붙인다. 분류 허브 13, 학년 허브 6(K·1·4·5·6·7), 가이드 17. 각 칸에 그 페이지에 맞는 한 줄 설명이 있다. 공통 문구는 쓰지 않는다.
   - **반복 문장 제거:**
     - 학습지 144페이지: "How to use this worksheet maker" 단락, "Each sheet comes with an answer key…", 풀이 예시 도입문.
     - 풀이 예시 제목은 "Worked example: 95 + 57"처럼 문제를 넣는다.
     - 가이드 하단 6장 고정 블록은 "Related guides"(같은 주제 최대 3개)로 바꿨다.
   - **가이드 링크 29곳:** `GUIDE_FOR` 표로 고치거나 새로 연결했다.
   - **차트:** `GUIDE_CHARTS`로 가이드 5개에 넣었고, 그 5개만 `updated: 2026-11-18`이다. 날짜는 실제로 내용이 바뀐 가이드만 고친다(일괄 갱신 금지).
   - **근거:** Gemini 분석은 스크래치의 `gemini-index-answer.md`에 있다.
   - **아직 손대지 않은 것(Gemini 제안):**
     - 영국·미국 쌍 페이지(hreflang)
     - "N단 곱셈", "N으로 나누기"처럼 거의 같은 페이지들
     - 허브 본문과 가이드 본문의 겹치는 문장
     - 재측정 결과를 보고 결정한다.
   - **색인 요청 우선순위 10개(사용자가 Search Console의 URL 검사 → 색인 생성 요청으로 한다):**
     1. https://endlessmathsheets.com/division/
     2. https://endlessmathsheets.com/addition/
     3. https://endlessmathsheets.com/fractions/
     4. https://endlessmathsheets.com/subtraction/
     5. https://endlessmathsheets.com/4th-grade-math-worksheets/
     6. https://endlessmathsheets.com/5th-grade-math-worksheets/
     7. https://endlessmathsheets.com/guides/long-division-steps/
     8. https://endlessmathsheets.com/guides/addition-with-regrouping/
     9. https://endlessmathsheets.com/guides/equivalent-fractions/
     10. https://endlessmathsheets.com/telling-time/
   - **sitemap lastmod:** `lastmod.json`에 페이지별 해시와 날짜를 두고, 내용이 바뀐 페이지만 빌드 날짜로 바뀐다. CSS 버전 문자열은 비교에서 뺀다. 11/18 기준으로 191개는 2026-11-18, 바뀌지 않은 12개는 2026-11-09다. 개인정보처리방침과 약관의 "Last updated"는 `build.js`의 고정값(2026-11-09)이고, 그 글을 고칠 때만 바꾼다.
2. **11/24 이후**(코어 업데이트 종료 뒤) Search Console에서 색인 수(지금 132개, 미생성 67개)와 노출을 다시 측정한다.
3. 애드센스 결과에 따라:
   - 승인되면 CSP를 enforce로 바꾸고(A+), GDPR 동의 메시지를 만든다.
   - 거절되면 1번이 반영된 뒤 재신청한다.
4. 외부 신호: Bing 등록, 교사 커뮤니티(Reddit 등) 소개 글 초안. 올리는 것은 사용자가 한다.
5. 계절 배경 (11/18 배포 완료, 커밋 6f0602b)
   - 배경은 모두 9종이다. 크리스마스 3, 겨울 2, 밸런타인 2, 100일 2이고, 계절마다 색칠용 1종이 있다. 메뉴는 계절별로 묶여 있다.
   - 그림은 Gemini 그림 모드로 만들었다. 지시문은 스크래치의 `bg-prompts/`에 있다.
     - "Flat 2D digital artwork file … NOT a photo, NOT a mockup" 문구가 없으면 종이를 손에 든 목업 사진이 나온다.
     - 결과물이 896×1200이라 1792×2400으로 키운다.
   - 처리: 스크래치의 `bgprep.py`가 크기를 키우고, WebP로 저장하고, 비어 있는 가운데 영역을 측정한다. 측정값은 `backgrounds.js`의 `inset`에 넣는다.
   - 검사: 학습지 144종에 새 배경 6종을 하나씩 씌워 넘침을 확인했다. 864건 모두 넘침이 없다.
   - 핀 6개: `scripts/bg-pins.js`(`CHROME_PATH`를 지정해 실행). 핀 목록에 "겨울·100일·밸런타인 핀 6개"로 넣었다. 문구는 Gemini가 초안을 쓰고 매니저가 학습지 사실과 대조했다.
   - 다음 후보: 성 패트릭(3월), 봄(4월).
6. **11/20~21 결과 (배포 5017c500까지)**
   - 배경은 16종이다. 11/20에 추수감사절 2종(Gemini)과 새해 1종을 더했고, 크리스마스 2종과 겨울 2종은 Codex가 그렸다. 새 배경을 넣으면 `python -I scripts/bg-small.py`를 실행한다. 화면용 720px 사본이 생기고, 테스트가 사본이 있는지 확인한다.
   - **테두리 표시 방식:** 작은 사본을 먼저 보여 주고, 원본은 사본이 다 받아진 뒤에 받는다. 인쇄는 원본이 도착할 때까지 기다리고(최대 10초), PC 인쇄 프레임도 그림을 다 해독한 뒤에 인쇄한다.
   - **고객 동작 응답:** 실제 사이트에서 쟀다(스크래치 `pw/interact.mjs`). 조건은 폰 Pixel 7, CPU 4배 느림, 느린 4G.
     - 최악값은 폰 0.65초, PC 0.18초다.
     - 테두리 첫 선택이 1.1~1.2초 걸리던 것을 위 방식으로 고쳤다.
     - 제목 입력은 일부러 0.25초 기다린 뒤 반영한다.
   - **정답 표본 검사:** 스크래치 `keycheck.mjs`로 학습지 144종 × 시드 100개, 343,400문제를 BigInt 유리수로 따로 계산했다. 오답 0. 일부러 넣은 오답은 모두 잡았다.
   - **"N단 곱셈", "N으로 나누기" 22페이지:** 페이지마다 한눈에 보는 표, 흔한 실수 3개, 2분 워밍업을 붙였다(6~9단은 11/19, 나머지는 11/21). 2단 표에 "2 × 2 same as 2 × 2"가 나오던 버그도 고쳤고 테스트를 추가했다.
   - **점검:**
     - 깨진 링크: 내부 0/13,493, 외부 3개 정상.
     - 폰 360·390px: 203쪽 모두 넘침 없음.
     - LCP 1.1~1.3초, CLS 0.
     - 사이트맵 203개 모두 200, 자기 canonical, noindex 없음, 제목·설명 중복 0.
     - 11/22: `/division`처럼 끝 / 가 빠진 주소와 `/division/index.html`이 정적 자산 계층의 307(임시)로 넘어가던 것을 Worker에서 301로 바꿨다(커밋 2cb37fd, 배포 826ef4d4).
     - 11/22 대표님 측정(보고서 11/16 기준): 색인 130, 미생성 204(크롤링됨 69, 발견됨 2), 노출 28일 641(이전 4350). 허브 3개는 실제 사이트에서 200, 자기 canonical, noindex 없음, 사이트맵 포함, 204쪽 모두에서 링크됨.
     - 11/22 총괄 판독: 도메인 속성, 미생성 사유는 대체 페이지 99·리디렉션 34·발견됨 2·크롤링됨 69가 전부. 사이트맵 마지막 읽기 11/7. 일별 노출 10/22 641 → 10/29 148 → 11/8 23 → 11/9 이후 0~1. 크롤 응답 200 95%·301 4%·404·연결 불가 각 1% 미만. 호스트 상태 "지난주에 문제 있었음".
     - 원인 판단: Worker 버전 이력상 11/5 07:00 ~ 11/9 23:30 사이 배포가 없다. 색인 130은 유지되고 차단·5xx·403 줄이 없으니 접속 차단이 아니라 사이트 단위 순위 하락으로 본다. Cloudflare 보안 수준 medium, 브라우저 무결성 검사 on(검증된 봇은 통과). 배포 토큰에는 분석 읽기 권한이 없어 방화벽 기록은 못 봤다.
     - 11/22 허브 차별화 시험: /division/ 하나에 카드 설명·표준 코드, 가르치는 순서, FAQ를 바꿨고, 배경 선택지 이름은 사이트 전체 HTML에서 뺐다. 12/6에 비교한다. 자세한 내용은 `docs/hub-differentiation.md`.
     - 11/23: addition·fractions 허브 초안은 가지 `claude/hub-drafts-add-frac`(5dbe975)에 있다. 배포하지 않았다. 12/6 비교 뒤 합치면 된다. 학습지 차별화, 합치기·noindex 장단점, 운영 주체 문안은 `docs/worksheet-differentiation.md`에 있다.
     - 11/23 실행:
       - 시계 10쪽에 흔한 실수, 워밍업, 분침 위치 표를 넣었다.
       - About에서 근거 없는 후기 문장과 "team"을 뺐다.
       - 허브 3곳(division, addition, fractions)에 같은 운영 주체 한 줄을 넣었다.
       - 학습지 하단 메일 줄은 hello@ 전달 규칙을 확인하지 못해 보류했다.
       - N단 22쪽은 그대로 둔다(10/22~11/7 노출 상위에 다수).
     - http://www는 https://www를 거쳐 2단계로 넘어간다. Cloudflare "Always Use HTTPS"가 먼저 처리해서 코드로는 못 줄인다. 무해하다.
   - **다음 유형 (11/21):** Gemini 조사로 후보 10개를 뽑아 순위를 매겼다(수요 × 만들기 쉬움). 경쟁 사이트에 섹션이 있는지는 검색으로 확인했고, 검색량 수치는 없다.
     1. 일차 방정식(한 단계)
     2. 뛰어 세기
     3. 두 단계 방정식
     4. 덧셈·뺄셈 가족(fact families)
     5. 퍼센트
     6. 전개형(expanded form)
     7. 평균·중앙값·최빈값·범위
     8. 직사각형 넓이·둘레(SVG 필요)
     9. 최대공약수·최소공배수
     10. 동전 세기(SVG 필요)
   - **초안 2종:** 상위 2개를 만들었다. `algebra/one-step-equations`와 `counting/skip-counting`, 그리고 분류 허브 2개다.
     - `draft: true`라서 `EMS_DRAFTS=1 node scripts/build.js --preview`로만 빌드된다. 실제 사이트에는 없다(404 확인). 테스트도 빌드 결과에 초안이 없는지 확인한다.
     - 공개하려면 `draft`를 빼고 배포하면 된다. 새 섹션이라 총괄·대표님 승인이 필요하고, 11/24 색인 재측정 뒤에 결정하는 것을 권한다.
     - 정답 검사는 모든 선택지까지 432,240문제, 오답 0. 미리보기 207쪽 폰 화면 넘침 0.
   - **초안 4쪽 추가 (11/22 밤):** 3~5위를 만들었다. 모두 `draft: true`이고 실제 빌드에는 없다(커밋 5e15fea).
     - `algebra/two-step-equations`(7.EE.B.4a): ax + b, b + ax, ax − b, x ÷ a ± b, a(x + b) 여섯 꼴. 답은 모두 자연수다. "ax ± b만" 선택지가 있다.
     - `addition/fact-families`(20까지/10까지)와 `multiplication/fact-families`(인수 10까지/12까지): 세 수 다음에 네 식이 나오고, 식마다 빈칸이 하나 있다. 같은 수 두 개짜리(4 + 4, 6 × 6)는 식이 두 개뿐이라 뺐다. 기존 분류(덧셈·곱셈)의 "Facts" 묶음에 들어간다.
     - `percents/percent-of-a-number`(6.RP.A.3c): "p% of n = ▢"가 기본이다. "부분·퍼센트·전체" 선택지는 ▢% of n, p% of ▢도 낸다. n = 100은 답이 보이므로 뺐다. 분류 허브 `percents`도 초안이다.
     - 스크래치 `keycheck.mjs`가 세 꼴을 따로 검산한다. 기존 포함 150종, 모든 선택지까지 262,680문제, 오답 0. 심은 오답은 150종 모두 잡았다. 테스트는 32개 통과.
     - CSS: 숫자 바로 뒤의 괄호는 붙여 쓴다(`.tn + .tpo`). 지금 실제 사이트에서 이 모양을 쓰는 곳은 없다.
   - **11/24 색인 재측정 안내서:** https://claude.ai/artifact/TjNtuC6VHQt2H2Rnp2VagG. 대표님이 볼 화면 순서와 적을 칸이 있고, 11/10 기준(색인 132, 미생성 67)과 비교해 판정이 나온다.

## 애드센스 2차 거절 대응 (11/19)

- 거절 사유 원문은 아직 받지 못했다(총괄이 사용자에게 받는 중).
- **점검 수치(빌드 기준, 학습지 시트·카드 목록 제외한 본문 단어 수):**

  | 종류 | 페이지 | 본문 중앙값 | 300단어 미만 |
  |---|---|---|---|
  | 학습지 | 144 | 135단어 | 144 |
  | 허브 | 30 | 292단어 | 16 |
  | 가이드 | 24 | 664단어 | 0 |
  | 홈 | 1 | 668단어 | 0 |

  - 정책 페이지: about 574, contact 133, privacy 311, terms 260단어.
  - 250단어 미만은 203쪽 중 155쪽(76%)이다.
  - 광고 코드는 203/203, noindex는 0, ads.txt는 정상이다.
- **가설:** 생성기 자체는 쓸모 있지만, 심사는 글 기준으로 보면 학습지 144쪽이 거의 같은 틀의 얇은 페이지로 보인다. 특히 "N단 곱셈" 11쪽과 "N으로 나누기" 11쪽이 그렇다. 여기에 생긴 지 4주 된 도메인, 거의 0인 검색 유입, 색인 탈락 67쪽이 겹친다.
- **수익 대안(공식 원문으로 확인, 11/19):**
  - Journey by Mediavine: 미국·영국·캐나다·호주·독일·프랑스·네덜란드에서 월 5,000세션 이상, 도메인 4개월 이상이어야 한다.
    - 검색 요약에는 1,000세션으로 나왔지만 원문은 5,000이다.
    - 본 Mediavine은 연 광고수익 $5,000이 기준이다.
  - Ezoic: 월 활성 사용자 250,000명 이상(2026-02-19부터). 미달이면 Incubator Program이 있다.
  - TPT: Basic은 일회 $29, 판매가의 55%, 자료당 $0.30. Exclusive는 연 $59.95, 77.5%(TPT 독점 판매 조건).
  - Amazon Associates: 신청 후 180일 안에 판매 3건이 있어야 심사한다. 거절되면 재가입할 수 없다.

## 유입 늘리기 (11/19)

- **IndexNow:**
  - 키 파일은 `/<site.indexNowKey>.txt`다.
  - `deploy-direct.js`가 배포 뒤 `scripts/indexnow.js`를 자동으로 부른다. `indexnow-sent.json`과 비교해 내용이 바뀐 페이지만 보낸다(10초 제한, 실패해도 배포는 성공).
  - 첫 전송은 203쪽, 200 OK였다. 키 파일을 올린 직후에는 403 SiteVerificationNotCompleted가 나왔고, 몇 분 뒤 다시 보내니 성공했다.
  - 배포 뒤 `indexnow-sent.json`이 바뀌면 커밋한다.
- **Pinterest:** 가이드는 `og:type=article`이다(article 리치 핀용). 학습지는 website 그대로다.
- **계획과 사용자 안내:** `C:\Users\kille\Documents\test-work\growth-plan.md`
  - Bing 가져오기, 보드 10개, 정직한 커뮤니티 글 초안이 있다.
  - 커뮤니티 글은 교사·학부모 행세를 하지 않고 "제가 만들었다"고 밝힌다.

## AI 구독료(월 30~50만 원) 넘기기 — 우리 자산 수익화 후보 (11/19)

공식 원문 확인(11/19):
- **TPT:** Basic 일회 $29, 55%−$0.30
- **KDP 페이퍼백(Amazon.com):** 정가 $9.98 이하 50%, $9.99 이상 60%. 흑백 24~110쪽 일반 판형 인쇄비 $2.30(큰 판형 $2.84). 대금은 해당 월 말부터 약 60일 뒤 지급된다.
- **AdSense:** 게시자 80%(Google Ads 경유 약 68%)

| 후보 | 6개월 뒤 월수익(보수~현실 상단) | 실현 가능성 |
|---|---|---|
| TPT 묶음 | $10~70 | 상 |
| KDP 학습지 책 | $17~40 | 중 |
| 사이트 광고 | $0~10 | 하 |

- 판매량·RPM·트래픽은 모두 가정이다.
- **결론:** 6개월 안에 우리 자산만으로 30~50만 원은 어렵다. 셋을 합쳐 현실 상단이 월 $40~120 정도다.
- **원문으로 확인하지 못한 Gemini 주장(등록 전에 공식 문서로 확인):**
  - KDP가 웹에 무료로 있는 내용을 제한하는지
  - KDP 하루 3권 제출 제한
  - 한미 조세조약의 원천징수 10%
  - 해외 대금 수령에 Payoneer·Wise가 필요한지

## 11/19 소스 리뷰·최적화 (커밋 b1b999d, 배포 b476ef04)

- **성능(폰, CPU 4배 느리게, 3회 중앙값):**
  - 학습지 페이지: LCP 1184→1056ms, TBT 185→123ms, 새 문제 클릭 97→59ms
  - 시계 페이지: TBT 236→144ms, HTML 65→27KB
  - CLS는 모두 0이다.
  - 측정 스크립트는 스크래치의 `pw/perf.mjs`이고, 결과는 `perf-before.json`과 `perf-final.json`이다.
- **시계:** 숫자판은 `CLOCK_DEFS`(render.js)에 한 번만 두고 각 시계는 `<use href="#ck-face">`로 쓴다. 가이드의 `clockSvg`는 인라인 그대로다.
- **엔진 모듈:** `ENGINE_MODULES`(pages.js)로 modulepreload 한다. 엔진 파일을 추가하면 `tests/preload.test.js`가 실패하니 목록에 넣는다.
- **가이드 차트:** `src/static/charts/*.webp`(840px)를 쓴다. 원본 JPG는 /pins/에 있다.
- **lastmod:** `contentHash`(build.js)로 계산한다. 제목·설명·`<main>`만 비교한다.
- **테스트:** 25개(배경 상속 키 테스트 포함).
- **하지 않기로 한 것(근거 있음):**
  - 폰트 preload와 font-display 변경, 인라인 details 스크립트 제거: 11월 CLS 비상 때 넣은 장치라 유지한다.
  - 정적 자산 헤더 축소: HPACK 때문에 이득이 작다.
  - :has() 제거, 다크모드 변수 중복 정리: 이득이 수백 바이트뿐이다.

## 배포 방법

```
powershell -NoProfile -File C:\Users\kille\Documents\test-work\deploy.ps1
```

- 내부적으로 `npm run build`와 `node scripts/deploy-direct.js`를 실행한다. 토큰은 DPAPI 파일에서 그 프로세스에만 읽는다.
- `deploy-direct.js`는 모드를 자동으로 고른다.
  - **full** (HTTPS_PROXY가 없을 때, PC): 일반 `wrangler deploy`로 자산을 정상 업로드한다. 11/18 첫 실제 배포에서 224개 파일이 올라갔다.
  - **overlay** (프록시가 있는 클라우드): 바뀐 파일을 Worker 안에 넣어 보낸다(`src/generated-overlay.js`, 평소에는 비어 있음).
  - `--full`이나 `--overlay`로 강제할 수 있다. `--dry-run`은 그대로 wrangler에 전달된다.
- 배포 전에 `npm test`(24개)를 돌린다.
- 배포 뒤에는 사이트 파일을 dist와 sha256으로 대조한다(스크래치 `verify.mjs`). Cloudflare Web Analytics가 일부 HTML에 비콘 스크립트를 끼워 넣으므로, 그 태그를 빼고 비교한다.
- Windows에서는 줄 끝이 LF로 고정돼 있다(`.gitattributes`). 이게 없으면 CSS 해시가 달라져 모든 페이지가 바뀐 것으로 잡힌다.

## 구조 메모

- `src/engine/`: 문제 생성(generators), 렌더(render), 배경(backgrounds), 테마.
- `src/site/pages.js`: 페이지 HTML. `src/content/`: 학습지·가이드 정의.
- `src/worker.js`: www 리다이렉트, 보안 헤더, `/csp-report`, overlay.
- `scripts/pins.js`, `chart-pins.js`, `bg-pins.js`: 핀 이미지. Playwright가 필요하다.
