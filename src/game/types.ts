export type Vector2D = {
    x: number;
    y: number;
};

export type Direction = 'UP' | 'DOWN' | 'LEFT' | 'RIGHT';

export type GameStatus = 'IDLE' | 'PLAYING' | 'PAUSED' | 'GAME_OVER';

export interface SnakeSegment extends Vector2D {
    id: string; // unique ID for rendering optimization (keys)
}

export interface Item extends Vector2D {
    type: 'FOOD' | 'SPEED_UP' | 'SLOW_DOWN';
    id: string;
}

export interface GravityWell extends Vector2D {
    id: string;
    strength: number; // positive = attraction, negative = repulsion
    radius: number; // effect radius
}

export interface GameState {
    status: GameStatus;
    snake: SnakeSegment[];
    direction: Direction;
    nextDirection: Direction; // buffer for input
    score: number;
    highScore: number;
    items: Item[];
    wells: GravityWell[];
    particles: Particle[];
    camOffset: Vector2D;
    dashCooldown: number;
    isDashing: boolean;
}

export interface Particle extends Vector2D {
    id: string;
    velocity: Vector2D;
    life: number; // 0-1
    color: string;
}
