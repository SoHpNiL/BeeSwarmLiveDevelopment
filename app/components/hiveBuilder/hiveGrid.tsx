"use client";

import { useState } from 'react';
import { displayCell, HIVE_COLUMNS, HIVE_ROWS, HIVE_WIDTH, HIVE_HEIGHT } from './cell';
import { beeName, beeRarity, RARITY_FILL } from './beeHelpers';

type HiveGridProps = {
    hive: (string | null)[];
    onCellClick: (id: number) => void;
};

// Middle column: the 5x10 hive grid. Clicking a cell tells the page to place the selected bee there.
export default function HiveGrid({ hive, onCellClick }: HiveGridProps) {
    const HIVE_PADDING = 2;

    // Bees whose image isn't in /public yet; those cells show the bee's name instead
    const [missingImages, setMissingImages] = useState<Set<string>>(new Set());

    const cells = [];
    for (let y = 0; y < HIVE_ROWS; y++) {
        for (let x = 0; x < HIVE_COLUMNS; x++) {
            const id = y * HIVE_COLUMNS + x;
            const cell = displayCell(x, y, id);
            const bee = hive[id];

            // Filled cells take their bee's rarity colour; empty cells keep the grid's dark fill
            const rarity = bee ? beeRarity(bee) : undefined;
            const fill = rarity ? RARITY_FILL[rarity] : undefined;

            // Image size inside the cell (a cell is 40 wide and ~34.6 tall)
            const size = 28;

            cells.push(
                <g
                    key={id}
                    role="button"
                    tabIndex={0}
                    aria-label={`Cell ${id + 1}: ${bee ? beeName(bee) : "empty"}`}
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
                    {bee && !missingImages.has(bee) && (
                        <image
                            href={`/${bee}.webp`}
                            x={cell.cx - size / 2}
                            y={cell.cy - size / 2}
                            width={size}
                            height={size}
                            onError={() => setMissingImages((prev) => new Set(prev).add(bee))}
                        />
                    )}
                    {bee && missingImages.has(bee) && (
                        <text
                            x={cell.cx}
                            y={cell.cy}
                            textAnchor="middle"
                            dominantBaseline="central"
                            fontSize="9"
                            fontWeight="700"
                            fill={fill ? "#1f1f1d" : "#fbbf24"} // dark text on the light rarity colours
                            stroke="none"
                        >
                            {beeName(bee).split(" ")[0].slice(0, 4)}
                        </text>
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
            <g fill="#30302E" stroke="#000000" strokeWidth="1.5" strokeLinejoin="round">
                {cells}
            </g>
        </svg>
    );
}
