// 게임 엔진 타입 정의

export enum Direction {
  Up = 'UP',
  Down = 'DOWN',
  Left = 'LEFT',
  Right = 'RIGHT'
}

export interface Position {
  x: number;
  y: number;
}

export interface GameState {
  snake: Position[];
  direction: Direction;
  nextDirection: Direction | null;
  food: Position;
  score: number;
  isGameOver: boolean;
  isPaused: boolean;
  gridWidth: number;
  gridHeight: number;
}

export interface GameConfig {
  gridWidth: number;
  gridHeight: number;
  initialLength: number;
  tickRate: number; // 초당 틱 수
  seed?: number; // RNG 시드
}

export interface GameEvents {
  'state-update': GameState;
  'game-over': void;
  'food-eaten': { position: Position; score: number };
  'pause-toggle': boolean;
}

export type EventCallback<T> = (data: T) => void;