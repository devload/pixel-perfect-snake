// 입력 처리 - 키보드 입력을 방향으로 변환

import { Direction } from './types';

export class InputHandler {
  private currentDirection: Direction = Direction.Right;
  private directionQueue: Direction[] = [];
  private lastProcessedDirection: Direction = Direction.Right;

  constructor() {
    this.setupKeyboardListeners();
  }

  private setupKeyboardListeners(): void {
    window.addEventListener('keydown', (e) => {
      const direction = this.keyToDirection(e.key);
      if (direction) {
        this.queueDirection(direction);
      }
    });
  }

  private keyToDirection(key: string): Direction | null {
    switch (key.toLowerCase()) {
      case 'arrowup':
      case 'w':
        return Direction.Up;
      case 'arrowdown':
      case 's':
        return Direction.Down;
      case 'arrowleft':
      case 'a':
        return Direction.Left;
      case 'arrowright':
      case 'd':
        return Direction.Right;
      default:
        return null;
    }
  }

  private queueDirection(direction: Direction): void {
    // 역방향 입력 무시
    if (this.isOppositeDirection(direction, this.lastProcessedDirection)) {
      return;
    }

    // 큐가 비어있거나 마지막 큐 항목과 다른 경우에만 추가
    if (this.directionQueue.length === 0 || 
        this.directionQueue[this.directionQueue.length - 1] !== direction) {
      this.directionQueue.push(direction);
    }
  }

  private isOppositeDirection(dir1: Direction, dir2: Direction): boolean {
    return (
      (dir1 === Direction.Up && dir2 === Direction.Down) ||
      (dir1 === Direction.Down && dir2 === Direction.Up) ||
      (dir1 === Direction.Left && dir2 === Direction.Right) ||
      (dir1 === Direction.Right && dir2 === Direction.Left)
    );
  }

  // 게임 틱마다 호출되어 다음 방향 반환
  getNextDirection(): Direction {
    if (this.directionQueue.length > 0) {
      const nextDir = this.directionQueue.shift()!;
      // 현재 방향과 역방향이 아닌 경우에만 적용
      if (!this.isOppositeDirection(nextDir, this.currentDirection)) {
        this.currentDirection = nextDir;
        this.lastProcessedDirection = nextDir;
      }
    }
    return this.currentDirection;
  }

  reset(initialDirection: Direction = Direction.Right): void {
    this.currentDirection = initialDirection;
    this.lastProcessedDirection = initialDirection;
    this.directionQueue = [];
  }

  // 테스트용 메서드
  _queueDirectionForTest(direction: Direction): void {
    this.queueDirection(direction);
  }

  _getQueueForTest(): Direction[] {
    return [...this.directionQueue];
  }
}