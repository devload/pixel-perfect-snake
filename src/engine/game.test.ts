import { describe, it, expect, beforeEach } from 'vitest';
import { Game } from './game';
import { EventBus } from './eventBus';
import { Direction, GameState } from './types';

// 테스트용 시드 랜덤
class TestRandom {
  private values: number[];
  private index: number = 0;

  constructor(values: number[]) {
    this.values = values;
  }

  next(): number {
    return this.values[this.index++ % this.values.length];
  }

  nextInt(min: number, max: number): number {
    return Math.floor(this.next() * (max - min + 1)) + min;
  }
}

describe('Game', () => {
  let game: Game;
  let eventBus: EventBus;
  let emittedStates: GameState[] = [];

  beforeEach(() => {
    eventBus = new EventBus();
    emittedStates = [];
    
    eventBus.on('state-update', (state) => {
      emittedStates.push(state);
    });

    game = new Game({
      gridWidth: 10,
      gridHeight: 10,
      initialLength: 3,
      tickRate: 8,
      seed: 12345
    }, eventBus);
  });

  it('초기 상태가 올바르게 설정되어야 함', () => {
    const state = game.getState();
    
    expect(state.snake.length).toBe(3);
    expect(state.direction).toBe(Direction.Right);
    expect(state.score).toBe(0);
    expect(state.isGameOver).toBe(false);
    expect(state.isPaused).toBe(false);
    
    // 스네이크가 중앙에서 시작
    expect(state.snake[0]).toEqual({ x: 5, y: 5 });
    expect(state.snake[1]).toEqual({ x: 4, y: 5 });
    expect(state.snake[2]).toEqual({ x: 3, y: 5 });
  });

  it('한 틱 이동 후 머리와 꼬리가 올바르게 이동해야 함', () => {
    const initialState = game.getState();
    const initialHead = { ...initialState.snake[0] };
    const initialTail = { ...initialState.snake[initialState.snake.length - 1] };
    
    game._tickForTest();
    
    const newState = game.getState();
    
    // 머리는 오른쪽으로 한 칸 이동
    expect(newState.snake[0]).toEqual({ x: initialHead.x + 1, y: initialHead.y });
    
    // 꼬리는 한 칸 전진 (길이가 같으므로)
    expect(newState.snake[newState.snake.length - 1]).not.toEqual(initialTail);
    expect(newState.snake.length).toBe(3);
  });

  it('음식 섭취 시 길이와 점수가 증가해야 함', () => {
    // 테스트 랜덤 설정 - 음식이 스네이크 바로 앞에 생성되도록
    const testRandom = new TestRandom([0.6, 0.5]); // (6, 5) 위치에 음식 생성
    game._setRandomForTest(testRandom as any);
    
    // 새 게임 시작하여 음식 위치 설정
    const newGame = new Game({
      gridWidth: 10,
      gridHeight: 10,
      initialLength: 3,
      tickRate: 8
    }, eventBus);
    newGame._setRandomForTest(testRandom as any);
    
    const state = newGame.getState();
    // 음식을 스네이크 머리 바로 앞에 배치
    state.food = { x: state.snake[0].x + 1, y: state.snake[0].y };
    
    const initialLength = state.snake.length;
    const initialScore = state.score;
    
    newGame._tickForTest();
    
    const newState = newGame.getState();
    expect(newState.snake.length).toBe(initialLength + 1);
    expect(newState.score).toBe(initialScore + 1);
    
    // 새 음식이 생성되어야 함
    expect(newState.food).not.toEqual(state.food);
  });

  it('벽 충돌 시 게임 오버가 되어야 함', () => {
    const state = game.getState();
    
    // 스네이크를 벽 근처로 이동
    state.snake[0] = { x: 9, y: 5 };
    state.direction = Direction.Right;
    
    game._tickForTest();
    
    const newState = game.getState();
    expect(newState.isGameOver).toBe(true);
  });

  it('자기 몸 충돌 시 게임 오버가 되어야 함', () => {
    const state = game.getState();
    
    // 스네이크를 자기 몸과 충돌하도록 설정
    state.snake = [
      { x: 5, y: 5 },
      { x: 4, y: 5 },
      { x: 4, y: 4 },
      { x: 5, y: 4 }
    ];
    state.direction = Direction.Down; // 아래로 가면 자기 몸과 충돌
    
    game._tickForTest();
    
    const newState = game.getState();
    expect(newState.isGameOver).toBe(true);
  });

  it('새로 생성된 음식은 스네이크 몸과 겹치지 않아야 함', () => {
    // 긴 스네이크 생성
    const state = game.getState();
    state.snake = [];
    for (let x = 0; x < 8; x++) {
      state.snake.push({ x, y: 5 });
    }
    
    // 여러 번 음식 생성 테스트
    for (let i = 0; i < 10; i++) {
      const testRandom = new TestRandom([Math.random(), Math.random()]);
      game._setRandomForTest(testRandom as any);
      
      // 음식 섭취 시뮬레이션
      state.food = { x: state.snake[0].x, y: state.snake[0].y - 1 };
      state.direction = Direction.Up;
      game._tickForTest();
      
      const newState = game.getState();
      
      // 음식이 스네이크 몸과 겹치지 않는지 확인
      const foodOnSnake = newState.snake.some(
        segment => segment.x === newState.food.x && segment.y === newState.food.y
      );
      expect(foodOnSnake).toBe(false);
    }
  });
});