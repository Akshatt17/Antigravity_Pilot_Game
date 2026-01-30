import { useEffect, useRef, useState } from 'react';
import { GameEngine } from '../game/engine';
import { CANVAS_WIDTH, CANVAS_HEIGHT, GRID_SIZE, COLORS } from '../game/constants';
import styles from './GameCanvas.module.css';
import type { User } from 'firebase/auth';
import { saveScore } from '../services/db';

interface GameCanvasProps {
    user: User | null;
}

export function GameCanvas({ user }: GameCanvasProps) {
    const canvasRef = useRef<HTMLCanvasElement>(null);
    const engineRef = useRef<GameEngine>(new GameEngine());
    const [score, setScore] = useState(0);
    const [isGameOver, setIsGameOver] = useState(false);
    const scoreSavedRef = useRef(false);

    useEffect(() => {
        const engine = engineRef.current;
        engine.start();

        let lastTime = 0;
        let animationFrameId: number;

        const render = (ctx: CanvasRenderingContext2D) => {
            // Clear
            ctx.fillStyle = COLORS.BG;
            ctx.fillRect(0, 0, CANVAS_WIDTH, CANVAS_HEIGHT);

            const state = engine.state;

            // Apply Screenshake
            ctx.save();
            ctx.translate(state.camOffset.x, state.camOffset.y);

            // Draw Gravity Wells
            state.wells.forEach(well => {
                // Glow
                const gradient = ctx.createRadialGradient(well.x, well.y, 5, well.x, well.y, well.radius);
                gradient.addColorStop(0, COLORS.WELL);
                gradient.addColorStop(1, 'transparent');
                ctx.fillStyle = gradient;
                ctx.beginPath();
                ctx.arc(well.x, well.y, well.radius, 0, Math.PI * 2);
                ctx.fill();

                // Center
                ctx.fillStyle = '#fff';
                ctx.beginPath();
                ctx.arc(well.x, well.y, 5, 0, Math.PI * 2);
                ctx.fill();
            });

            // Draw Items
            state.items.forEach(item => {
                ctx.fillStyle = COLORS.FOOD;
                ctx.beginPath();
                ctx.arc(item.x, item.y, GRID_SIZE / 2, 0, Math.PI * 2);
                ctx.fill();
                // Glow
                ctx.shadowBlur = 15;
                ctx.shadowColor = COLORS.FOOD;
                ctx.fill();
                ctx.shadowBlur = 0;
            });

            // Draw Particles
            state.particles.forEach(p => {
                ctx.globalAlpha = p.life;
                ctx.fillStyle = p.color;
                ctx.beginPath();
                ctx.arc(p.x, p.y, 3, 0, Math.PI * 2);
                ctx.fill();
                ctx.globalAlpha = 1.0;
            });

            // Draw Snake
            ctx.lineCap = 'round';
            ctx.lineJoin = 'round';
            ctx.lineWidth = GRID_SIZE - 2;

            // Draw body
            if (state.snake.length > 0) {
                ctx.strokeStyle = COLORS.SNAKE_BODY;
                ctx.beginPath();
                ctx.moveTo(state.snake[0].x, state.snake[0].y);
                for (let i = 1; i < state.snake.length; i++) {
                    // Simple line connecting points
                    ctx.lineTo(state.snake[i].x, state.snake[i].y);
                }
                ctx.stroke();

                // Draw Head
                ctx.fillStyle = COLORS.SNAKE_HEAD;
                ctx.beginPath();
                ctx.arc(state.snake[0].x, state.snake[0].y, GRID_SIZE / 2, 0, Math.PI * 2);
                ctx.fill();
            }

            ctx.restore(); // End Screenshake transform
        };

        const loop = (timestamp: number) => {
            if (!lastTime) lastTime = timestamp;
            const dt = (timestamp - lastTime) / 1000;
            lastTime = timestamp;

            // Cap dt to prevent huge jumps (e.g. tab switch)
            const safeDt = Math.min(dt, 0.1);

            engine.update(safeDt);

            if (engine.state.status === 'GAME_OVER') {
                setIsGameOver(true);
            }

            setScore(engine.state.score);

            const canvas = canvasRef.current;
            if (canvas) {
                const ctx = canvas.getContext('2d');
                if (ctx) render(ctx);
            }

            animationFrameId = requestAnimationFrame(loop);
        };

        animationFrameId = requestAnimationFrame(loop);

        // Input handling
        // Prevent default actions for arrow keys
        const handleKeyDown = (e: KeyboardEvent) => {
            if (['ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight', ' '].includes(e.key)) {
                e.preventDefault();
            }

            if (e.key === 'ArrowUp') engine.handleInput('UP');
            if (e.key === 'ArrowDown') engine.handleInput('DOWN');
            if (e.key === 'ArrowLeft') engine.handleInput('LEFT');
            if (e.key === 'ArrowRight') engine.handleInput('RIGHT');
            if (e.key === ' ' || e.key === 'Enter') engine.handleInput('DASH');
        };

        window.addEventListener('keydown', handleKeyDown);

        return () => {
            cancelAnimationFrame(animationFrameId);
            window.removeEventListener('keydown', handleKeyDown);
        };
    }, []);

    useEffect(() => {
        if (isGameOver && !scoreSavedRef.current && user) {
            scoreSavedRef.current = true;
            if (score > 0) {
                saveScore(user.displayName || 'Anonymous', score);
            }
        }
    }, [isGameOver, score, user]);

    return (
        <div className={styles.wrapper}>
            <div className={styles.hud}>
                <span>Score: {score}</span>
                {isGameOver && <span className={styles.gameover}>GAME OVER</span>}
            </div>
            <canvas
                ref={canvasRef}
                width={CANVAS_WIDTH}
                height={CANVAS_HEIGHT}
                className={styles.canvas}
                role="img"
                aria-label="Game Screen"
            />
        </div>
    );
}
