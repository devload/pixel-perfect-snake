// PixiJS 렌더러 - 게임 상태를 캔버스에 그리기

import * as PIXI from 'pixi.js';
import { GameState, Position } from '../engine/types';
import { calculateIntegerScale } from '../engine/utils';
import { EventBus } from '../engine/eventBus';

export class PixiRenderer {
  private app: PIXI.Application;
  private container: HTMLElement;
  private gameContainer: PIXI.Container;
  private snakeGraphics: PIXI.Graphics;
  private foodGraphics: PIXI.Graphics;
  private gridGraphics: PIXI.Graphics;
  
  private tileSize: number = 16;
  private baseWidth: number;
  private baseHeight: number;
  private currentScale: number = 1;

  constructor(container: HTMLElement, gridWidth: number, gridHeight: number) {
    this.container = container;
    this.baseWidth = gridWidth * this.tileSize;
    this.baseHeight = gridHeight * this.tileSize;

    // PixiJS 앱 생성
    this.app = new PIXI.Application({
      width: this.baseWidth,
      height: this.baseHeight,
      backgroundColor: 0x000000,
      antialias: false,
      resolution: 1,
      autoDensity: false,
    });

    // 픽셀 퍼펙트 설정
    this.app.view.style.imageRendering = 'pixelated';
    this.app.view.style.position = 'absolute';
    
    container.appendChild(this.app.view as HTMLCanvasElement);

    // 게임 컨테이너 생성
    this.gameContainer = new PIXI.Container();
    this.app.stage.addChild(this.gameContainer);

    // 그래픽 객체 생성
    this.gridGraphics = new PIXI.Graphics();
    this.snakeGraphics = new PIXI.Graphics();
    this.foodGraphics = new PIXI.Graphics();

    this.gameContainer.addChild(this.gridGraphics);
    this.gameContainer.addChild(this.foodGraphics);
    this.gameContainer.addChild(this.snakeGraphics);

    // 그리드 그리기 (한 번만)
    this.drawGrid(gridWidth, gridHeight);

    // 리사이즈 처리
    this.handleResize();
    window.addEventListener('resize', () => this.handleResize());
  }

  private drawGrid(width: number, height: number): void {
    this.gridGraphics.clear();
    this.gridGraphics.lineStyle(1, 0x222222, 0.5);

    // 가로선
    for (let y = 0; y <= height; y++) {
      this.gridGraphics.moveTo(0, y * this.tileSize);
      this.gridGraphics.lineTo(width * this.tileSize, y * this.tileSize);
    }

    // 세로선
    for (let x = 0; x <= width; x++) {
      this.gridGraphics.moveTo(x * this.tileSize, 0);
      this.gridGraphics.lineTo(x * this.tileSize, height * this.tileSize);
    }
  }

  private handleResize(): void {
    const parentWidth = this.container.clientWidth;
    const parentHeight = this.container.clientHeight;

    const scaleResult = calculateIntegerScale(
      parentWidth,
      parentHeight,
      this.baseWidth,
      this.baseHeight
    );

    this.currentScale = scaleResult.scale;

    // 캔버스 크기 조정
    this.app.renderer.resize(
      scaleResult.scaledWidth,
      scaleResult.scaledHeight
    );

    // 캔버스 위치 조정
    const canvas = this.app.view as HTMLCanvasElement;
    canvas.style.left = `${scaleResult.offsetX}px`;
    canvas.style.top = `${scaleResult.offsetY}px`;

    // 게임 컨테이너 스케일 조정
    this.gameContainer.scale.set(scaleResult.scale);
  }

  render(state: GameState): void {
    // 스네이크 그리기
    this.drawSnake(state.snake);

    // 음식 그리기
    this.drawFood(state.food);

    // 게임 오버 시 반투명 오버레이
    if (state.isGameOver) {
      this.snakeGraphics.beginFill(0xff0000, 0.3);
      this.snakeGraphics.drawRect(0, 0, this.baseWidth, this.baseHeight);
      this.snakeGraphics.endFill();
    }
  }

  private drawSnake(snake: Position[]): void {
    this.snakeGraphics.clear();

    snake.forEach((segment, index) => {
      const isHead = index === 0;
      
      // 머리는 밝은 초록, 몸통은 초록
      this.snakeGraphics.beginFill(isHead ? 0x00ff00 : 0x00aa00);
      
      // 1픽셀 테두리를 고려한 사각형
      this.snakeGraphics.drawRect(
        segment.x * this.tileSize + 1,
        segment.y * this.tileSize + 1,
        this.tileSize - 2,
        this.tileSize - 2
      );
      
      this.snakeGraphics.endFill();
    });
  }

  private drawFood(food: Position): void {
    this.foodGraphics.clear();
    
    // 빨간색 음식
    this.foodGraphics.beginFill(0xff0000);
    
    // 1픽셀 테두리를 고려한 사각형
    this.foodGraphics.drawRect(
      food.x * this.tileSize + 1,
      food.y * this.tileSize + 1,
      this.tileSize - 2,
      this.tileSize - 2
    );
    
    this.foodGraphics.endFill();
  }

  destroy(): void {
    window.removeEventListener('resize', () => this.handleResize());
    this.app.destroy(true);
  }

  getCanvas(): HTMLCanvasElement {
    return this.app.view as HTMLCanvasElement;
  }
}