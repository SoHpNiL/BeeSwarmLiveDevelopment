import Image from 'next/image';

type BeeTileProps = {
    image?: string;     // from bees.ts; undefined if the bee has no picture yet
    name: string;
    gift: string;
    rarity: string;
    selected: boolean;
    onSelect: () => void;
    inHive?: boolean;   // one-of-a-kind bee that's already placed: shown greyed out and can't be picked
    showGift?: boolean; // gifted mode is on: show the bee's gifted ability under its name
};

// One square box in the Bee Library with the bee's picture, name, and gifted ability
export default function BeeTile({ image, name, gift, rarity, selected, onSelect, inHive = false, showGift = false }: BeeTileProps) {
    return (
        <button
            type="button"
            aria-pressed={selected}
            onClick={onSelect}
            disabled={inHive}
            title={inHive ? `Already in your hive!` : `${name}: ${gift} (${rarity})`}
            className={`relative flex aspect-square w-full flex-col items-center justify-center gap-0.5 overflow-hidden rounded-xl bg-[#30302E] p-2 text-center transition-colors focus-visible:outline-2 focus-visible:outline-amber-400 ${inHive ? "cursor-not-allowed opacity-40 ring-1 ring-white/10" : selected ? "ring-2 ring-amber-500 bg-amber-600/25" : "ring-1 ring-white/10 hover:bg-white/5"}`}
        >
            {image ? (
                <Image
                    src={image}
                    alt=""
                    width={64}
                    height={64}
                    className="h-2/5 w-auto max-w-full shrink-0 object-contain"
                />
            ) : (
                <span className="flex h-2/5 shrink-0 items-center text-lg font-extrabold text-amber-400" aria-hidden="true">
                    {name.split(" ")[0].slice(0, 4)}
                </span>
            )}

            <span className="text-xs font-semibold leading-tight">{name}</span>
            {/* Gifted ability text */}
            <span
                aria-hidden={!showGift}
                className={`grid transition-[grid-template-rows,opacity] duration-300 ease-out motion-reduce:transition-none ${showGift ? "grid-rows-[1fr] opacity-100" : "grid-rows-[0fr] opacity-0"}`}
            >
                <span className="overflow-hidden">
                    <span className={`line-clamp-2 text-[10px] leading-tight text-amber-400 transition-transform duration-300 ease-out motion-reduce:transition-none ${showGift ? "translate-y-0" : "-translate-y-full"}`}>
                        <span aria-hidden="true"></span>{gift}
                    </span>
                </span>
            </span>
            {inHive && <span className="text-[10px] font-semibold uppercase tracking-wide text-gray-400">In hive</span>}
        </button>
    );
}
