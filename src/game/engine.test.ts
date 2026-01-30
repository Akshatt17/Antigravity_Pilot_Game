import { describe, it, expect, beforeEach } from 'vitest';
import { GameEngine } from './engine';


describe('GameEngine', () => {
    let engine: GameEngine;

    beforeEach(() => {
        engine = new GameEngine();
        engine.start();
    });

    it('should initialize with correct default state', () => {
        const { state } = engine;
        expect(state.status).toBe('PLAYING');
        expect(state.snake.length).toBe(5);
        expect(state.score).toBe(0);
        expect(state.direction).toBe('UP');
    });

    it('should calculate snake movement correctly', () => {
        const initialHeadY = engine.state.snake[0].y;
        // Simulate 1 second
        engine.update(1.0);
        const newHeadY = engine.state.snake[0].y;

        // Moving UP means Y should decrease
        expect(newHeadY).toBeLessThan(initialHeadY);
    });

    it('should handle direction changes', () => {
        engine.handleInput('LEFT');
        engine.update(1.0); // Process frame

        // Next frame moves LEFT
        engine.update(1.0);


        // Head x should be less than body x if moving left
        // Note: snake segments follow, so it takes time for body to align.
        // Just checking velocity vector would be internal, so we check position change.

        // Let's check nextDirection buffer
        expect(engine.state.direction).toBe('LEFT');
    });

    it('should prevent 180 degree turns', () => {
        engine.handleInput('DOWN'); // Current is UP
        engine.update(0.1);
        expect(engine.state.direction).toBe('UP');
    });

    it('should detect collision with items', () => {
        // Force an item to be at the snake's position
        const head = engine.state.snake[0];
        engine.state.items = [{
            x: head.x,
            y: head.y - 10, // Slightly ahead
            type: 'FOOD',
            id: 'test-item'
        }];

        const initialScore = engine.state.score;
        engine.update(0.1); // Move into item

        expect(engine.state.score).toBeGreaterThan(initialScore);
        expect(engine.state.items.length).toBeGreaterThan(0); // Should respawn
    });

    it('should apply gravity well force', () => {
        // Place a strong well to the right of the snake
        const head = engine.state.snake[0];
        engine.state.wells = [{
            x: head.x + 50,
            y: head.y,
            radius: 100,
            strength: 1000,
            id: 'test-well'
        }];

        const initialX = head.x;
        engine.update(0.1);

        // Snake should drift right (positive X) due to gravity
        expect(engine.state.snake[0].x).toBeGreaterThan(initialX); // Gravity pull
    });

    it('should trigger game over on wall collision', () => {
        // Teleport to edge
        engine.state.snake[0].x = -1;
        engine.update(0.01);
        expect(engine.state.status).toBe('GAME_OVER');
    });
});
