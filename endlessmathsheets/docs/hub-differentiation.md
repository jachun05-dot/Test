# 허브 차별화 시험 (2026-11-22 시작)

/division/ 허브 하나에만 먼저 적용하고, 2주 뒤(2026-12-06) 다른 허브와 비교해 나머지 허브에 넓힐지 정한다.

## 왜

- 구글 노출이 11/8~9에 거의 0이 됐다. 배포 이력, 크롤 응답, 색인 수를 보면 접속이 막힌 게 아니라 사이트 전체 순위가 내려간 것이다(HANDOFF 6번 참고).
- 허브 3개(/division/, /addition/, /fractions/)는 URL 검사 결과 "크롤링됨 - 현재 색인이 생성되지 않음"이다. 기술 문제는 없다.
- 측정(8단어 묶음이 다른 페이지에 없는 비율): division 61%로 허브 중 낮다.
- 허브에 미리보기 그림, 표준 코드, 운영 주체 줄이 없다.
- 배경 선택지 16개의 이름이 모든 생성기 페이지에 똑같이 글로 들어 있었다.

## 바꾼 것

1. **(사이트 전체) 배경 선택지 이름을 HTML에서 뺐다.**
   - HTML에는 "None"만 있고, app.js가 생성기를 시작할 때 계절별 묶음을 그대로 채운다.
   - 화면, 기능, 인쇄는 그대로다.
   - 검사(스크래치 `pw/bgmenu.mjs`): 4개 페이지에서 선택지, 묶음, 영국식 철자, ?bg= 복원, 고르면 링크와 그림 반영. 변경 전후 모두 문제 0.
2. **(/division/만) 카드에 표준 코드와 한 줄 설명을 넣었다.**
   - 한 줄은 `categories.js`의 `divisionCardNote`가 학습지 설정값(params)에서 만든다. 손으로 쓴 사실은 없다.
   - 21장 모두 문구가 다르다(테스트로 확인).
3. **(/division/만) "가르치는 순서" 3문단을 이 도구로 수업하는 순서로 바꿨다.**
   - 메뉴 이름("Answers up to", "In order first", "Divide by"), 시트 코드 재사용, 카드 순서를 실제 기능에 맞춰 썼다.
4. **(/division/만) FAQ를 도구 사양 질문으로 바꿨다(개수 3 유지).**
   - 질문: 나머지 없는 시트, 정답지에 풀이가 나오는지, 같은 시트를 다시 인쇄하는 방법.

보류:
- 5. 미리보기 그림
- 6. 운영 주체 줄(실명·사업자 정보가 걸려 대표님 결정)

## 전후 숫자 (로컬 빌드, 같은 측정 스크립트)

| 항목 | 전 | 후 |
|---|---|---|
| /division/ 본문 단어 | 699 | 1,022 |
| /division/ 고유 비율 | 61% | 94% |
| /addition/ 고유 비율 (본문은 그대로, 배경 이름만 빠짐) | 76% | 83% |
| /fractions/ 고유 비율 (같음) | 72% | 79% |
| 허브 중앙값 | 77% | 84% |
| 학습지 중앙값 | 70% | 78% |
| /division/ LCP (폰, CPU 4배 느림) | 1,056 ms | 1,096 ms |
| CLS (측정 6쪽) | 0 | 0 |
| TBT /division/ | 143 ms | 154 ms |
| 폰 360·390px 넘침 | 0 | 0 |
| 인쇄 검사 108건 × 2방식 | 0 문제 | 0 문제 |
| 테스트 | 33 통과 | 34 통과 |

- 고유 비율: 8단어 묶음 기준이고, 메뉴·머리글·바닥글은 뺐다(스크래치 `uniq.mjs`).
- addition·fractions는 2~4번을 적용하지 않아서 대조군이 된다. 다만 1번(배경 이름 빼기)은 공통이라 두 허브 숫자도 조금 올랐다.

## 2026-12-06 비교 (2주 뒤)

Search Console(도메인 속성):
1. **URL 검사:** /division/, /addition/, /fractions/ 각각의 상태와 마지막 크롤링 날짜를 본다. /division/만 "색인 생성됨"으로 바뀌었는지 확인한다.
2. **색인 생성 → 페이지:** 색인 수(11/16 기준 130)와 "크롤링됨-미생성"(69)을 적는다.
3. **실적:** 페이지 필터로 /division/과 /addition/의 11/23~12/5 노출을 비교한다.

판단:
- /division/만 좋아지면 addition, fractions 순서로 2~4번을 넓힌다.
- 셋 다 그대로면 12/20에 한 번 더 잰다. 그 사이 다른 허브에는 넓히지 않는다.

## 색인 요청 기록

- 총괄이 Search Console에서 누르고, 그 결과를 여기에 적는다.
- 하루 한도는 8개다(11/23 확인).
- 이미 등록된 주소는 누르지 않는다.
- 순서는 HANDOFF가 아니라 11/23 수학선생 목록을 따른다: telling-time → 3자리×3자리 곱셈 → …

| 요청일 | 주소 | 검사 상태 | 마지막 크롤링 | 누름 |
|---|---|---|---|---|
| 11-23 | /division/ | 크롤링됨-미생성 | 11-22 13:45 (차별화 배포 전) | 요청 |
| 11-23 | /addition/ | 크롤링됨-미생성 | 11-22 13:46 | 요청 |
| 11-23 | /fractions/ | 크롤링됨-미생성 | 11-22 13:47 | 요청 |
| 11-23 | /decimals/ | 미등록 | 11-09 14:46 | 요청 |
| 11-23 | /subtraction/ | 미등록 | 11-18 23:04 | 요청 |
| 11-23 | /multiplication/ | 미등록 | 11-05 00:15 | 요청 |
| 11-23 | / | 등록되어 있음 | — | 안 누름 |
| 11-23 | /5th-grade-math-worksheets/ | 미등록 | 11-18 23:05 | 요청 |
| 11-23 | /order-of-operations/ | 미등록 | 11-07 07:41 | 요청 |
| 11-23 낮 | sitemap.xml 재제출(대표님 허락) | "사이트맵이 제출됨" | 마지막 읽기 11-07 → 재제출 | 발견된 페이지 200 → 203 |
| 11-24 | /multiplication/3-digit-by-3-digit/ | 크롤링됨-미생성 | — | 요청 ("색인 생성 요청됨" 확인) |
| 11-24 | /telling-time/ | 크롤링됨-미생성 | 11-18 23:05 | 눌렀으나 곧바로 "할당량 초과" — 11-25에 요청됐는지 다시 확인 |

| 11-25 | /telling-time/ (재확인) | 미등록 | 11-24 10:18 (요청 뒤 다시 크롤링) | 요청은 먹힘, 대기 |
| 11-25 | /division/long-division-4-digit-by-1-digit/ | 크롤링됨-미생성 | 11-19 | 요청 |
| 11-25 | /decimals/decimal-place-value/ | 크롤링됨-미생성 | 11-10 | 요청 |
| 11-25 | /fractions/adding-unlike-denominators/ | 크롤링됨-미생성 | 11-05 | 요청 |
| 11-25 | /decimals/adding-and-subtracting-decimals/ | 크롤링됨-미생성 | 11-21 | 요청 |
| 11-25 | /subtraction/3-digit-with-regrouping/ | 크롤링됨-미생성 | 11-06 | 요청 |
| 11-25 | /4th-grade-math-worksheets/ | 크롤링됨-미생성 | 11-18 | 요청 |
| 11-25 | /integers/ | 크롤링됨-미생성 | 11-09 | 요청 |
| 11-25 | /guides/long-division-steps/ | 크롤링됨-미생성 | 11-18 | 요청 |
| 11-25 | /multiplication/12-times-table/, /fractions/simplifying-fractions/, /multiplication/4-times-table/, /fractions/multiplying-fractions/, /multiplication/multiples-of-10/, /rounding/mixed-places/, /fractions/equivalent-fractions/ | 등록되어 있음 | — | 안 누름 (7건) |

- 11-24: 2건에서 할당량 초과로 멈췄다. 한도는 날짜가 아니라 최근 24시간 기준으로 보인다(11-23 오후 8건이 걸림).
- 11-25: 8건 요청(모두 접수 확인), 이미 등록된 7건은 건너뜀.
- 11-25 남은 목록: /division/long-division-3-digit-by-1-digit/ 부터 /division/dividing-by-3/ 까지 14개(11-26에 이어 누름).

| 요청일 | 주소 | 검사 상태 | 마지막 크롤링 | 누름 |
|---|---|---|---|---|
| 11-26 | /division/long-division-3-digit-by-1-digit/ | 크롤링됨-미생성 | 11-04 | 요청 (접수 확인) |
| 11-26 | /multiplication/100-facts-timed-test/ | 크롤링됨-미생성 | 11-10 | 눌렀으나 접수 문구 미확인(도구 응답 끊김) — 11-27 재확인 |
| 11-26 | /fractions/comparing-fractions/ | 크롤링됨-미생성 | 10-23 | 눌렀으나 접수 문구 미확인(도구 응답 끊김) — 11-27 재확인 |
| 11-26 | /guides/addition-with-regrouping/ | 크롤링됨-미생성 | 11-18 | 요청 (접수 확인) |
| 11-26 | /guides/equivalent-fractions/ | 크롤링됨-미생성 | 11-03 | 요청 (접수 확인) |
| 11-26 | /multiplication/2-digit-by-1-digit/ | 크롤링됨-미생성 | 10-31 | 요청 (접수 확인) |
| 11-26 | /rounding/nearest-10/ | 크롤링됨-미생성 | 11-09 | 요청 (접수 확인) |
| 11-26 | /telling-time/quarter-hour/ | 크롤링됨-미생성 | 11-22 | 요청 (접수 확인) |
| 11-26 | /multiplication/3-times-table/, /multiplication/2-times-table/, /division/long-division-4-digit-by-2-digit/, /fractions/mixed-numbers-to-improper-fractions/, /rounding/nearest-100/ | 등록되어 있음 | — | 안 누름 (5건) |

- 11-26: 8건 누름(접수 확인 6, 미확인 2), 이미 등록된 5건은 건너뜀.
- 남은 1개: /division/dividing-by-3/ (미등록, 마지막 크롤링 10-23). 11-27에 요청하고, 미확인 2건도 그때 다시 본다.

| 11-27 | /division/dividing-by-3/ | 크롤링됨-미생성 | 10-23 | 요청 (접수 확인) — 목록 끝, 매일 요청 cron 삭제 |

### 11-27 목록 31개 다시 검사

- 등록됨 12: 12-times-table, simplifying-fractions, 4-times-table, multiplying-fractions, multiples-of-10, rounding/mixed-places, fractions/equivalent-fractions, 3-times-table, 2-times-table, long-division-4-digit-by-2-digit, mixed-numbers-to-improper-fractions, rounding/nearest-100
- 미등록 19: 아래 "미등록 19쪽" 표. 미확인이던 100-facts, comparing-fractions도 11-26에 다시 크롤링됐다(요청은 들어감).
- 요청하면 그날 10시대에 다시 크롤링해 가지만 결과는 "크롤링됨-미생성" 그대로다. 방문이 아니라 내용 판정 문제다.

### 미등록 19쪽 (차별화 1순위)

| 주소 | 마지막 크롤링 | 고친 날 | 고친 것 | 재요청 |
|---|---|---|---|---|
| /telling-time/ | 11-24 | — | 안 고침(허브, 메뉴·바닥글에서 이미 모든 쪽이 링크) | |
| /multiplication/3-digit-by-3-digit/ | 11-24 | 11-27 | 받는 본문 링크 6 → 8 | 11-27 요청됨 |
| /decimals/decimal-place-value/ | 11-25 | 11-27 | 9 → 10 (큰 수 비교 쪽에서) | 11-28 요청됨 |
| /fractions/adding-unlike-denominators/ | 11-25 | 11-27 | 6 → 10 | 11-27 요청됨 |
| /division/long-division-4-digit-by-1-digit/ | 11-25 | 11-27 | 5 → 9 | 11-27 요청됨 |
| /subtraction/3-digit-with-regrouping/ | 11-25 | 11-27 | 13 → 15 | 11-27 요청됨 |
| /decimals/adding-and-subtracting-decimals/ | 11-25 | — | 11 그대로(소수 형제 쪽이 이미 모두 링크, 다른 분류 짝은 Codex가 억지라 해서 뺌) | |
| /integers/ | 11-25 | — | 안 고침(허브) | |
| /guides/long-division-steps/ | 11-25 | — | 안 고침(가이드, 관련 학습지에서 이미 링크) | |
| /4th-grade-math-worksheets/ | 11-25 | — | 안 고침(학년 허브, 바닥글에서 모든 쪽이 링크) | |
| /division/long-division-3-digit-by-1-digit/ | 11-26 | 11-27 | 6 → 10 | 11-27 요청됨 |
| /multiplication/100-facts-timed-test/ | 11-26 | 11-27 | 8 → 12 | 11-27 요청됨 |
| /fractions/comparing-fractions/ | 11-26 | — | 18 그대로(형제 쪽이 이미 카드로 링크) | |
| /guides/addition-with-regrouping/ | 11-26 | — | 안 고침(가이드) | |
| /guides/equivalent-fractions/ | 11-26 | — | 안 고침(가이드) | |
| /multiplication/2-digit-by-1-digit/ | 11-26 | 11-27 | 5 → 9 | 11-27 요청됨 |
| /rounding/nearest-10/ | 11-26 | 11-27 | 7 → 8 (3자리 수 비교 쪽에서) | 11-28 요청됨 |
| /telling-time/quarter-hour/ | 11-26 | — | 8 그대로(시계 형제 쪽이 이미 모두 링크) | |
| /division/dividing-by-3/ | 11-27 요청 | 11-27 | 23 → 24 (3단 쪽에서) | 11-28 저녁 요청됨 |

#### 11-27 고친 것: "Step before / Next step" 한 줄 (대표님 결정 (나))

- 배포: 2026-11-27 10:49 KST, Worker 버전 0b8f4848. 코드 커밋 848f771.
- 관련 카드 8장은 그대로 두고, 카드 아래에 글 링크 한 줄을 더했다.
  - 같은 분류에서 가르치는 순서로 앞뒤 3칸 안에 있는 쪽에 넣었다. 이미 카드로 보이면 넣지 않는다.
  - 다른 분류의 선수 단계 3쌍을 더했다: 3단 → 3으로 나누기, 큰 수 비교 → 소수 자릿값, 3자리 수 비교 → 10의 자리 반올림.
- 바뀐 쪽 25개(lastmod 갱신, IndexNow 25건 전송).
- 자동 검사:
  - 203쪽 모두 받는 링크가 줄어든 쪽 0개.
  - 카드 수가 바뀐 쪽 0개.
  - 폰 넘침 0.
  - 테스트 37 통과.
  - 속도(폰, CPU 4배 느림)는 전후 같은 범위다. 예를 들어 /division/ LCP 1,092 → 1,092 ms, TBT 144 → 143 ms.
- Codex 검토 1회:
  - 정확성·카드 보존·SEO 위험은 문제 없음.
  - 덧셈 5자리·뺄셈 4자리 → 소수 덧셈뺄셈 짝은 억지라는 지적이 있어서 뺐다.
- 학습지 13쪽 중 10쪽이 늘었다. 허브 3·가이드 3은 바꾸지 않았다. 이미 메뉴·바닥글·관련 학습지에서 링크하고 있어서다.
- 12/6에 변화가 없으면 링크 방식이 아니라 "닮은 쪽 합치기"를 검토한다.
- 11-27 재요청 7건은 누르기 전 모두 미등록이었고, 7건 모두 "색인 생성 요청됨"을 확인했다. 남은 3건은 11-28에 누른다.
- 11-28 재요청(총괄): 2건 요청됨. /decimals/decimal-place-value/와 /rounding/nearest-10/이고, 둘 다 누르기 전 미등록이었다. 3건은 하루 한도를 넘어 미뤘다. /division/dividing-by-3/(미등록 확인만), /decimals/dividing-decimals-by-whole-numbers/, /guides/multiplying-and-dividing-fractions/이고, 11-28 저녁에 총괄이 다시 넣는다.
- 11-28 저녁(총괄): 3건 요청됨. /division/dividing-by-3/, /guides/multiplying-and-dividing-fractions/, /winter-break-math-review/(새 쪽, 미등록이라 함께)이다. /decimals/dividing-decimals-by-whole-numbers/는 이미 등록돼 있어 요청하지 않았다. 11-28 합계 5건(아침 2 + 저녁 3).
- "3-digit by 3-digit" 검색어로 노출된 쪽은 /multiplication/3-digit-by-3-digit/ 하나뿐이다(최근 28일 노출 13, 평균 12.5위). 기간 안에 한때 등록됐다가 빠진 것으로 보인다.

12/6 비교 때 이 19쪽 중 등록된 수를 같이 센다.

### 등록 12쪽 vs 미등록 19쪽 비교 (11-27, 로컬 빌드, 스크래치 `cmp19.mjs`)

| 항목 (중앙값) | 등록 12 | 미등록 19 |
|---|---|---|
| 본문 단어 | 495 | 532 |
| 고유 비율(8단어 묶음) | 77% | 79% |
| 가장 가까운 한 쪽과 겹침 | 20% | 17% |
| 나가는 내부 링크 | 23 | 23 |
| 받는 내부 링크(본문, 메뉴 제외) | 20 | 8 |
| 설명문이 가장 닮은 쪽과 겹침(단어) | 75% | 68% |
| 본문 속 식 개수 | 19 | 22 |

- 쪽 안의 글 양·고유성·겹침은 두 묶음이 같다. 가이드 3쪽은 1,262~1,596단어, 고유 85~89%인데도 미등록이다.
- 갈리는 숫자는 받는 내부 링크뿐이다. 다만 등록 12쪽 중 4쪽(12단, 분수 곱셈, 10의 배수, 4자리÷2자리)은 4~5개뿐이라 이것만으로 설명되지 않는다.
- 제목·설명 길이, 구조화 데이터 종류, 영국판 짝 유무도 차이가 없다.

- 허브 3개는 같은 날(11-23) 요청했다. 그래서 12/6 비교에서 요청 시점 차이는 변수가 아니다.
- /division/의 차별화 배포(11-22 14:19 KST, Worker 버전 기록 05:19Z)는 마지막 크롤링(11-22 13:45) 뒤다. 요청 뒤 다시 크롤링하면 새 판을 처음 보게 된다.
- 허브 3곳의 운영 주체 줄은 11-23 00:36 KST에 배포했다. 세 허브가 같은 조건이다.

## 11-27 검색 결과 문구 배포 (대표님 승인)

- 배포 2026-11-27 KST, Worker 8bb0e380, 코드 233cfe1(claude/seo-titles를 fast-forward). 바뀐 파일 112쪽, IndexNow 112건(200).
- 설명문 잘림 수정 111쪽: 160자 안 마지막 온전한 문장에서 끊는다. 앞머리가 길면 짧은 앞머리로 바꿔 본문 설명을 남긴다.
- 제목 1개: /decimals/dividing-decimals-by-whole-numbers/ → "Dividing Decimals by 1-Digit Whole Numbers Worksheets".
- 분수 가이드 본문 맨 앞에 곱셈·나눗셈 규칙 요약 두 문장. 정수 가이드 설명문 162→152자("plus free worksheets").
- 5자리 덧셈 "With Regrouping"은 뺐다(무작위 문제의 약 4%는 받아올림 없음).
- 운영 확인: 5쪽 모두 200, title·설명문이 빌드와 같음. 360·390px 가로 넘침 0. 응답 400~740ms(첫 요청 캐시 전 포함).
- 색인 재요청 대상: 제목이 바뀐 소수 쪽, 첫머리가 바뀐 분수 가이드. 11-28 저녁 결과: 분수 가이드는 요청됨, 소수 쪽은 이미 등록돼 요청 불필요.

## 11-27 겨울방학 복습 묶음·한 장 안내 배포 (대표님 승인)

- 배포 2026-11-27 KST, Worker b6d69619, 코드 5208652(claude/winter-pack를 fast-forward). IndexNow 20건(200).
- 새 쪽: /winter-break-math-review/ (1~6학년 PDF 6개, 각 22쪽). 한 장 안내 PDF 2개(/packs/fraction-rules.pdf, /packs/integer-sign-rules.pdf).
- 바뀐 쪽: 첫 화면·크리스마스 허브(묶음 안내 한 줄), 분수 가이드 2개·정수 가이드(PDF 링크), 정수 가이드(0 규칙 네 문장, 수정일 11-27).
- 운영 확인: 받는 쪽·PDF 8개 모두 200, PDF는 application/pdf로 바로 받아짐(가입·이동 없음). 사이트맵에 새 쪽 들어감. 360·390px 가로 넘침 0. 응답 250~640ms(PDF 포함), 폰 로드 0.2~1.4초.
- 사이트 안으로 들어오는 링크: 첫 화면, 크리스마스 허브, 날짜별 학습지 링크는 받는 쪽에서 나감.
## 12-02 생성기 칸 빼기·숫자 0 글꼴·Year 교육과정 배포 (대표님 결정)

- 배포 2026-12-02 KST, Worker 8b56b30a, 코드 22ce4df(claude/hub-maker-off를 fast-forward). IndexNow 42건(200).
- 근거: Search Console(12-02)에서 생성기 칸이 있는 허브·가이드 40쪽 중 36쪽이 "크롤링됨-미색인", 생성기 칸이 없는 13쪽 중에서는 1쪽뿐이었다.
- 바뀐 것:
  - 허브 19쪽과 가이드 17편: 생성기 칸 대신 견본 그림, 한 줄 설명, 문제지 링크만 있는 카드.
  - 가이드 4편(bus-stop, integers, number-bonds, order-of-operations)은 생성기를 유지한다(구글 등록, Bing 유입, 비교 기준).
  - 본문 숫자: Lexend(보통 350, 굵게 600, 95%)로 바꿔 보통 0이 나온다.
  - 한 장 안내 PDF 2개와 겨울방학 PDF 6개를 Lexend로 다시 뽑았다.
  - Year 1~6 쪽: 교육과정 인용 16개(OGL v3.0)와 그것을 연습하는 문제지 링크.
- 운영 확인:
  - 4쪽 200. 카드·생성기·인용이 예상대로 나온다.
  - PDF 3개와 그림 1개가 저장소 파일과 같다(해시 일치).
  - 360·390px 가로 넘침 0. 폰 로드 0.4~1.3초.
- 되돌리기: `git revert 22ce4df 35a824a` 뒤 deploy.ps1로 배포한다. 또는 Cloudflare에서 이전 Worker 버전으로 되돌린다.
- 2주 뒤(12-16 무렵) 36쪽 중 등록된 수를 센다. 생성기를 유지한 가이드 4편이 등록을 유지하는지도 함께 본다.
- 색인 재요청(총괄): 12-02에 1~8번 요청됨. /christmas-math-worksheets/, /telling-time/, /6th-grade-math-worksheets/, /decimals/, /guides/column-addition-and-subtraction/, /guides/addition-facts-strategies/, /addition/, /integers/이다. 9~36번은 매일 저녁 8쪽씩 넣는다(대기 목록 C:\ai-team\math-index-queue.txt). 12-16에 등록 수를 센다.
- 색인 재요청 끝(총괄, 12-06): 36쪽 모두 "색인 생성 요청됨"으로 접수됐다. 날짜별로는 12-02 10쪽(8+2), 12-03 8쪽, 12-04 8쪽, 12-05 8쪽, 12-06 2쪽이다. 요청할 때 이미 등록돼 있던 쪽은 0이었다. 저녁 예약은 지웠다. 12-16 효과 확인 때 총괄이 36쪽 상태를 다시 읽어 넘긴다.


## 12-04 생성기 A·B판 배포 (대표님 결정)

- 배포 2026-12-04 KST, Worker ed848e08, 코드 a81c549(claude/ab-versions). IndexNow 0건(본문 변경 없음).
- 바뀐 것: 생성기에 "Two versions (A and B)" 상자(app.js가 넣음). 인쇄 순서 A, B, A 정답, B 정답. 쪽마다 A/B 글자와 바닥글 Version 표시. 링크 ?v=2.
- 쪽 HTML은 그대로다: 배포 전후 운영 204쪽을 dist와 비교(?v= 해시·분석 스크립트 제외) 차이 0. 12-16 측정에 영향 없음.
- 운영 확인: 2종(2자리 덧셈 받아올림, 2자리×2자리)에서 두 판 4쪽, B가 A와 겹치는 문제 0, ?v=2 링크로 다시 열면 같음, 예전 ?s= 링크는 한 장 그대로. 묶음 PDF 8개 해시가 저장소와 같다.
- 되돌리기: `git revert a81c549` 뒤 deploy.ps1로 배포한다. 또는 Cloudflare에서 이전 Worker 버전으로 되돌린다.

## 12-06 비교 결과 (총괄 Search Console 판독)

- URL 검사: /division/(마지막 크롤링 12-02), /addition/(12-02), /fractions/(12-03) 셋 다 크롤링됨-미색인. 11/23~12/5 노출은 셋 다 0이다. 그래서 division을 먼저 넓힐지는 판단할 수 없다.
- 색인 보고서(최종 업데이트 11-30): 등록 120, 미등록 217(크롤링됨 84, 대체 98, 리디렉션 31, 발견됨 4). 같은 기간 사이트 전체 노출은 12, 클릭은 0이다.
- 12-02 이후 허브 19쪽 모두 카드로 바뀌어 대조군이 없어졌다. 다음 판단은 12-16 카드 효과로 하고, 기준선은 하루 노출 0~2로 잡는다.
- 노출 급락(10-29 약 500→140, 11-08 23, 11-09 이후 0~2) 원인 조사를 총괄에게 보고했다.
  - 기술 차단 흔적은 없다. noindex·robots·canonical 변경이 없고, 11-05 07:00부터 11-09 23:30까지 배포도 없었다.
  - 가장 유력한 추정: 10-31~11-01 대량 추가(가이드 24편, 학습지 144쪽 풀이 예시) 뒤 사이트 단위로 재평가된 것이다.
  - 구글 11월 코어 업데이트(11-10~11-24)는 급락보다 뒤에 시작했다.

## 12-11 중간 수치 (총괄 Search Console 판독, 참고용)

- 최근 28일(11-11~12-08, 전 세계): 노출 20, 클릭 0, 평균 순위 48.9. 11-27에 본 1,860·30·27.4는 기간이 달랐던 것으로 보인다.
- 최근 14일(11-25~12-08): 노출 16, 클릭 0, 평균 순위 50.9. 날짜별로 하루 0~2라서 12-02 기준선과 같다. 아직 회복 신호는 없다.
- 동결(본문 변경·푸시 금지)은 12-16까지 유지한다. 12-16에 36쪽 색인 상태와 함께 다시 본다.