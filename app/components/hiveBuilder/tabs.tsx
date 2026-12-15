"use client";

type TabsProps<T extends string> = {
    tabs: readonly T[];      // e.g. ["Bee", "Combo", "Beequip"]
    active: T;
    onChange: (tab: T) => void;
    label: string;           // read out by screen readers, e.g. "Library"
};

// Row of equal-width tabs. The bottom border is the separator; one orange bar slides along it to the active tab.
export default function Tabs<T extends string>({ tabs, active, onChange, label }: TabsProps<T>) {
    return (
        <div
            role="tablist"
            aria-label={label}
            className="relative mt-4 grid border-b border-white/10"
            style={{ gridTemplateColumns: `repeat(${tabs.length}, minmax(0, 1fr))` }} // one equal column per tab
        >
            {tabs.map((t) => (
                <button
                    key={t}
                    type="button"
                    role="tab"
                    aria-selected={active === t}
                    onClick={() => onChange(t)}
                    className={`px-3 pb-2.5 pt-1 text-sm font-semibold transition-colors focus-visible:outline-2 focus-visible:outline-amber-400 ${active === t ? "text-amber-400" : "text-gray-300 hover:text-gray-100"}`}
                >
                    {t}
                </button>
            ))}

            {/* One tab wide; translateX(100%) moves it exactly one tab, so tab N sits at N * 100% */}
            <span
                aria-hidden="true"
                className="absolute -bottom-px left-0 h-0.5 bg-amber-500 transition-transform duration-300 ease-out motion-reduce:transition-none"
                style={{ width: `${100 / tabs.length}%`, transform: `translateX(${tabs.indexOf(active) * 100}%)` }}
            />
        </div>
    );
}
