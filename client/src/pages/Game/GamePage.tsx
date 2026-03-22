import React, { useEffect, useRef, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuthStore } from '../../stores/authStore';
import { useGameStore, CELL_SIZE_EXPORT, GRID_WIDTH_EXPORT, GRID_HEIGHT_EXPORT } from '../../features/game/stores/gameStore';
import { gameService } from '../../features/game/gameService';
import { Button } from '../../components/ui/Button';
import { Card } from '../../components/ui/Card';
import type { Point } from '../../types/game';

const GameCanvas: React.FC = () => {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const { snake, food, gameStatus, score } = useGameStore();

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const cellSize = CELL_SIZE_EXPORT;
    const gridWidth = GRID_WIDTH_EXPORT;
    const gridHeight = GRID_HEIGHT_EXPORT;

    canvas.width = gridWidth * cellSize;
    canvas.height = gridHeight * cellSize;

    ctx.fillStyle = '#1e293b';
    ctx.fillRect(0, 0, canvas.width, canvas.height);

    ctx.strokeStyle = 'rgba(255, 255, 255, 0.05)';
    ctx.lineWidth = 1;
    for (let i = 0; i <= gridWidth; i++) {
      ctx.beginPath();
      ctx.moveTo(i * cellSize, 0);
      ctx.lineTo(i * cellSize, canvas.height);
      ctx.stroke();
    }
    for (let i = 0; i <= gridHeight; i++) {
      ctx.beginPath();
      ctx.moveTo(0, i * cellSize);
      ctx.lineTo(canvas.width, i * cellSize);
      ctx.stroke();
    }

    ctx.fillStyle = '#d946ef';
    ctx.shadowColor = '#d946ef';
    ctx.shadowBlur = 10;
    ctx.beginPath();
    ctx.arc(
      food.x * cellSize + cellSize / 2,
      food.y * cellSize + cellSize / 2,
      cellSize / 2 - 2,
      0,
      Math.PI * 2
    );
    ctx.fill();
    ctx.shadowBlur = 0;

    const gradient = ctx.createLinearGradient(0, 0, canvas.width, 0);
    gradient.addColorStop(0, '#06b6d4');
    gradient.addColorStop(1, '#0891b2');

    snake.segments.forEach((segment, index) => {
      const isHead = index === 0;
      const alpha = 1 - (index / snake.segments.length) * 0.3;

      ctx.fillStyle = isHead ? '#06b6d4' : `rgba(6, 182, 212, ${alpha})`;

      if (isHead) {
        ctx.shadowColor = '#06b6d4';
        ctx.shadowBlur = 8;
      }

      ctx.beginPath();
      ctx.roundRect(
        segment.x * cellSize + 1,
        segment.y * cellSize + 1,
        cellSize - 2,
        cellSize - 2,
        4
      );
      ctx.fill();

      if (isHead) {
        ctx.shadowBlur = 0;

        ctx.fillStyle = '#ffffff';
        const eyeOffset = cellSize / 4;
        const direction = snake.direction;

        let eye1X = segment.x * cellSize + cellSize / 2;
        let eye1Y = segment.y * cellSize + cellSize / 2;
        let eye2X = segment.x * cellSize + cellSize / 2;
        let eye2Y = segment.y * cellSize + cellSize / 2;

        if (direction.x === 1) {
          eye1X += eyeOffset;
          eye2X += eyeOffset;
          eye1Y -= eyeOffset / 2;
          eye2Y += eyeOffset / 2;
        } else if (direction.x === -1) {
          eye1X -= eyeOffset;
          eye2X -= eyeOffset;
          eye1Y -= eyeOffset / 2;
          eye2Y += eyeOffset / 2;
        } else if (direction.y === 1) {
          eye1Y += eyeOffset;
          eye2Y += eyeOffset;
          eye1X -= eyeOffset / 2;
          eye2X += eyeOffset / 2;
        } else if (direction.y === -1) {
          eye1Y -= eyeOffset;
          eye2Y -= eyeOffset;
          eye1X -= eyeOffset / 2;
          eye2X += eyeOffset / 2;
        }

        ctx.beginPath();
        ctx.arc(eye1X, eye1Y, 2, 0, Math.PI * 2);
        ctx.fill();
        ctx.beginPath();
        ctx.arc(eye2X, eye2Y, 2, 0, Math.PI * 2);
        ctx.fill();
      }
    });

    if (gameStatus === 'paused') {
      ctx.fillStyle = 'rgba(0, 0, 0, 0.5)';
      ctx.fillRect(0, 0, canvas.width, canvas.height);
      ctx.fillStyle = '#ffffff';
      ctx.font = 'bold 32px Outfit';
      ctx.textAlign = 'center';
      ctx.fillText('已暂停', canvas.width / 2, canvas.height / 2);
    }

    if (gameStatus === 'ended') {
      ctx.fillStyle = 'rgba(0, 0, 0, 0.7)';
      ctx.fillRect(0, 0, canvas.width, canvas.height);
      ctx.fillStyle = '#ffffff';
      ctx.font = 'bold 32px Outfit';
      ctx.textAlign = 'center';
      ctx.fillText('游戏结束', canvas.width / 2, canvas.height / 2 - 20);
      ctx.font = '20px Outfit';
      ctx.fillText(`得分: ${score}`, canvas.width / 2, canvas.height / 2 + 20);
    }

  }, [snake, food, gameStatus, score]);

  return (
    <canvas
      ref={canvasRef}
      style={{
        display: 'block',
        borderRadius: '12px'
      }}
    />
  );
};

const GamePage: React.FC = () => {
  const navigate = useNavigate();
  const { user, logout, isAuthenticated } = useAuthStore();
  const { gameStatus, score, highScore, startGame, pauseGame, resumeGame, resetGame, tick } = useGameStore();
  const lastTickRef = useRef<number>(0);

  useEffect(() => {
    if (!isAuthenticated) {
      navigate('/login');
    }
  }, [isAuthenticated, navigate]);

  const handleKeyDown = useCallback((e: KeyboardEvent) => {
    const { setDirection, gameStatus, startGame } = useGameStore.getState();

    if (e.key === ' ' || e.key === 'Escape') {
      e.preventDefault();
      if (gameStatus === 'playing') {
        pauseGame();
      } else if (gameStatus === 'paused') {
        resumeGame();
      } else if (gameStatus === 'ended') {
        startGame('classic');
      }
      return;
    }

    if (gameStatus !== 'playing') return;

    let direction: Point | null = null;

    switch (e.key) {
      case 'ArrowUp':
      case 'w':
      case 'W':
        direction = { x: 0, y: -1 };
        break;
      case 'ArrowDown':
      case 's':
      case 'S':
        direction = { x: 0, y: 1 };
        break;
      case 'ArrowLeft':
      case 'a':
      case 'A':
        direction = { x: -1, y: 0 };
        break;
      case 'ArrowRight':
      case 'd':
      case 'D':
        direction = { x: 1, y: 0 };
        break;
    }

    if (direction) {
      e.preventDefault();
      setDirection(direction);
    }
  }, [pauseGame, resumeGame]);

  useEffect(() => {
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [handleKeyDown]);

  useEffect(() => {
    let gameLoopId: number | null = null;

    const runGameLoop = () => {
      const { gameStatus: currentStatus } = useGameStore.getState();

      if (currentStatus !== 'playing') {
        gameLoopId = null;
        return;
      }

      const loop = (timestamp: number) => {
        const { speed: loopSpeed, gameStatus: status } = useGameStore.getState();

        if (status !== 'playing') {
          gameLoopId = null;
          return;
        }

        const state = useGameStore.getState();
        if (timestamp - lastTickRef.current >= loopSpeed) {
          state.tick();
          lastTickRef.current = timestamp;
        }
        gameLoopId = requestAnimationFrame(loop);
      };

      lastTickRef.current = 0;
      gameLoopId = requestAnimationFrame(loop);
    };

    const { gameStatus } = useGameStore.getState();

    if (gameStatus === 'playing') {
      runGameLoop();
    }

    return () => {
      if (gameLoopId) {
        cancelAnimationFrame(gameLoopId);
        gameLoopId = null;
      }
    };
  }, [gameStatus, tick]);

  const handleStart = () => {
    startGame('classic');
  };

  const handleRestart = async () => {
    const { gameStatus, score, mode } = useGameStore.getState();

    if (gameStatus === 'ended' && score > 0 && user && !user.isGuest) {
      try {
        await gameService.recordGame({ score, mode });
      } catch (err) {
        console.error('Failed to record game:', err);
      }
    }

    resetGame();
    startGame('classic');
  };

  const handleExit = () => {
    const { gameStatus, score, mode } = useGameStore.getState();

    if (gameStatus === 'ended' && score > 0 && user && !user.isGuest) {
      gameService.recordGame({ score, mode }).catch(console.error);
    }

    logout();
    navigate('/login');
  };

  const handleGoToRanklist = () => {
    navigate('/ranklist');
  };

  return (
    <div className="page-container">
      <div className="bg-sphere cyan" />
      <div className="bg-sphere fuchsia" />

      <div style={{ display: 'flex', gap: '24px', alignItems: 'flex-start', zIndex: 1 }}>
        <Card
          style={{
            padding: '24px',
            display: 'flex',
            flexDirection: 'column',
            gap: '16px'
          }}
        >
          <div className="text-center">
            <h1 className="text-xl font-bold gradient-text">贪吃蛇大作战</h1>
            {user && (
              <p className="text-secondary text-sm" style={{ marginTop: '4px' }}>
                {user.isGuest ? '(游客模式)' : user.username}
              </p>
            )}
          </div>

          <div className="text-center">
            <p className="text-secondary text-sm">当前分数</p>
            <p className="text-3xl font-bold text-cyan">{score}</p>
          </div>

          <div className="text-center">
            <p className="text-secondary text-sm">最高分</p>
            <p className="text-xl font-semibold text-fuchsia">{highScore}</p>
          </div>

          <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
            {gameStatus === 'idle' && (
              <Button onClick={handleStart}>开始游戏</Button>
            )}

            {gameStatus === 'playing' && (
              <Button onClick={pauseGame}>暂停</Button>
            )}

            {gameStatus === 'paused' && (
              <Button onClick={resumeGame}>继续</Button>
            )}

            {gameStatus === 'ended' && (
              <Button onClick={handleRestart}>再来一局</Button>
            )}

            {gameStatus !== 'idle' && (
              <Button variant="ghost" onClick={resetGame}>重新开始</Button>
            )}
          </div>

          <div style={{ borderTop: '1px solid var(--border-color)', paddingTop: '16px' }}>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
              <Button variant="ghost" onClick={handleGoToRanklist}>
                排行榜
              </Button>
              <Button variant="ghost" onClick={handleExit}>
                退出登录
              </Button>
            </div>
          </div>
        </Card>

        <Card style={{ padding: '16px' }}>
          <GameCanvas />
        </Card>
      </div>

      <div style={{ marginTop: '24px', zIndex: 1 }}>
        <Card style={{ padding: '16px 24px' }}>
          <div className="text-center text-secondary text-sm">
            <p>使用 <span className="text-cyan">方向键</span> 或 <span className="text-cyan">WASD</span> 控制蛇的移动</p>
            <p style={{ marginTop: '4px' }}>按 <span className="text-fuchsia">空格</span> 或 <span className="text-fuchsia">ESC</span> 暂停游戏</p>
          </div>
        </Card>
      </div>
    </div>
  );
};

export default GamePage;
