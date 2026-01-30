import type {
    GameState,
    SnakeSegment,
    Direction,
    Vector2D,

} from './types';
import {
    CANVAS_WIDTH,
    CANVAS_HEIGHT,
    SNAKE_SPEED,
    GRID_SIZE,
    GRAVITY_CONSTANT,
    COLORS,
} from './constants';
import { add, sub, normalize, scale, dist } from './utils';

// Efficiency: Removed uuid import to use local counter
let idCounter = 0;
const getNextId = () => `id-${++idCounter}`;

export class GameEngine {
    state: GameState;

    constructor() {
        this.state = this.getInitialState();
    }

    private getInitialState(): GameState {
        const center = { x: CANVAS_WIDTH / 2, y: CANVAS_HEIGHT / 2 };
        const snake: SnakeSegment[] = [];

        // Create initial snake (vertical, moving UP)
        for (let i = 0; i < 5; i++) {
            snake.push({
                x: center.x,
                y: center.y + i * (GRID_SIZE / 2), // Overlap slightly for smooth look
                id: getNextId(),
            });
        }

        return {
            status: 'IDLE',
            snake,
            direction: 'UP',
            nextDirection: 'UP',
            score: 0,
            highScore: 0,
            items: [],
            wells: [],
            particles: [],
            camOffset: { x: 0, y: 0 },
            dashCooldown: 0,
            isDashing: false,
        };
    }

    start() {
        this.state = this.getInitialState();
        this.state.status = 'PLAYING';
        this.spawnItem();
        this.spawnWell();
    }

    // Basic Input Handling
    handleInput(dir: Direction | 'DASH') {
        if (this.state.status !== 'PLAYING') return;

        if (dir === 'DASH') {
            if (this.state.dashCooldown <= 0) {
                this.state.isDashing = true;
                this.state.dashCooldown = 2.0; // 2 seconds
                // Dash effect
                const head = this.state.snake[0];
                this.spawnParticles(head, 15, COLORS.PARTICLE_GENERIC);
            }
            return;
        }

        const current = this.state.direction;
        // Prevent 180 turns
        if (dir === 'UP' && current === 'DOWN') return;
        if (dir === 'DOWN' && current === 'UP') return;
        if (dir === 'LEFT' && current === 'RIGHT') return;
        if (dir === 'RIGHT' && current === 'LEFT') return;

        this.state.nextDirection = dir;
    }

    update(dt: number) {
        if (this.state.status !== 'PLAYING') return;

        this.state.direction = this.state.nextDirection;

        if (this.state.dashCooldown > 0) this.state.dashCooldown -= dt;
        if (this.state.isDashing) {
            if (this.state.dashCooldown < 1.8) { // Dash lasts 0.2s
                this.state.isDashing = false;
            }
        }

        const speed = this.state.isDashing ? SNAKE_SPEED * 2.5 : SNAKE_SPEED;

        // 1. Calculate Head Velocity
        let velocity: Vector2D = { x: 0, y: 0 };
        if (this.state.direction === 'UP') velocity.y = -speed;
        if (this.state.direction === 'DOWN') velocity.y = speed;
        if (this.state.direction === 'LEFT') velocity.x = -speed;
        if (this.state.direction === 'RIGHT') velocity.x = speed;

        const head = this.state.snake[0];

        // 2. Apply Gravity
        this.state.wells.forEach(well => {
            const d = dist(head, well);
            if (d < well.radius) {
                // Pull towards well center
                const pullDir = normalize(sub(well, head));
                // F = G / r (simplified)
                // Use time-based force
                const force = scale(pullDir, (GRAVITY_CONSTANT / (d + 10)) * dt);
                // We add this to position directly for "drift" effect, or modify intended velocity?
                // Modifying position directly is easier to control for a snake game context.
                head.x += force.x;
                head.y += force.y;
            }
        });

        // 3. Move Head
        const newHead = {
            x: head.x + velocity.x * dt,
            y: head.y + velocity.y * dt,
            id: getNextId(), // concept: head is 'new', old head becomes body
        };

        // Constraint to canvas
        if (newHead.x < 0 || newHead.x > CANVAS_WIDTH || newHead.y < 0 || newHead.y > CANVAS_HEIGHT) {
            this.gameOver();
            return;
        }

        // 4. Update Snake Body (Follow the leader)
        this.state.snake[0] = newHead;

        for (let i = 1; i < this.state.snake.length; i++) {
            const curr = this.state.snake[i];
            const prev = this.state.snake[i - 1];

            const d = dist(curr, prev);
            const targetDist = GRID_SIZE / 2; // tighter packing

            if (d > targetDist) {
                const moveDir = normalize(sub(prev, curr));
                const moveAmt = d - targetDist;

                this.state.snake[i] = { ...add(curr, scale(moveDir, moveAmt)), id: curr.id };
            }
        }

        // 5. Update Particles
        this.updateParticles(dt);

        // 6. Check Collisions
        // Self collision (ignore first few segments)
        for (let i = 10; i < this.state.snake.length; i++) {
            if (dist(newHead, this.state.snake[i]) < GRID_SIZE / 3) {
                this.gameOver();
                return;
            }
        }

        // Items
        for (let i = 0; i < this.state.items.length; i++) {
            if (dist(newHead, this.state.items[i]) < GRID_SIZE) {
                this.collectItem(i);
            }
        }
    }

    private updateParticles(dt: number) {
        for (let i = this.state.particles.length - 1; i >= 0; i--) {
            const p = this.state.particles[i];
            p.life -= dt * 2; // decay
            p.x += p.velocity.x * dt;
            p.y += p.velocity.y * dt;

            if (p.life <= 0) {
                this.state.particles.splice(i, 1);
            }
        }

        // Dampen Cam Offset
        this.state.camOffset.x *= 0.9;
        this.state.camOffset.y *= 0.9;
        if (Math.abs(this.state.camOffset.x) < 0.5) this.state.camOffset.x = 0;
        if (Math.abs(this.state.camOffset.y) < 0.5) this.state.camOffset.y = 0;
    }

    private spawnParticles(pos: Vector2D, count: number, color: string) {
        for (let i = 0; i < count; i++) {
            const angle = Math.random() * Math.PI * 2;
            const speed = Math.random() * 100 + 50;
            this.state.particles.push({
                id: getNextId(),
                x: pos.x,
                y: pos.y,
                velocity: {
                    x: Math.cos(angle) * speed,
                    y: Math.sin(angle) * speed
                },
                life: 1.0,
                color: color
            });
        }
    }

    private collectItem(index: number) {
        const item = this.state.items[index];
        this.spawnParticles(item, 20, COLORS.PARTICLE_FOOD);

        this.state.items.splice(index, 1);
        this.state.score += 10;
        // Grow snake
        const tail = this.state.snake[this.state.snake.length - 1];
        // Add multiple segments to prevent "snapping"
        for (let k = 0; k < 5; k++) {
            this.state.snake.push({ ...tail, id: getNextId() });
        }
        this.spawnItem();

        // Maybe spawn gravity well
        if (Math.random() > 0.7) this.spawnWell();
    }

    private spawnItem() {
        // Random position
        this.state.items.push({
            x: Math.random() * (CANVAS_WIDTH - 40) + 20,
            y: Math.random() * (CANVAS_HEIGHT - 40) + 20,
            type: 'FOOD',
            id: getNextId(),
        });
    }

    private spawnWell() {
        this.state.wells.push({
            x: Math.random() * (CANVAS_WIDTH - 100) + 50,
            y: Math.random() * (CANVAS_HEIGHT - 100) + 50,
            id: getNextId(),
            strength: 50,
            radius: 150,
        });
    }

    private addShake(amount: number) {
        this.state.camOffset.x = (Math.random() - 0.5) * amount;
        this.state.camOffset.y = (Math.random() - 0.5) * amount;
    }

    private gameOver() {
        this.state.status = 'GAME_OVER';
        this.addShake(30);
    }
}
