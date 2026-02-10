# 📄 [Project Spec] Sprint Calendar Generator

## 1. 프로젝트 개요

- **목적:** 사용자가 희망하는 기간 만큼의 스프린트/배포 일정을 시각화하고, 이를 고화질 PNG로 추출하여 공유할 수 있는 웹 도구.
- **핵심 가치:** 엑셀/피그마 노가다 제거, 직관적인 UI, 링크를 통한 간편한 공유 및 접근성.
- **Target:** 내부 PM, 개발 리드, QA 담당자.

## 2. 기술 스택 (Tech Stack)

- **Framework:** React (Vite) - _빠른 빌드와 가벼운 무게_
- **Language:** TypeScript - _일정 데이터의 복잡성 관리 및 안정성 확보_
- **Styling:** Tailwind CSS - _빠르고 세련된 UI 스타일링, 그리드 레이아웃 최적화_
- **Date Logic:** date-fns - _날짜 계산, 월 이동, 요일 매핑 처리_
- **Image Export:** html2canvas - _DOM 요소를 이미지로 캡처 및 다운로드_
- **Deployment:** Vercel - _Git 연동 자동 배포_

---

## 3. 데이터 모델링 (Data Structure)

TypeScript 인터페이스로 정의하여 데이터의 일관성을 유지합니다.

```typescript
// 일정의 타입 정의
type EventType = "sprint" | "qa" | "demo" | "release" | "holiday";

interface CalendarEvent {
  id: string;
  title: string; // 예: "1차 스프린트", "v14.3.0"
  type: EventType; // 타입에 따라 색상/모양 결정
  startDate: string; // "YYYY-MM-DD"
  endDate?: string; // 기간형일 경우 필수, 단일 시점일 경우 옵션
  color?: string; // 커스텀 색상 (Tailwind class or Hex)
}

interface CalendarConfig {
  startMonth: string; // "YYYY-MM" (기준 월)
  title: string; // 캘린더 상단 제목 (예: "Q1 주요 일정")
}
```

---

## 4. 컴포넌트 아키텍처 (Component Architecture)

앱을 크게 **`EditorPanel` (좌측)**과 **`PreviewCanvas` (우측)**로 나눕니다.

### A. 메인 레이아웃 (`App.tsx`)

- 화면을 좌우 `3:7` 또는 `4:6` 비율로 분할.
- 반응형보다는 **데스크톱 중심**의 생산성 도구로 설계.

### B. 프리뷰 캔버스 (`PreviewCanvas.tsx`)

- **핵심:** 실제 이미지로 저장될 영역입니다. (ID: `#capture-target`)
- **구조:**
- **Header:** 프로젝트 제목 표시.
- **Grid Container:** 3개의 `MonthGrid` 컴포넌트를 가로로 배치.

- **스타일링 포인트:**
- 업로드한 이미지처럼 깔끔한 `border`, 파스텔톤 배경.
- 일요일(빨강), 토요일(파랑/회색) 텍스트 색상 자동 처리.

### C. 월별 그리드 (`MonthGrid.tsx`)

- `date-fns`를 사용하여 해당 월의 날짜를 7열(일~토) 그리드로 렌더링.
- **DayCell 컴포넌트:**
- 각 날짜 칸.
- **로직:** `startDate`와 `endDate` 사이에 현재 날짜가 포함되면 배경색 렌더링.
- **Layering:**
- Layer 1: 날짜 숫자 (z-index: 10)
- Layer 2: 배경색 블록 (Sprint/QA) - _시작일엔 `rounded-l`, 종료일엔 `rounded-r` 적용_
- Layer 3: 마커 (배포일) - _날짜 숫자에 동그라미 border 적용_
- Layer 4: 텍스트 라벨 - _시작일 셀 위에 `absolute`로 띄우거나, 기간 중앙에 배치_

### D. 에디터 패널 (`EditorPanel.tsx`)

- **기준 월 설정:** `<input type="month">`
- **일정 관리 (CRUD):**
- 일정 추가 버튼.
- 리스트 형태로 현재 등록된 일정 표시 (삭제/수정 버튼 포함).
- 입력 폼: 제목, 시작일, 종료일, 타입(스프린트/QA/배포) 선택.

- **내보내기 버튼:** "이미지로 저장" 버튼 (클릭 시 `html2canvas` 트리거).

---

## 5. 단계별 구현 계획 (Step-by-Step Implementation)

Anti Gravity(또는 AI 코딩 툴)에게 아래 순서대로 지시하면 효율적입니다.

### Step 1: 프로젝트 셋업 및 기본 그리드

1. Vite + React + TS + Tailwind 설치.
2. `date-fns` 설치.
3. 기준 월(`startMonth`)을 입력받아 **연속된 3개월의 달력**을 그리는 기본 로직 구현. (CSS Grid 활용)

### Step 2: 이벤트 렌더링 로직 (핵심)

1. 더미 데이터(JSON)를 만들어서 State에 주입.
2. **기간형 이벤트(스프린트/QA):** 시작일~종료일 구간의 셀 배경색 변경 로직 구현.

- _Detail:_ 시작일과 종료일이 주말을 포함할 때의 처리가 중요 (이미지처럼 주말 칸에도 색이 칠해져야 함).

3. **점형 이벤트(배포):** 특정 날짜에 동그라미 테두리(Badge) 표시 로직 구현.

### Step 3: 에디터 패널 연동

1. 좌측 사이드바 생성.
2. Form을 통해 State(`events` 배열)를 업데이트하도록 연결.
3. 일정 삭제 기능 추가.

### Step 4: 스타일 폴리싱 (참고 이미지 모사)

1. 전월/익월 날짜는 회색 처리 또는 숨김 처리 (이미지처럼 깔끔하게).
2. 스프린트(초록), QA(파랑), 검증(빨강 텍스트) 등 컬러 프리셋 적용.
3. 상단 요일 헤더 디자인 (Su, Mo, Tu...).

### Step 5: 이미지 내보내기 및 배포

1. `html2canvas` 함수 작성.
2. 버튼 클릭 시 `#capture-target` 영역을 PNG로 다운로드.
3. Vercel 배포 설정.

---

## 6. (Bonus) AI에게 줄 프롬프트 예시

Anti Gravity를 사용하여 개발하실 때, 아래 프롬프트를 입력하면 초기 코드를 아주 정확하게 잡아줄 것입니다.

```markdown
Role: Senior Frontend Developer
Tech Stack: React, TypeScript, Tailwind CSS, date-fns, html2canvas
Context:
I am building an internal tool called 'Anti Gravity'. It generates a sprint calendar image.
The user interface is split into a Sidebar (controls) and a Preview Area (calendar).

Requirements:

1. Create a layout showing 3 consecutive months horizontally.
2. Use CSS Grid for the calendar structure.
3. Define a data structure for events: { title, startDate, endDate, type: 'sprint' | 'qa' | 'release' }.
4. 'sprint' and 'qa' types render a background color across the date range.
5. 'release' type renders a circle around the date number.
6. Provide a button to export the Preview Area as a PNG using html2canvas.
7. Style it to look like a modern, clean productivity tool (similar to Notion or Linear).

Let's start by setting up the project structure and the Calendar Grid component.
```
