import Image from 'next/image';

type BeeTileProps = {
    image?: string;     // from bees.ts; undefined if the bee has no picture yet
    name: string;
    gift: string;
    rarity: string;
    selected: boolean;
    onSelect: () => void;
};

// One square box in the Bee Library: image (or the start of the name if there's no image yet) and name
export default function BeeTile({ image, name, gift, rarity, selected, onSelect }: BeeTileProps) {
    return (
        <button
            type="button"
            aria-pressed={selected}
            onClick={onSelect}
            title={`${name}: ${gift} (${rarity})`}
            className={`relative flex aspect-square w-full flex-col items-center justify-center gap-1 rounded-xl bg-[#30302E] p-2 text-center transition-colors focus-visible:outline-2 focus-visible:outline-amber-400 ${selected ? "ring-2 ring-amber-500 bg-amber-600/25" : "ring-1 ring-white/10 hover:bg-white/5"}`}
        >
            {image ? (
                <Image
                    src={image}
                    alt=""
                    width={64}
                    height={64}
                    className="h-1/2 w-auto object-contain"
                />
            ) : (
                <span className="flex h-1/2 items-center text-lg font-extrabold text-amber-400" aria-hidden="true">
                    {name.split(" ")[0].slice(0, 4)}
                </span>
            )}

            <span className="text-xs font-semibold leading-tight">{name}</span>
        </button>
    );
}
