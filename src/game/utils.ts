import type { Vector2D } from './types';

export const add = (v1: Vector2D, v2: Vector2D): Vector2D => ({
    x: v1.x + v2.x,
    y: v1.y + v2.y,
});

export const sub = (v1: Vector2D, v2: Vector2D): Vector2D => ({
    x: v1.x - v2.x,
    y: v1.y - v2.y,
});

export const scale = (v: Vector2D, s: number): Vector2D => ({
    x: v.x * s,
    y: v.y * s,
});

export const mag = (v: Vector2D): number => Math.sqrt(v.x * v.x + v.y * v.y);

export const normalize = (v: Vector2D): Vector2D => {
    const m = mag(v);
    return m === 0 ? { x: 0, y: 0 } : scale(v, 1 / m);
};

export const dist = (v1: Vector2D, v2: Vector2D): number => mag(sub(v1, v2));

export const checkCollision = (
    p1: Vector2D,
    r1: number,
    p2: Vector2D,
    r2: number
): boolean => {
    return dist(p1, p2) < r1 + r2;
};
