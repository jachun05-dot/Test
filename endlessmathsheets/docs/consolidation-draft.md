# 닮고 얇은 학습지 접기 초안 (2026-12-16, 대표님 결정 전, 실행 안 함)

근거는 `docs/hub-differentiation.md`의 "12-16 카드 2주 비교"에 있다. 생성기 칸을 뺀 36쪽 중 돌아온 쪽은 0이다. 세 쪽(/division/, /addition/, /guides/long-division-steps/)은 카드 판을 다시 읽고도 등록되지 않았다. 사이트 전체 등록은 120에서 103으로 줄었다. 그래서 쪽 모양을 고치기보다 겹치는 쪽 수를 줄이는 쪽으로 간다.

## 기준

1. **정확·거의 정확 중복은 접는다.** 같은 생성기와 같은 설정이고, 문항 수나 학년 이름만 다른 쪽이다.
2. **메뉴로 대체되는 쪽은 접는다.** 목적지 쪽 메뉴에서 같은 설정을 이미 고를 수 있는 쪽이다.
3. **철 지난 계절 하위쪽은 noindex한다.** 쪽은 남겨 핀과 기존 링크가 계속 열리게 하고, 사이트맵에서만 뺀다.
4. **건드리지 않는 것:**
   - N단 곱셈 11쪽. 10/22~11/7 노출 상위였다.
   - 허브·가이드가 생성기나 카드로 쓰는 학습지(`QUICK`의 ws).
   - 다른 생성기를 쓰는 고유 기술 쪽.
   - 등록된 쪽은 1번(정확 중복)일 때만 접는다.
5. 접는 방법은 301이다(목적지 쪽으로). 핀·외부 링크가 끊기지 않고, 신호가 한 쪽으로 모인다. noindex는 3번에만 쓴다.

## 후보 27쪽

표의 "미색인"은 12-16 총괄 판독 목록에 있는지를 뜻한다. "받는 링크"는 dist에서 그 주소로 링크하는 HTML 쪽 수다.

### A. 정확·거의 정확 중복: 7쪽 (301)

| 접는 쪽 | 목적지 | 미색인 | 받는 링크 | 차이 |
|---|---|---|---|---|
| /addition/100-facts-timed-test/ | /addition/single-digit/ | 예 | 7 | a·b 0~10 대 0~9, 100문항 |
| /subtraction/100-facts-timed-test/ | /subtraction/within-20/ | 예 | 7 | 차 10 이하, 100문항 |
| /multiplication/100-facts-timed-test/ | /multiplication/facts-0-10/ | 예 | 12 | 설정 같음, 100문항 |
| /division/100-facts-timed-test/ | /division/facts/ | 예 | 7 | 설정 같음, 100문항 |
| /fractions/mixed-numbers-to-improper-fractions-grade-5/ | /fractions/mixed-numbers-to-improper-fractions/ | 아니오 | 11 | 완전히 같음(level 5) |
| /fractions/mixed-numbers-to-improper-fractions-grade-4/ | 같은 목적지 | 아니오 | 16 | 목적지 Level 메뉴의 Grade 4 |
| /division/divide-multi-digit-by-1-digit/ | /division/long-division-4-digit-by-1-digit/ | 예 | 4 | 2~4자리 섞음 대 4자리 |

- 목적지 4곳(facts류)의 문항 수 선택지에 100(4열×25행 배치)을 더한다. 그래야 "100 facts" 쓰임이 남는다.
- divide-multi-digit는 2·3자리 섞기가 없어진다. 2·3자리는 각각의 쪽이 따로 있다.

### B. 메뉴로 대체되는 시계: 5쪽 (301, 목적지에 Task·Time to the 메뉴가 이미 있다)

| 접는 쪽 | 목적지 | 미색인 | 받는 링크 |
|---|---|---|---|
| /telling-time/half-hour/ | /telling-time/hour/ | 예 | 9 |
| /telling-time/quarter-hour/ | /telling-time/5-minutes/ | 예 | 8 |
| /maths/telling-the-time-oclock-and-half-past/ | /maths/telling-the-time-5-minutes/ | 예 | 4 |
| /maths/telling-the-time-quarter-past-and-quarter-to/ | 같은 목적지 | 예 | 4 |
| /maths/telling-the-time-to-the-minute/ | 같은 목적지 | 예 | 3 |

- 미국 시계 쪽은 6쪽에서 4쪽(hour, 5-minutes, 1-minute, drawing-clock-hands)이 된다.
- 영국 시계 쪽은 4쪽에서 1쪽이 된다.
- 시계 가이드와 /telling-time/ 허브의 단계별 설명 문장이 접는 쪽을 가리키면, 목적지와 메뉴 이름으로 바꾼다.

### C. 자릿수 메뉴가 생기면 접는 쪽: 5쪽 (301, 작은 기능 추가 필요)

| 접는 쪽 | 목적지 | 미색인 | 받는 링크 |
|---|---|---|---|
| /addition/5-digit/ | /addition/4-digit/ | 예 | 5 |
| /maths/column-addition-2-digit/ | /maths/column-addition-3-digit/ | 예 | 22 |
| /maths/column-addition-4-digit/ | 같은 목적지 | 예 | 21 |
| /maths/column-subtraction-2-digit/ | /maths/column-subtraction-3-digit/ | 예 | 11 |
| /maths/column-subtraction-4-digit/ | 같은 목적지 | 예 | 12 |

- 목적지에 "Digits" 메뉴(2·3·4, 덧셈은 4·5)를 더해야 한다. 이건 기능 추가라 대표님 결정 항목에 따로 넣었다.
- 메뉴 없이 접으면 그 자릿수를 고를 길이 없어진다. 메뉴를 만들지 않기로 하면 C는 빼고 22쪽으로 간다.

### D. 계절 하위쪽: 10쪽 (noindex, 사이트맵에서 뺌, 301 안 함)

- 추수감사절: /thanksgiving-math-worksheets/addition/, subtraction/(미색인), 2-digit-addition-and-subtraction/, multiplication/, division/. 지금 적용한다.
- 크리스마스: /christmas-math-worksheets/addition/, subtraction/, 2-digit-addition-and-subtraction/, multiplication/, division/(미색인). 12-26 뒤에 적용한다.
- 설정은 기본 쪽과 같다(예: addition = /addition/within-20/). 다른 점은 문제 안의 계절 그림(themes)뿐이다.
- 301로 보내면 그 그림이 사라지므로 noindex만 한다. 핀과 허브 링크로는 계속 열린다.
- 계절 허브 2쪽(/thanksgiving-math-worksheets/, /christmas-math-worksheets/)은 둔다. 다음 철에 noindex를 다시 뗄지는 그때 정한다.

### 보류: 자료를 보고 정할 것

- N으로 나누기 11쪽(미색인 3: 3·9·12)은 쪽×검색어 3개월 내보내기를 보고 정한다. 노출이 거의 없으면 대표 3쪽(2·5·10) 외 8쪽을 /division/facts/(Divide by 메뉴)로 접는다. 그러면 35쪽이 된다.
- mixed-operations 미색인 3쪽, fractions/subtracting-like-denominators, multiplication/multiples-of-10은 고유 설정이라 이번에는 두었다.

## 숫자로 보면

- 사이트맵: 204에서 177이 된다. A~C 17쪽은 301, D 10쪽은 noindex다.
- 접는 27쪽 중 지금 미색인은 17쪽이고, 등록된 쪽은 10쪽(분수 학년 2, 계절 8)이다.
- 학습지는 144쪽에서 117쪽이 된다(계절 10쪽은 남지만 색인 대상에서 빠진다).

## 접을 때 처리안

1. **쪽 정의:** `worksheets.js`에서 A~C 항목을 지우는 대신 `foldedInto: '/목적지/'`로 표시한다. 빌드는 그 쪽을 만들지 않는다. 사이트맵, 분류 카드, "Make a different sheet", 관련 학습지, 이전·다음 단계 링크는 `WORKSHEETS`에서 만들어지므로 자동으로 빠진다.
2. **301:** `worker.js`에 접은 주소 표를 둔다. `/x/`, `/x`, `/x/index.html` 모두 301로 목적지에 보낸다. 표는 1번의 `foldedInto`에서 빌드 때 만든다(손 표 없음).
3. **손으로 쓴 링크:** guides.js 13줄, pages.js 3줄, years.js·packs.js·pins.js 각 1~2줄, worksheets.js 안의 관련 링크 약 10줄을 목적지로 바꾼다.
   - 빌드 테스트를 하나 더한다. 어느 HTML에도 접은 주소로 가는 href가 0이어야 통과한다.
   - 기존 깨진 링크 검사도 0이어야 한다.
4. **D(noindex):** 쪽 정의에 `noindex: true`를 단다. `<meta name="robots" content="noindex, follow">`를 넣고 사이트맵에서 뺀다. 다른 쪽에서 오는 링크는 그대로 둔다.
5. **목적지 보강:**
   - A: facts 4쪽 문항 수에 100을 더한다.
   - C: Digits 메뉴를 더한다.
   - 목적지 본문(onSheet·tips)에 접은 쪽의 쓰임을 한 문장씩 넣는다. 예: "For a 100-problem timed test, choose 100."
6. **lastmod·IndexNow:** 바뀐 목적지 쪽은 lastmod가 자동으로 갱신된다. IndexNow에는 접은 17주소(301)와 목적지를 함께 보낸다.
7. **Search Console:** 삭제 요청은 하지 않는다(301과 noindex로 충분). 배포 뒤 사이트맵 다시 제출은 총괄이 한다.
8. **핀:** 접은 주소로 가는 기존 핀은 301로 계속 열린다. 새 핀은 `scripts/pins.js`에서 목적지 주소로 만든다.
9. **검사:**
   - 접은 27쪽과 목적지가 실제 사이트에서 301·200인지
   - 사이트맵 177개 모두 200·자기 canonical인지
   - 폰 넘침 0, 테스트 통과
   - 목적지에서 접은 쪽 설정을 메뉴로 다시 고르면 같은 생성기 설정이 되는지(엔진 스냅샷)
10. **되돌리기:** `git revert` 뒤 배포한다. 301은 브라우저 캐시에 남으므로, 되돌릴 가능성이 있으면 처음 2주는 302로 내보내고 그 뒤 301로 바꾸는 안도 있다(대표님 선택).

## 잴 것

- 적용 2주·4주 뒤: 등록 수(103 기준), 크롤링됨-미색인 수(101 기준), 사이트 전체 하루 노출(기준 0~2).
- 목적지 쪽들의 등록 여부와 노출.
- 2주 뒤 등록 비율(등록 ÷ 사이트맵)이 오르지 않으면 B·C 확대와 N으로 나누기 접기는 멈춘다.

## 대표님 결정 항목

1. A·B(12쪽, 301)를 할지
2. C의 자릿수 메뉴를 만들고 5쪽을 더 접을지
3. D(계절 10쪽 noindex)를 할지, 크리스마스는 12-26 뒤로 할지
4. 301을 바로 쓸지, 2주 302 뒤 301로 바꿀지
5. 보류한 N으로 나누기 8쪽은 내보내기 자료를 본 뒤 따로 정한다

## 구현 (2026-12-16, 가지 fold-2026-12-16, 배포 전)

- 대표님 결정: A·B·C 17쪽 301(302 없이), D는 추수감사절 5쪽만 지금 noindex, N으로 나누기는 안 건드림.
- 크리스마스 5쪽은 12-26 뒤 worksheets.js의 OFF_SEASON에 'christmas' 한 단어를 더하면 된다(날짜 조건 없음).
- 사이트맵: 204 → 182(접은 17쪽 빠짐, 추수감사절 5쪽 noindex). 크리스마스까지 하면 177.
- 301 표는 빌드가 FOLDED에서 src/generated-redirects.js로 만든다. 목적지 주소에 메뉴 설정이 붙는다(예: /telling-time/half-hour/ → /telling-time/hour/?step=30).
- 이번에 같이 넣은 것:
  - Digits 메뉴(4-digit 덧셈, 영국 3자리 세로셈 2쪽)
  - facts 4쪽 50·100문항(In a row일 때 한 장)
  - 엔진 모듈 ?v=
  - IndexNow에 없어진 주소 알림
- 측정 때 따로 볼 목적지(12-16 현재 미색인): /multiplication/facts-0-10/, /division/long-division-4-digit-by-1-digit/, /telling-time/5-minutes/.

## 배포 (2026-12-18)

- Version ID 39239adc. 운영 대조:
  - 301은 68건 중 68건이 맞았고, 목적지는 17곳 중 17곳 200
  - 사이트맵 182개 모두 200, 추수감사절 5쪽 noindex
  - IndexNow 95건 전송, 응답 200
- Search Console 사이트맵은 12-18에 재제출했고(총괄), 같은 날 읽혀 성공, 발견 182였다.
  - 직전에 읽은 날은 11-23(203개)이었다. 구글이 25일 동안 사이트맵을 다시 읽지 않았다는 뜻이다. 사이트맵을 크게 바꿀 때는 재제출이 필요하다.
- 측정: 접기 기준 2주(2027-01-01), 4주(2027-01-15).
  - 미색인 목적지 3곳(facts-0-10, long-division-4-digit-by-1-digit, telling-time/5-minutes)은 따로 기록한다.
  - 12-20 재측정은 너무 일러서 하지 않는다.
- 크리스마스 5쪽: 12-26 뒤에 OFF_SEASON에 한 단어를 더한다. 그 전에 총괄에게 먼저 알린다.
