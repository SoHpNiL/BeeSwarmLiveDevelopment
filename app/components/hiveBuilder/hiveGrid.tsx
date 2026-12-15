"use client";

import { displayCell, FACE_CLIP_POINTS, HIVE_COLUMNS, HIVE_ROWS, HIVE_WIDTH, HIVE_HEIGHT } from './cell';
import { beeFaceColor, beeImage, beeName, beeRarity, RARITY_BACKGROUND, tintFilterId, tintMatrix } from './beeHelpers';
import type { HiveSlot } from './beeHelpers';

type HiveGridProps = {
    hive: HiveSlot[];
    onCellClick: (id: number) => void;
};

// Middle column: the 5x10 hive grid. Clicking a cell tells the page to place the selected bee there.
export default function HiveGrid({ hive, onCellClick }: HiveGridProps) {
    const HIVE_PADDING = 2;

    // One tint filter per face colour in the hive (several cells with the same colour share it)
    const faceColors = new Set<string>();

    const cells = [];
    const levels = []; // drawn after every cell, so the numbers sit on top of everything
    for (let y = 0; y < HIVE_ROWS; y++) {
        for (let x = 0; x < HIVE_COLUMNS; x++) {
            const id = y * HIVE_COLUMNS + x;
            const cell = displayCell(x, y, id);
            const slot = hive[id];
            const bee = slot?.bee ?? null;
            const gifted = slot?.gifted ?? false;
            const level = slot?.level; // undefined for bees saved before levels existed

            // Filled cells take their bee's rarity colour; empty cells keep the grid's dark fill
            const rarity = bee ? beeRarity(bee) : undefined;
            const fill = rarity ? RARITY_BACKGROUND[rarity] : undefined;
            const image = bee ? beeImage(bee) : undefined;
            const faceColor = bee ? beeFaceColor(bee) : undefined;
            if (faceColor) faceColors.add(faceColor);

            // Image size inside the cell (a cell is 40 wide and ~34.6 tall)
            const size = 28;

            if (bee && level !== undefined) {
                levels.push(
                    // Level, middle left of the cell: white with a dark outline so it reads on every rarity colour
                    <text
                        key={id}
                        x={cell.cx - 13}
                        y={cell.cy}
                        textAnchor="middle"
                        dominantBaseline="central"
                        fontSize="8"
                        fontWeight="800"
                        fill="#ffffff"
                        stroke="#1f1f1d"
                        strokeWidth="2"
                        strokeLinejoin="round"
                        paintOrder="stroke"
                        aria-hidden="true"
                    >
                        {level}
                    </text>
                );
            }

            cells.push(
                <g
                    key={id}
                    role="button"
                    tabIndex={0}
                    aria-label={`Cell ${id + 1}: ${bee ? `${gifted ? "gifted " : ""}${beeName(bee)}${level ? `, level ${level}` : ""}` : "empty"}`}
                    onClick={() => onCellClick(id)}
                    onKeyDown={(e) => {
                        if (e.key === "Enter" || e.key === " ") {
                            e.preventDefault();
                            onCellClick(id);
                        }
                    }}
                    className="group cursor-pointer outline-none"
                >
                    <polygon
                        points={cell.points}
                        fill={fill}
                        className={`transition-[fill,opacity] group-focus-visible:stroke-amber-400 ${fill ? "group-hover:opacity-80" : "group-hover:fill-[#494941]"}`}
                    />
                    {bee && image && (
                        // Moved to the cell's centre so the shared hexagon clip lines up with this cell
                        <g transform={`translate(${cell.cx} ${cell.cy})`}>
                            {/* redoes animation whenever key changes */}
                            <g key={`${bee}-${gifted}-${level}`} className="bee-place">
                                <g clipPath="url(#cell-face-clip)">
                                    <image
                                        href={image}
                                        x={-size / 2}
                                        y={-size / 2}
                                        width={size}
                                        height={size}
                                        filter={faceColor ? `url(#${tintFilterId(faceColor)})` : undefined}
                                    />
                                </g>
                            </g>
                        </g>
                    )}
                    {bee && !image && (
                        <g transform={`translate(${cell.cx} ${cell.cy})`}>
                            <text
                                key={`${bee}-${gifted}-${level}`}
                                className="bee-place"
                                textAnchor="middle"
                                dominantBaseline="central"
                                fontSize="9"
                                fontWeight="700"
                                fill={fill ? "#1f1f1d" : "#fbbf24"} // dark text on the light rarity colours
                                stroke="none"
                            >
                                {beeName(bee).split(" ")[0].slice(0, 4)}
                            </text>
                        </g>
                    )}
                    {gifted && (
                        // Yellow outline just inside the edge; drawn last so it sits on top of the face
                        <polygon
                            points={cell.innerPoints}
                            fill="none"
                            stroke="#FFE824"
                            filter="url(#gifted-glow)"
                            strokeWidth="2.25"
                            pointerEvents="none"
                        />
                    )}
                </g>
            );
        }
    }

    return (
        <svg
            role="group"
            aria-label="Hive grid, 5 by 10 cells"
            viewBox={`${-HIVE_PADDING} ${-HIVE_PADDING} ${HIVE_WIDTH + HIVE_PADDING * 2} ${HIVE_HEIGHT + HIVE_PADDING * 2}`}
            className="mx-auto mt-4 h-auto w-full max-w-xs"
        >
            <defs>
                {/* Hexagon the size of one cell (minus the border), centred on (0, 0): keeps each face inside its own cell */}
                <clipPath id="cell-face-clip">
                    <polygon points={FACE_CLIP_POINTS} />
                </clipPath>

                {/* Soft yellow glow around the gifted outline: a blurred copy of the line drawn under the sharp one */}
                <filter id="gifted-glow" x="-50%" y="-50%" width="200%" height="200%">
                    <feGaussianBlur in="SourceGraphic" stdDeviation="1.2" result="blur" />
                    <feMerge>
                        <feMergeNode in="blur" />
                        <feMergeNode in="SourceGraphic" />
                    </feMerge>
                </filter>

                {[...faceColors].map((color) => (
                    <filter key={color} id={tintFilterId(color)} colorInterpolationFilters="sRGB">
                        <feColorMatrix type="matrix" values={tintMatrix(color)} />
                    </filter>
                ))}
            </defs>

            <g fill="#30302E" stroke="#000000" strokeWidth="1.5" strokeLinejoin="round">
                {cells}
            </g>

            <g pointerEvents="none">
                {levels}
            </g>
        </svg>
    );
}
