/*
Function: Works out where one flat-top hexagon cell sits in the 5 x 10 hive grid.
          Each cell's points go straight into an SVG <polygon points={...} />.
*/

export const HIVE_COLUMNS = 5;
export const HIVE_ROWS = 10;

// Radius of one cell: distance from its centre to any corner
export const CELL_RADIUS = 20;

const CELL_WIDTH = CELL_RADIUS * 2;                // corner to corner, left to right
const CELL_HEIGHT = CELL_RADIUS * Math.sqrt(3);    // flat top to flat bottom

// Size of the whole grid, for the parent <svg viewBox="0 0 HIVE_WIDTH HIVE_HEIGHT">
export const HIVE_WIDTH = (HIVE_COLUMNS - 1) * CELL_RADIUS * 1.5 + CELL_WIDTH;
export const HIVE_HEIGHT = HIVE_ROWS * CELL_HEIGHT + CELL_HEIGHT / 2;

export type Cell = {
    cx: number;      // centre, e.g. for placing a bee image on the cell
    cy: number;
    points: string;  // the six corners for an SVG <polygon>
};

// x = column (0 to 4), y = row (0 to 9)
export function displayCell(x: number, y: number, id: number): Cell {
    // Flat-top hexagons interlock by shifting every odd column down half a cell
    const cx = CELL_RADIUS + x * CELL_RADIUS * 1.5;
    const cy = CELL_HEIGHT / 2 + y * CELL_HEIGHT + (x % 2 === 1 ? CELL_HEIGHT / 2 : 0);

    const halfW = CELL_RADIUS;
    const halfH = CELL_HEIGHT / 2;

    // Corners clockwise from the left point
    const corners = [
        [cx - halfW, cy],
        [cx - halfW / 2, cy - halfH],
        [cx + halfW / 2, cy - halfH],
        [cx + halfW, cy],
        [cx + halfW / 2, cy + halfH],
        [cx - halfW / 2, cy + halfH],
    ];

    const points = corners.map(([px, py]) => `${px.toFixed(2)},${py.toFixed(2)}`).join(" ");

    return { cx, cy, points };
}
