# 픽셀 퍼펙트 스네이크 게임

React + PixiJS로 구현한 픽셀 퍼펙트 스네이크 게임입니다.

![Snake Game Screenshot](./screenshot.png)

## 실행 방법

```bash
# 의존성 설치
npm install

# 개발 서버 실행
npm run dev

# 프로덕션 빌드
npm run build

# 테스트 실행
npm run test
```

## 조작 방법

- **↑↓←→ / WASD**: 이동
- **Space**: 일시정지/재개
- **R**: 재시작

## 아키텍처

### 구조 개요

```
┌─────────────┐
│   React UI  │  (HUD, 점수, 상태 표시)
└──────┬──────┘
       │ EventBus
┌──────▼──────┐
│ Game Engine │  (헤드리스 게임 로직)
└──────┬──────┘
       │
┌──────▼──────┐
│PixiJS      │  (캔버스 렌더링)
│ Renderer    │
└─────────────┘
```

### 주요 컴포넌트

- **Engine** (`src/engine/`): Pixi/React 독립적인 순수 게임 로직
  - `game.ts`: 게임 상태 관리, 충돌 검사, 틱 루프
  - `input.ts`: 키보드 입력 처리, 방향 큐 관리
  - `eventBus.ts`: 컴포넌트 간 통신
  - `types.ts`: 타입 정의

- **Renderer** (`src/renderer/`): PixiJS 렌더링 어댑터
  - `pixiApp.ts`: 캔버스 생성, 스케일링, 그래픽 렌더링

- **UI** (`src/App.tsx`): React HUD 및 게임 호스팅

## 픽셀 퍼펙트 구현

### 정수배 스케일링
- 기본 타일 크기: 16×16px
- 내부 해상도: 640×480px (40×30 타일)
- 창 크기에 맞춰 자동으로 정수배(×1, ×2, ×3...) 스케일 적용
- 레터박스로 중앙 정렬

### 픽셀 스냅
- 모든 좌표는 정수 단위로만 처리
- CSS `image-rendering: pixelated` 적용
- PixiJS `antialias: false` 설정

## 게임 규칙

- 시작 길이: 3
- 이동 속도: 초당 8틱
- 빨간 음식 섭취 시 길이 +1, 점수 +1
- 벽 또는 자기 몸과 충돌 시 게임 오버

## 테스트

자세한 테스트 시나리오는 [TESTS.md](./TESTS.md)를 참고하세요.