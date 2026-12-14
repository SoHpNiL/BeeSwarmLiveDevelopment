"use client";

import { displayCell, HIVE_COLUMNS, HIVE_ROWS, HIVE_WIDTH, HIVE_HEIGHT } from './cell';
import { beeFaceColor, beeImage, beeName, beeRarity, RARITY_FILL, tintFilterId, tintMatrix } from './beeHelpers';

type HiveGridProps = {
    hive: (string | null)[];
    onCellClick: (id: number) => void;
};

// Middle column: the 5x10 hive grid. Clicking a cell tells the page to place the selected bee there.
export default function HiveGrid({ hive, onCellClick }: HiveGridProps) {
    const HIVE_PADDING = 2;

    // One tint filter per face colour in the hive (several cells with the same colour share it)
    const faceColors = new Set<string>();

    const cells = [];
    for (let y = 0; y < HIVE_ROWS; y++) {
        for (let x = 0; x < HIVE_COLUMNS; x++) {
            const id = y * HIVE_COLUMNS + x;
            const cell = displayCell(x, y, id);
            const bee = hive[id];

            // Filled cells take their bee's rarity colour; empty cells keep the grid's dark fill
            const rarity = bee ? beeRarity(bee) : undefined;
            const fill = rarity ? RARITY_FILL[rarity] : undefined;
            const image = bee ? beeImage(bee) : undefined;
            const faceColor = bee ? beeFaceColor(bee) : undefined;
            if (faceColor) faceColors.add(faceColor);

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
                    {bee && image && (
                        <image
                            href={image}
                            x={cell.cx - size / 2}
                            y={cell.cy - size / 2}
                            width={size}
                            height={size}
                            filter={faceColor ? `url(#${tintFilterId(faceColor)})` : undefined}
                        />
                    )}
                    {bee && !image && (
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
            <defs>
                {[...faceColors].map((color) => (
                    <filter key={color} id={tintFilterId(color)} colorInterpolationFilters="sRGB">
                        <feColorMatrix type="matrix" values={tintMatrix(color)} />
                    </filter>
                ))}
            </defs>

            <g fill="#30302E" stroke="#000000" strokeWidth="1.5" strokeLinejoin="round">
                {cells}
            </g>
        </svg>
    );
}
