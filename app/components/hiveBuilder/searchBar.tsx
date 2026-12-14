"use client";

type SearchBarProps = {
    value: string;
    onChange: (value: string) => void;
    label: string;          // read out by screen readers, e.g. "Search bees"
    placeholder?: string;
    className?: string;     // width / spacing from the page, e.g. "mt-4 w-1/3"
};

// Rounded search input with a magnifying glass. The parent keeps the text in state.
export default function SearchBar({ value, onChange, label, placeholder, className = "" }: SearchBarProps) {
    return (
        <div className={`relative ${className}`}>
            <svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="pointer-events-none absolute left-4 top-1/2 h-5 w-5 -translate-y-1/2 text-gray-400">
                <circle cx="11" cy="11" r="7" />
                <path d="m20 20-3.5-3.5" />
            </svg>
            <input
                type="search"
                aria-label={label}
                placeholder={placeholder}
                value={value}
                onChange={(e) => onChange(e.target.value)}
                className="w-full rounded-full bg-[#30302E] py-2.5 pl-11 pr-4 text-gray-100 placeholder:text-gray-500 ring-1 ring-white/10 focus:outline-none focus:ring-2 focus:ring-amber-400"
            />
        </div>
    );
}
