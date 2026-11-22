# 학습지 차별화·구조·운영 주체 안 (2026-11-23, 실행 전)

총괄 지시(11/23)의 2~5번에 대한 안이다. 공개, 삭제, noindex, 대량 추가는 하지 않았다.

## 2. 학습지 144종 중 고유 비율이 낮은 20종

측정 방법(스크래치 `uniq.mjs`, `common.mjs`):
- 화면 글에서 메뉴, 머리글, 바닥글을 뺐다.
- 8단어 묶음이 다른 페이지에 하나도 없는 비율을 쟀다.
- 학습지 중앙값은 78%다(11/22 배경 이름을 뺀 뒤 기준).

| 고유 비율 | 단어 수 | 페이지 |
|---|---|---|
| 48% | 279 | /telling-time/quarter-hour/ |
| 49% | 335 | /maths/telling-the-time-quarter-past-and-quarter-to/ |
| 50% | 260 | /telling-time/hour/ |
| 52% | 333 | /maths/telling-the-time-5-minutes/ |
| 52% | 326 | /maths/telling-the-time-to-the-minute/ |
| 54% | 284 | /telling-time/half-hour/ |
| 55% | 342 | /maths/telling-the-time-oclock-and-half-past/ |
| 58% | 274 | /telling-time/5-minutes/ |
| 60% | 290 | /telling-time/1-minute/ |
| 62% | 664 | /addition/2-digit-with-regrouping/ |
| 64% | 336 | /division/long-division-2-digit-by-1-digit/ |
| 66% | 373 | /division/long-division-3-digit-by-1-digit/ |
| 66% | 304 | /telling-time/drawing-clock-hands/ |
| 69% | 471 | /addition/within-5/ |
| 69% | 373 | /division/long-division-4-digit-by-2-digit/ |
| 70% | 403 | /division/long-division-with-remainders/ |
| 71% | 582 | /multiplication/facts-0-12/ |
| 71% | 408 | /division/long-division-4-digit-by-1-digit/ |
| 71% | 351 | /division/long-division-2-digit-divisors/ |
| 71% | 399 | /maths/long-division/ |

### 원인

1. **시계 10쪽(미국 6, 영국 4):** 글이 260~340단어로 가장 짧다.
   - 페이지만의 글이 설명 1줄과 팁 2개뿐이다.
   - 나머지는 생성기 메뉴, 풀이 예시 틀, 관련 카드 5장이다.
   - 영국판은 hreflang으로 미국판과 짝지어져 있어서 중복 자체는 문제가 아니다. 문제는 글이 얇다는 것이다.
2. **긴 나눗셈 7쪽:** 풀이 예시의 문장 틀이 같다.
   - 예: "has no column of its own so it becomes the first digit of the answer"가 9쪽에 그대로 나온다.
   - 관련 카드 8장도 서로 겹친다.
3. **/addition/2-digit-with-regrouping/:** 덧셈 허브의 "바로 쓰는 생성기" 칸이 이 학습지의 생성기를 그대로 품고 있다. 그래서 학습지 제목, 지시문, 메뉴 글을 두 페이지가 나눠 갖는다. 칸 설명(QUICK 표)은 이미 따로 썼다. 허브와 학습지에 생성기를 두는 구조상 생기는 겹침이라 그대로 둔다.
4. **사이트 공통 틀:**
   - 생성기 메뉴 이름(약 40~60단어)은 기능에 꼭 필요해서 뺄 수 없다.
   - 배경 이름 16개는 11/22에 뺐다.
   - 관련 카드 8장(약 40단어)이 형제 페이지끼리 서로 겹친다.

### 고칠 안 (효과 순)

| 안 | 대상 | 작업 | 위험 |
|---|---|---|---|
| A. 시계 10쪽에 흔한 실수 3개와 2분 워밍업 넣기. 11/19~21 곱셈·나눗셈 22쪽과 같은 방식이고, 내용은 그 단계(정시, 30분, 15분, 5분, 1분, 바늘 그리기)에 맞춘 사실만 쓴다. | 10쪽 | 중 | 낮음. 같은 틀을 반복하면 다시 템플릿처럼 보이므로 단계마다 실제로 다른 실수를 쓴다. |
| B. 긴 나눗셈 7쪽의 풀이 예시를 시트마다 다른 경우로 고르기: 몫에 0이 들어가는 경우, 나머지, 두 자리 나누는 수 어림. 문장도 경우에 따라 달라진다. | 7쪽 | 중 | 낮음. 풀이는 이미 계산된 숫자로 그린다. |
| C. 관련 카드를 8장에서 4장으로 줄이고, 바로 앞뒤 단계만 남기기 | 144쪽 | 작음 | 낮음. 내부 링크는 허브와 메뉴가 유지한다. |

- 권장: A를 먼저 하고, B, C는 12/6 /division/ 비교 결과를 보고 한다.
- 지금 공통 틀에서 바로 뺄 수 있는 큰 덩어리는 더 없다.

## 3. 같은 틀로 보이는 변형 페이지를 합칠지, noindex로 돌릴지 (대표님 결정)

숫자:
- 사이트맵 203쪽 중 학습지는 144쪽이다.
- "N단 곱셈" 11쪽과 "N으로 나누기" 11쪽, 합계 22쪽은 사이트맵의 11%다.
  - 이 22쪽은 11/19~21 보강 뒤 고유 비율이 77~80%로, 학습지 중앙값(78%) 수준이다.
  - 7단 787단어 80%, 7로 나누기 726단어 77%.
- 오히려 시계 10쪽(48~60%)과 긴 나눗셈 7쪽(64~71%)이 더 얇다.

| 방법 | 장점 | 단점 |
|---|---|---|
| 1. 그대로 둔다(보강만) | 검색어별 페이지가 유지된다("7 times table worksheet"처럼 표마다 검색어가 따로 있다). 되돌릴 일이 없다. | 개수 자체가 '대량 생성'으로 보일 위험은 남는다. |
| 2. 22쪽을 noindex로 돌린다 | 평가 대상 페이지가 11% 줄어든다. 링크와 사용은 유지된다. | 표별 검색어를 스스로 포기한다. 되돌려도 다시 색인되는 데 몇 주 걸린다. 보강한 직후라 효과를 측정할 기회도 잃는다. |
| 3. 11쪽씩 하나로 합치고 301로 넘긴다(곱셈 표 하나, 나눗셈 표 하나, 표 선택 칩) | 얇아 보이는 페이지가 20쪽 줄어든다. 합친 페이지는 글이 풍부해진다. | 사실상 되돌리기 어렵다. 표별 검색어 순위를 잃을 수 있다. 이미 있는 "Mixed facts" 페이지와 역할이 겹친다. |
| 4. 시계처럼 얇은 묶음만 합친다(미국 6쪽을 3쪽으로) | 가장 얇은 곳을 줄인다. | 시계도 단계별 검색어가 따로 있다("quarter hour"). |

- 권장: 지금은 1이다.
- 근거: 22쪽은 더 이상 얇은 쪽이 아니고, 구글이 순위를 내린 이유가 이 22쪽 때문이라는 증거가 없다.
- 12/6에 페이지별 노출(실적 → 페이지, 10/22~11/7과 11/23~12/5)을 보고 다시 정한다.
  - 22쪽 중 노출이 0이고 "크롤링됨-미생성"인 쪽이 대부분이면 2를 검토한다.
- 3과 4는 되돌리기 어려워서 마지막 수단이다.
- 필요한 자료: 총괄이 Search Console 실적 → 페이지 탭에서 10/22~11/7에 노출이 있던 페이지 목록(상위 50개)을 읽어 주면 판단이 훨씬 정확해진다.

## 4. 운영 주체 한 줄과 About (실명 없이)

현재 About(/about/)에는 이미 "Endless Math Sheets team, a small independent publisher", 연락 메일, 검사 방법, 자금 출처가 있다. 고칠 점이 하나 있다.
- "Teachers and parents told us the same thing again and again"은 사이트가 생긴 지 한 달인 지금 근거를 보여 줄 수 없는 문장이다. 가짜 후기처럼 읽힐 수 있어서 빼거나 "We kept hearing…" 같은 표현 없이 바꾸기를 권한다.
- "team"이 실제와 맞는지(한 명이 운영하는지)는 대표님이 확인할 일이다. 한 명이면 "a one-person independent publisher"가 정확하다.

허브와 학습지 위에 넣을 한 줄 후보(영문, 실명 없음):
1. `Made and checked by Endless Math Sheets, an independent publisher. Every answer key is calculated by the same code that makes the problems. About us →`
2. `An independent site with no sign-up and no paid placements. Each sheet follows a written rule and is tested on Letter and A4 before it goes live. How we make them →`
3. `Questions or a mistake on a sheet? Write to hello@endlessmathsheets.com and we fix it. About Endless Math Sheets →`

- 권장: 1을 허브 머리글 아래에, 3을 학습지 하단 한 줄로.
- 모두 이미 About에 적힌 사실만 쓴다.
- 대표님 결정: 넣을지 여부와 "team" 표현.

## 5. 서버 연결 감시

- 스크래치 `uptime.ps1`를 매일 09:17에 실행한다(이 세션 예약, 7일 뒤 만료되므로 그때 다시 건다).
- 점검 대상: 주요 주소 10개를 구글봇 UA로 3번씩 요청한다(홈, robots, 사이트맵, 허브 3, 학습지, 가이드, www 301, 끝 / 없는 주소 301).
- 실패가 있으면 다시 확인한 뒤 총괄에게 바로 알린다.
- 기록: 스크래치 `uptime.log`.
- 첫 기록(11/23 00:18): 30요청 모두 정상, 응답 0.2~0.7초.

## 11/23 실행 결과 (총괄 결정 반영)

결정 내용:
- 3번은 선택지 1(그대로 두고 보강)로 정했고, 12/6에 다시 본다.
- 10/22~11/7 노출 상위 50개 페이지에 N단과 N으로 나누기 페이지가 여럿 있었다(12단 175, 4단 101). 그래서 noindex나 합치기는 하지 않는다.
- 2번 안 A(시계 10쪽)를 실행했다.
- 4번 About을 고쳤고, 운영 주체 문안 1을 허브 3곳에 넣었다.
- 문안 3(학습지 하단 메일 줄)은 보류했다.
  - MX(Cloudflare Email Routing)와 SPF는 있지만, hello@ 전달 규칙은 배포 토큰 권한(403)으로 확인하지 못했다.
  - 총괄이나 대표님이 대시보드 → Email → Email Routing → Routes에서 hello@ 규칙이 켜져 있는지 확인하면 넣는다.

시계 10쪽:
- 추가한 것: 단계별 흔한 실수 3개, 2분 워밍업, 읽기 페이지에는 "Where the minute hand points" 표.
- 이 표는 30분, 15분, 5분 단계일 때 step 값에서 계산한다.
- 바늘 그리기 페이지는 5분 표와 겹쳐서 표를 넣지 않았다.

| 페이지 | 전 (단어, 고유) | 후 |
|---|---|---|
| /telling-time/hour/ | 260, 50% | 371, 65% |
| /telling-time/half-hour/ | 284, 54% | 439, 60% |
| /telling-time/quarter-hour/ | 279, 48% | 444, 55% |
| /telling-time/5-minutes/ | 274, 58% | 466, 68% |
| /telling-time/1-minute/ | 290, 60% | 404, 70% |
| /telling-time/drawing-clock-hands/ | 304, 66% | 418, 76% |
| /maths/…oclock-and-half-past/ | 342, 55% | 494, 59% |
| /maths/…quarter-past-and-quarter-to/ | 335, 49% | 506, 57% |
| /maths/…5-minutes/ | 333, 52% | 536, 64% |
| /maths/…to-the-minute/ | 326, 52% | 440, 64% |

- 학습지 최저값: 48% → 55%. 중앙값 78%는 그대로다.
- 15분 단계의 미국판과 영국판은 위치 표를 공유해서 아직 낮다. 두 쪽은 hreflang 짝이라 중복으로 문제 되지 않는다.
- 남은 공통 글은 풀이 예시 틀("Read the hour hand first…")이다. B안과 같이 12/6 뒤에 다룬다.
- 점검 결과:
  - 폰 360·390px 203쪽 넘침 0
  - 인쇄 108건 × 2방식 문제 0
  - LCP(/telling-time/5-minutes/) 1,068 → 1,116ms, CLS 0
  - 테스트 36개 통과