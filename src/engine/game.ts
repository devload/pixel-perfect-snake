// 게임 코어 로직

import { GameState, GameConfig, Direction, Position } from './types';
import { EventBus } from './eventBus';
import { InputHandler } from './input';

// 단순 선형 합동 생성기 (LCG)
class SeededRandom {
  private seed: number;

  constructor(seed: number = Date.now()) {
    this.seed = seed;
  }

  next(): number {
    this.seed = (this.seed * 1664525 + 1013904223) % 2147483648;
    return this.seed / 2147483648;
  }

  nextInt(min: number, max: number): number {
    return Math.floor(this.next() * (max - min + 1)) + min;
  }
}

export class Game {
  private state: GameState;
  private config: GameConfig;
  private eventBus: EventBus;
  private inputHandler: InputHandler;
  private tickTimer: number | null = null;
  private accumulator: number = 0;
  private lastTime: number = 0;
  private random: SeededRandom;

  constructor(config: GameConfig, eventBus: EventBus) {
    this.config = config;
    this.eventBus = eventBus;
    this.inputHandler = new InputHandler();
    this.random = new SeededRandom(config.seed);

    // 초기 상태
    this.state = this.createInitialState();
    this.setupInputHandlers();
  }

  private createInitialState(): GameState {
    const centerX = Math.floor(this.config.gridWidth / 2);
    const centerY = Math.floor(this.config.gridHeight / 2);
    
    // 초기 스네이크 생성 (머리가 맨 앞)
    const snake: Position[] = [];
    for (let i = 0; i < this.config.initialLength; i++) {
      snake.push({ x: centerX - i, y: centerY });
    }

    const state: GameState = {
      snake,
      direction: Direction.Right,
      nextDirection: null,
      food: { x: 0, y: 0 }, // 임시
      score: 0,
      isGameOver: false,
      isPaused: false,
      gridWidth: this.config.gridWidth,
      gridHeight: this.config.gridHeight
    };

    // 음식 생성
    state.food = this.generateFood(state.snake);
    
    return state;
  }

  private setupInputHandlers(): void {
    window.addEventListener('keydown', (e) => {
      if (e.key === ' ') {
        this.togglePause();
      } else if (e.key.toLowerCase() === 'r') {
        this.restart();
      }
    });
  }

  private generateFood(snake: Position[]): Position {
    const occupied = new Set(snake.map(s => `${s.x},${s.y}`));
    
    let food: Position;
    do {
      food = {
        x: this.random.nextInt(0, this.config.gridWidth - 1),
        y: this.random.nextInt(0, this.config.gridHeight - 1)
      };
    } while (occupied.has(`${food.x},${food.y}`));
    
    return food;
  }

  start(): void {
    this.lastTime = performance.now();
    this.tickTimer = requestAnimationFrame(this.gameLoop.bind(this));
    this.emitState();
  }

  stop(): void {
    if (this.tickTimer !== null) {
      cancelAnimationFrame(this.tickTimer);
      this.tickTimer = null;
    }
  }

  private gameLoop(currentTime: number): void {
    const deltaTime = currentTime - this.lastTime;
    this.lastTime = currentTime;

    if (!this.state.isPaused && !this.state.isGameOver) {
      this.accumulator += deltaTime;
      const tickInterval = 1000 / this.config.tickRate;

      // 고정 틱 업데이트
      while (this.accumulator >= tickInterval) {
        this.tick();
        this.accumulator -= tickInterval;
      }
    }

    this.tickTimer = requestAnimationFrame(this.gameLoop.bind(this));
  }

  private tick(): void {
    // 입력 처리
    const newDirection = this.inputHandler.getNextDirection();
    this.state.direction = newDirection;

    // 새 머리 위치 계산
    const head = this.state.snake[0];
    const newHead = this.getNextPosition(head, this.state.direction);

    // 충돌 검사
    if (this.checkWallCollision(newHead) || this.checkSelfCollision(newHead)) {
      this.state.isGameOver = true;
      this.eventBus.emit('game-over', undefined);
      this.emitState();
      return;
    }

    // 이동
    this.state.snake.unshift(newHead);

    // 음식 먹기 검사
    if (newHead.x === this.state.food.x && newHead.y === this.state.food.y) {
      this.state.score++;
      this.state.food = this.generateFood(this.state.snake);
      this.eventBus.emit('food-eaten', { 
        position: newHead, 
        score: this.state.score 
      });
    } else {
      // 음식을 안 먹었으면 꼬리 제거
      this.state.snake.pop();
    }

    this.emitState();
  }

  private getNextPosition(pos: Position, direction: Direction): Position {
    switch (direction) {
      case Direction.Up:
        return { x: pos.x, y: pos.y - 1 };
      case Direction.Down:
        return { x: pos.x, y: pos.y + 1 };
      case Direction.Left:
        return { x: pos.x - 1, y: pos.y };
      case Direction.Right:
        return { x: pos.x + 1, y: pos.y };
    }
  }

  private checkWallCollision(pos: Position): boolean {
    return pos.x < 0 || pos.x >= this.config.gridWidth ||
           pos.y < 0 || pos.y >= this.config.gridHeight;
  }

  private checkSelfCollision(pos: Position): boolean {
    // 머리(인덱스 0)를 제외한 몸통과 충돌 검사
    return this.state.snake.some((segment, index) => 
      index > 0 && segment.x === pos.x && segment.y === pos.y
    );
  }

  private togglePause(): void {
    if (!this.state.isGameOver) {
      this.state.isPaused = !this.state.isPaused;
      this.eventBus.emit('pause-toggle', this.state.isPaused);
      this.emitState();
    }
  }

  private restart(): void {
    this.state = this.createInitialState();
    this.inputHandler.reset();
    this.accumulator = 0;
    this.emitState();
  }

  private emitState(): void {
    this.eventBus.emit('state-update', { ...this.state });
  }

  getState(): GameState {
    return { ...this.state };
  }

  // 테스트용 메서드
  _tickForTest(): void {
    this.tick();
  }

  _setRandomForTest(random: SeededRandom): void {
    this.random = random;
  }
}