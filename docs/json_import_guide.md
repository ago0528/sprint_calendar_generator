# Sprint Calendar JSON Import 가이드 (LLM 생성용)

이 문서는 Sprint Calendar Generator에서 **Import 가능한 JSON**을 LLM이 안정적으로 생성하도록 만드는 기준 문서입니다.

## 1. 최상위 구조

JSON 최상위는 아래 형태여야 합니다.

```json
{
  "version": 1,
  "updatedAt": "2026-02-10T09:00:00.000Z",
  "config": {
    "startMonth": "2026-01",
    "endMonth": "2026-03",
    "title": "2026 Q1 스프린트 일정"
  },
  "events": [
    {
      "id": "evt-001",
      "title": "1차 스프린트",
      "type": "sprint",
      "startDate": "2026-01-06",
      "endDate": "2026-01-17",
      "color": "#10b981"
    }
  ]
}
```

## 2. 필수/선택 필드 규칙

### `config`
- 필수: `title`(string), `startMonth`(string), `endMonth`(string)
- 포맷 권장:
  - `startMonth`, `endMonth`: `YYYY-MM` (예: `2026-03`)

### `events[]`
- 각 이벤트 필수: `id`(string), `title`(string), `type`(string), `startDate`(string)
- 선택: `endDate`(string), `color`(string)
- 포맷 권장:
  - `startDate`, `endDate`: `YYYY-MM-DD`
  - `color`: Hex (`#RRGGBB`)

## 3. `type` 허용값 (강력 권장)

아래 값만 사용하세요.

- `sprint`
- `qa`
- `demo`
- `release`
- `holiday`

참고: 현재 import 검증은 `type`을 문자열로만 검사하지만, UI 렌더링 안전성을 위해 위 5개만 써야 합니다.

## 4. 이벤트 작성 규칙 (LLM용)

- 기간 이벤트(`sprint`, `qa`, `holiday`)는 `startDate` + `endDate`를 모두 넣기
- 단일 시점 이벤트(`demo`, `release`)는 `startDate`만 사용 가능
- `id`는 파일 내에서 유일하게 생성 (`evt-001`, `evt-002` 등)
- 날짜 역전 금지: `endDate >= startDate`
- 캘린더 범위 권장: 모든 이벤트 날짜를 `config.startMonth`~`config.endMonth` 안에 배치

## 5. LLM 출력 포맷 규칙

- 반드시 **순수 JSON만** 출력 (설명 문장, 코드펜스, 주석 금지)
- UTF-8 문자열 사용
- trailing comma 금지
- 숫자/불리언이 아닌 필드는 문자열로 출력

## 6. 복사용 LLM 프롬프트 템플릿

아래 템플릿을 그대로 사용해도 됩니다.

```text
너는 Sprint Calendar import JSON 생성기다.
아래 규칙을 반드시 지켜서 JSON만 출력해라.

[스키마]
최상위: version(number), updatedAt(string), config(object), events(array)
config 필수: title(string), startMonth(YYYY-MM), endMonth(YYYY-MM)
event 필수: id(string), title(string), type(string), startDate(YYYY-MM-DD)
event 선택: endDate(YYYY-MM-DD), color(#RRGGBB)
type 허용값: sprint, qa, demo, release, holiday

[품질 규칙]
- 기간형(sprint/qa/holiday)은 endDate 포함
- release/demo는 startDate만 허용(필요 시 endDate 생략)
- endDate는 startDate보다 빠를 수 없음
- id는 모두 유일
- 설명 없이 순수 JSON만 출력

[요청]
{{여기에 일정 요구사항 입력}}
```

## 7. 최소 유효 예시

```json
{
  "version": 1,
  "updatedAt": "2026-02-10T09:00:00.000Z",
  "config": {
    "startMonth": "2026-02",
    "endMonth": "2026-03",
    "title": "스프린트 일정"
  },
  "events": [
    {
      "id": "evt-001",
      "title": "스프린트 1",
      "type": "sprint",
      "startDate": "2026-02-03",
      "endDate": "2026-02-14"
    },
    {
      "id": "evt-002",
      "title": "v1.0.0 배포",
      "type": "release",
      "startDate": "2026-02-20"
    }
  ]
}
```
