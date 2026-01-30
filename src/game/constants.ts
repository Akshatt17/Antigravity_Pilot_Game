export const CANVAS_WIDTH = 800;
export const CANVAS_HEIGHT = 600;
export const GRID_SIZE = 20;

export const INITIAL_SNAKE_LENGTH = 3;
export const INITIAL_SPEED = 150; // ms per tick (if grid based) OR pixels/sec (if vector based)

// We are going for a vector-based smooth movement but constrained to grid for gameplay simplicity, 
// OR purely grid based? 
// The prompt mentioned "smooth gameplay" and "gravity wells".
// Gravity wells imply physics, which implies continuous coordinates, not simple grid cells.
// Let's go with Continuous Coordinates but Grid Alignment for segments to keep "Snake" feel.
// Actually, for "Gravity Snake", smooth continuous movement is best.

export const SNAKE_SPEED = 200; // pixels per second
export const ROTATION_SPEED = 5; // radians per second (if steering) or instant 90deg?
// Classics like Snake are typically grid-based. Gravity implies physics. 
// PROPOSAL: The snake moves continuously (smoothly). Gravity pulls it off-center.
// You have to steer it.
// Let's stick to a Hybrid: You input 90-degree turns, but the head moves smoothly.
// If gravity pulls you, you drift.

export const GRAVITY_CONSTANT = 2000;
export const WELL_RADIUS = 100;

export const COLORS = {
    SNAKE_HEAD: '#10B981', // Emerald 500
    SNAKE_BODY: '#34D399', // Emerald 400
    FOOD: '#F472B6', // Pink 400
    WELL: '#6366F1', // Indigo 500
    BG: '#0F172A', // Slate 900
    PARTICLE_FOOD: '#Fbcfe8', // Pink 200
    PARTICLE_GENERIC: '#ffffff',
};
