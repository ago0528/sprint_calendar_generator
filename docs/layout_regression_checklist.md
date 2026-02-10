# Layout Regression Checklist

아래 순서로 회귀를 점검합니다.

## 1. 데이터 로드
- `/Users/ago0528/Desktop/files/01_work/01_planning/01_vibecoding/sprint_calendar_generator/docs/sprint_schedule_stress_test.json` 를 Import
- 제목/이벤트 개수가 정상 반영되는지 확인

## 2. 화면 렌더(Export 전)
- 같은 주차에서 기간 이벤트 바가 수직 레인으로 정렬되는지 확인
- 배포/데모가 같은 날짜에 여러 개 있어도 날짜 셀이 깨지지 않는지 확인
- 포인트 이벤트 텍스트가 `+N` 축약으로 표시되는지 확인
- 바 텍스트가 다른 셀 영역을 침범하지 않는지 확인

## 3. 이미지 Export
- PNG 저장 직전/직후 레이아웃 점프가 없는지 확인
- 저장된 PNG에서 월 그리드 줄바꿈/겹침이 없는지 확인
- 저장된 PNG에서 이벤트 텍스트 잘림이 과도하지 않은지 확인

## 4. 드래그 생성/수정
- 빈 날짜 드래그로 일정 생성 가능 여부 확인
- 기존 이벤트 클릭 수정 가능 여부 확인
- 수정 후 레인 재배치가 즉시 반영되는지 확인

## 5. 경계 케이스
- `startDate == endDate` 기간 이벤트가 점처럼 깨지지 않는지 확인
- 월 시작/끝 경계(1일, 말일)에서 라운드 처리(start/end)가 자연스러운지 확인
