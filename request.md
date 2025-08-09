✅ Claude CLI용 프롬프트 (테스트 시나리오 포함)
역할: 너는 시니어 프론트엔드/엔진 개발자다.
목표: React + PixiJS로 픽셀 퍼펙트 스네이크 게임을 만든다. 브라우저에서 즉시 실행 가능하고, 테스트(수동·자동) 시나리오까지 제공한다.

산출물 요구
완전한 Vite + React + TypeScript 프로젝트 스캐폴드와 동작 코드를 제공한다.

파일 트리와 각 파일의 전체 코드를 별도 코드블록으로 모두 제공한다.

사용자는 npm i && npm run dev만 하면 실행되도록 한다. (Node 20 LTS)

런타임 라이브러리 제한: react, react-dom, pixi.js 만 사용. (라우터/상태관리 등 추가 금지)

테스트용 devDependencies는 허용: vitest (+ 타입/빌드 관련 기본 devDeps)

주석과 README, TESTS 문서는 한국어로 작성한다.

기능/스펙
픽셀/타일 규격

기본 타일 16×16px, 정수배 스케일(×3/×4) 만 허용.

CSS image-rendering: pixelated 및 Pixi 설정으로 블러 0 보장.

내부 논리 해상도(그리드): 40×30 타일(640×480 px) 기본.

렌더링/루프

PixiJS Application으로 단일 캔버스 생성.

고정 틱(step) 루프: 초당 8틱(125ms) 으로 스네이크 이동 처리.

렌더는 rAF(60fps)로 진행하되, 게임 상태 업데이트는 시간 누적자(accumulator) 로 틱 단위만 진행.

창 크기에 맞춰 가장 큰 정수배로 자동 스케일 & 중앙 정렬(레터박스는 검정).

키보드 입력

Arrow / WASD 지원. 즉시 역방향 금지(자살 방지).

Space: 일시정지/재개.

R: 즉시 재시작.

입력은 window/Pixi 레벨에서 수집 → 코어 입력 큐로 전달(React HUD는 표시만).

게임 규칙

시작 길이 3, 이동 시 꼬리 전진.

Food(빨강) 섭취 시 길이 +1, 점수 +1.

벽 또는 자기 몸과 충돌 시 Game Over.

Food는 스네이크 몸이 아닌 빈 타일에만 스폰.

테스트 재현성을 위해 시드 가능한 RNG(간단한 LCG 등) 사용.

HUD (React)

좌상단: 점수, 틱/초, 일시정지 표시.

우하단: 키 가이드(↑↓←→/WASD, Space=Pause, R=Restart).

Pixi 캔버스는 ref로 마운트, HUD는 DOM으로 별도 렌더(월드와 분리).

코드 구조(엔진-의존성 분리)

src/engine/ : 헤드리스 게임 로직(그리드/충돌/스텝/랜덤/이벤트 버스). Pixi·React 비의존.

src/renderer/ : Pixi 어댑터(캔버스 생성, 스케일/픽셀 스냅, 그리드 렌더).

src/App.tsx : React HUD + Pixi 캔버스 호스팅.

목적: React 없이도 Pixi만 또는 다른 렌더러로 교체 가능하도록 코어 분리.

픽셀 스타일

타일/스네이크/먹이 도형(Graphics) 렌더(이미지 에셋 불필요).

1px 경계, 정수 좌표 스냅.

품질/자기검증

TypeScript 오류 0.

새로고침 후 즉시 동작.

리사이즈 시 정수배 스케일 재계산 & 중앙 정렬 유지.

게임 틱(이동)과 렌더 프레임 분리.

테스트/검증 요구 (반드시 포함)
TESTS.md(수동 테스트 시나리오 & 인수 기준)

부팅/렌더: 앱 로드 ≤ 2s, 40×30 그리드 보임, 픽셀 블러 없음(정수배).

이동/입력:

방향키/WASD로 1틱=1타일 이동.

같은 틱 내 여러 키 입력 시 최대 1회 방향 변경만 적용.

반대 방향 입력은 무시(즉시 역주행 금지).

일시정지/재개: Space로 토글, 정지 중에는 이동/점수 변화 없음.

재시작: R 누르면 길이 3, 점수 0, Food 재스폰.

Food 섭취: 점수 +1, 길이 +1. Food는 스네이크 몸과 겹치지 않음.

충돌 처리:

벽 충돌 즉시 Game Over → 입력 무시 상태.

자기 몸 충돌 즉시 Game Over.

리사이즈: 창 크기 변경 시 정수배 스케일 & 중앙 정렬 유지, 블러 없음.

성능: 일반 노트북 크롬에서 렌더 60fps(대략), 틱 8Hz 유지(간헐적 드롭 무관).

접근성: HUD에 키 가이드 표시, 포커스가 HUD 입력 필드에 있지 않은 한 키 입력은 월드가 수신.

자동 테스트(Vitest, devDependency 허용)

src/engine/game.test.ts

초기 상태(길이 3, 방향 기본값) 검증

한 틱 이동 후 머리 위치/꼬리 이동 검증

Food 섭취 시 길이/점수 증가 & 새 Food가 몸과 겹치지 않음

벽 충돌/자기 충돌 시 Game Over 상태 전환

src/engine/input.test.ts

동일 틱 내 복수 입력 → 1회 방향 변경만 허용

역방향 입력 무시 규칙 검증

src/engine/scaling.test.ts

주어진 뷰포트(w×h)에서 최대 정수배 스케일과 중앙 오프셋 계산 함수 검증

테스트 실행: npm run test

테스트는 엔진(헤드리스) 레벨에 집중하고, Pixi/DOM 의존 없음.

README.md에 아래 포함

실행/빌드/테스트 방법

조작키 안내

아키텍처(Engine ↔ Renderer ↔ HUD) 개요

픽셀 퍼펙트/정수배 원리 요약

TESTS.md의 요약 및 링크

출력 형식 예시 (엄수)
아래 예시처럼 파일 경로 주석을 헤더로 달고, 각 파일을 별도 코드블록으로 제공한다.

프로젝트 루트 파일 트리(코드블록, bash 스타일)

package.json

index.html

src/main.tsx

src/App.tsx

src/renderer/pixiApp.ts // Pixi Application 생성/정수배 스케일/픽셀 스냅

src/engine/types.ts // 그리드/방향/이벤트 타입

src/engine/eventBus.ts // 월드↔HUD 통신

src/engine/input.ts // 키 입력 → 방향 큐/검증

src/engine/game.ts // 상태/업데이트 루프/충돌/Food 스폰(시드 RNG)

src/engine/utils.ts // 정수배 스케일/중앙 정렬 계산

src/engine/game.test.ts // Vitest

src/engine/input.test.ts // Vitest

src/engine/scaling.test.ts // Vitest

src/styles.css

README.md

TESTS.md

⚠️ 실제 코드 전체를 제공하고, 주석은 한국어로 핵심을 설명하라. 불필요한 설명 텍스트는 최소화하고 코드 우선으로 답하라.

추가 지시
Pixi 설정: antialias: false, backgroundColor: 0x000000, 캔버스 스타일 imageRendering='pixelated'.

논리좌표(타일) → 픽셀좌표 변환 시 정수 연산만 사용.

입력 처리: 동일 틱 안에서 방향 전환 1회 제한. 역방향은 무시.

리사이즈: resize()에서 정수배 스케일 및 센터 오프셋을 계산해 적용.

상태 이벤트는 배치/디프 방식으로 HUD에 전달(불필요한 리렌더 방지).