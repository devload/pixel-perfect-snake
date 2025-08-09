import React, { useEffect, useRef, useState } from 'react';
import { Game } from './engine/game';
import { EventBus } from './engine/eventBus';
import { PixiRenderer } from './renderer/pixiApp';
import { GameState } from './engine/types';

const GRID_WIDTH = 40;
const GRID_HEIGHT = 30;
const TICK_RATE = 8;

function App() {
  const containerRef = useRef<HTMLDivElement>(null);
  const gameRef = useRef<Game | null>(null);
  const rendererRef = useRef<PixiRenderer | null>(null);
  const eventBusRef = useRef<EventBus | null>(null);
  
  const [gameState, setGameState] = useState<GameState | null>(null);

  useEffect(() => {
    if (!containerRef.current) return;

    // 이벤트 버스 생성
    const eventBus = new EventBus();
    eventBusRef.current = eventBus;

    // 게임 생성
    const game = new Game(
      {
        gridWidth: GRID_WIDTH,
        gridHeight: GRID_HEIGHT,
        initialLength: 3,
        tickRate: TICK_RATE,
        seed: Date.now()
      },
      eventBus
    );
    gameRef.current = game;

    // 렌더러 생성
    const renderer = new PixiRenderer(
      containerRef.current,
      GRID_WIDTH,
      GRID_HEIGHT
    );
    rendererRef.current = renderer;

    // 이벤트 리스너 설정
    const unsubscribe = eventBus.on('state-update', (state) => {
      setGameState(state);
      renderer.render(state);
    });

    // 게임 시작
    game.start();

    // 클린업
    return () => {
      unsubscribe();
      game.stop();
      renderer.destroy();
      eventBus.clear();
    };
  }, []);

  return (
    <div className="game-container">
      {/* 게임 캔버스 컨테이너 */}
      <div ref={containerRef} className="canvas-container" />

      {/* HUD 오버레이 */}
      <div className="hud">
        {/* 좌상단: 점수 정보 */}
        <div className="hud-top-left">
          <div>점수: {gameState?.score || 0}</div>
          <div>속도: {TICK_RATE} 틱/초</div>
          {gameState?.isPaused && <div className="paused">일시정지</div>}
          {gameState?.isGameOver && <div className="game-over">게임 오버!</div>}
        </div>

        {/* 우하단: 조작 가이드 */}
        <div className="hud-bottom-right">
          <div className="controls">
            <div>↑↓←→ / WASD: 이동</div>
            <div>Space: 일시정지</div>
            <div>R: 재시작</div>
          </div>
        </div>
      </div>
    </div>
  );
}

export default App;