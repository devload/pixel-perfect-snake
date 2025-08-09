import { describe, it, expect, beforeEach } from 'vitest';
import { InputHandler } from './input';
import { Direction } from './types';

describe('InputHandler', () => {
  let inputHandler: InputHandler;

  beforeEach(() => {
    inputHandler = new InputHandler();
  });

  it('동일 틱 내 복수 입력 시 1회 방향 변경만 허용해야 함', () => {
    // 초기 방향은 Right
    expect(inputHandler.getNextDirection()).toBe(Direction.Right);
    
    // 여러 방향 입력
    inputHandler._queueDirectionForTest(Direction.Up);
    inputHandler._queueDirectionForTest(Direction.Left);
    inputHandler._queueDirectionForTest(Direction.Down);
    
    // 첫 번째 틱: Up만 적용
    expect(inputHandler.getNextDirection()).toBe(Direction.Up);
    
    // 두 번째 틱: Left 적용
    expect(inputHandler.getNextDirection()).toBe(Direction.Left);
    
    // 세 번째 틱: Down 적용
    expect(inputHandler.getNextDirection()).toBe(Direction.Down);
  });

  it('역방향 입력은 무시되어야 함', () => {
    // 초기 방향: Right
    expect(inputHandler.getNextDirection()).toBe(Direction.Right);
    
    // 역방향(Left) 입력
    inputHandler._queueDirectionForTest(Direction.Left);
    
    // 큐가 비어있어야 함
    expect(inputHandler._getQueueForTest()).toHaveLength(0);
    
    // 방향 변경 없음
    expect(inputHandler.getNextDirection()).toBe(Direction.Right);
  });

  it('모든 방향에 대해 역방향 입력이 무시되어야 함', () => {
    const opposites: [Direction, Direction][] = [
      [Direction.Up, Direction.Down],
      [Direction.Down, Direction.Up],
      [Direction.Left, Direction.Right],
      [Direction.Right, Direction.Left]
    ];

    opposites.forEach(([dir1, dir2]) => {
      inputHandler.reset(dir1);
      inputHandler._queueDirectionForTest(dir2);
      expect(inputHandler._getQueueForTest()).toHaveLength(0);
    });
  });

  it('중복된 방향 입력은 큐에 추가되지 않아야 함', () => {
    inputHandler._queueDirectionForTest(Direction.Up);
    inputHandler._queueDirectionForTest(Direction.Up);
    inputHandler._queueDirectionForTest(Direction.Up);
    
    expect(inputHandler._getQueueForTest()).toHaveLength(1);
    expect(inputHandler._getQueueForTest()[0]).toBe(Direction.Up);
  });

  it('reset 메서드가 올바르게 동작해야 함', () => {
    // 여러 입력 추가
    inputHandler._queueDirectionForTest(Direction.Up);
    inputHandler._queueDirectionForTest(Direction.Left);
    
    // 리셋
    inputHandler.reset(Direction.Down);
    
    // 큐가 비고 방향이 Down으로 설정됨
    expect(inputHandler._getQueueForTest()).toHaveLength(0);
    expect(inputHandler.getNextDirection()).toBe(Direction.Down);
  });

  it('처리된 방향의 역방향은 다음 틱에서 무시되어야 함', () => {
    // Up으로 변경
    inputHandler._queueDirectionForTest(Direction.Up);
    expect(inputHandler.getNextDirection()).toBe(Direction.Up);
    
    // 이제 Down(역방향) 입력
    inputHandler._queueDirectionForTest(Direction.Down);
    expect(inputHandler._getQueueForTest()).toHaveLength(0);
    
    // Left는 허용
    inputHandler._queueDirectionForTest(Direction.Left);
    expect(inputHandler._getQueueForTest()).toHaveLength(1);
  });
});