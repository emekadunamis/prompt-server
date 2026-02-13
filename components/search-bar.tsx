"use client";

import { useRef, useEffect } from "react";
import { Search, X } from "lucide-react";
import { cn } from "@/lib/utils";

interface SearchBarProps {
    value: string;
    onChange: (value: string) => void;
    placeholder?: string;
    className?: string;
}

export function SearchBar({
    value,
    onChange,
    placeholder = "Search prompts...",
    className,
}: SearchBarProps) {
    const inputRef = useRef<HTMLInputElement>(null);

    // Focus on "/" key press
    useEffect(() => {
        const handleKeyDown = (e: KeyboardEvent) => {
            if (
                e.key === "/" &&
                document.activeElement?.tagName !== "INPUT" &&
                document.activeElement?.tagName !== "TEXTAREA"
            ) {
                e.preventDefault();
                inputRef.current?.focus();
            }
        };

        window.addEventListener("keydown", handleKeyDown);
        return () => window.removeEventListener("keydown", handleKeyDown);
    }, []);

    return (
        <div
            className={cn(
                "relative flex items-center w-full max-w-md bg-muted border border-border rounded-lg h-10 transition-all duration-200",
                "focus-within:border-primary focus-within:ring-2 focus-within:ring-primary/15",
                className
            )}
        >
            <Search
                size={15}
                className="absolute left-3 text-muted-foreground pointer-events-none"
            />
            <input
                ref={inputRef}
                type="text"
                value={value}
                onChange={(e) => onChange(e.target.value)}
                placeholder={placeholder}
                className="w-full bg-transparent pl-9 pr-12 font-mono text-sm text-foreground placeholder:text-muted-foreground outline-none border-none h-full"
            />

            {value ? (
                <button
                    onClick={() => {
                        onChange("");
                        inputRef.current?.focus();
                    }}
                    className="absolute right-3 text-muted-foreground hover:text-foreground cursor-pointer transition-colors p-1"
                >
                    <X size={14} />
                </button>
            ) : (
                <span className="absolute right-3 bg-accent text-muted-foreground text-[10px] font-bold px-1.5 py-0.5 rounded border border-border/50 pointer-events-none">
                    ⌘K
                </span>
            )}
        </div>
    );
}
