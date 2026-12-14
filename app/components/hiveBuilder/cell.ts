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

// How far in from the edge the gifted outline sits
const INNER_INSET = 1.875; // half the black border (0.75) + half the yellow line (1.125), so the two just touch

// How far in from the edge a bee's face is clipped: half the black border, so the face never covers the border
const FACE_INSET = 0.75;

export type Cell = {
    cx: number;           // centre, e.g. for placing a bee image on the cell
    cy: number;
    points: string;       // the six corners for an SVG <polygon>
    innerPoints: string;  // a slightly smaller hexagon inside it, for the gifted outline
};

// The six corners of a flat-top hexagon around (cx, cy), clockwise from the left point
function hexPoints(cx: number, cy: number, radius: number): string {
    const halfW = radius;
    const halfH = (radius * Math.sqrt(3)) / 2;

    const corners = [
        [cx - halfW, cy],
        [cx - halfW / 2, cy - halfH],
        [cx + halfW / 2, cy - halfH],
        [cx + halfW, cy],
        [cx + halfW / 2, cy + halfH],
        [cx - halfW / 2, cy + halfH],
    ];

    return corners.map(([px, py]) => `${px.toFixed(2)},${py.toFixed(2)}`).join(" ");
}

// One hexagon centred on (0, 0), used as a shared clip path so a bee's face never spills out of its cell.
// Each face is drawn inside a <g transform="translate(cx, cy)">, so this one shape fits every cell.
export const FACE_CLIP_POINTS = hexPoints(0, 0, CELL_RADIUS - FACE_INSET);

// x = column (0 to 4), y = row (0 to 9)
export function displayCell(x: number, y: number, id: number): Cell {
    // Flat-top hexagons interlock by shifting every other column down half a cell:
    // the left, middle and right columns (0, 2, 4) sit lower; columns 1 and 3 sit higher
    const cx = CELL_RADIUS + x * CELL_RADIUS * 1.5;
    const cy = CELL_HEIGHT / 2 + y * CELL_HEIGHT + (x % 2 === 0 ? CELL_HEIGHT / 2 : 0);

    return {
        cx,
        cy,
        points: hexPoints(cx, cy, CELL_RADIUS),
        innerPoints: hexPoints(cx, cy, CELL_RADIUS - INNER_INSET),
    };
}
