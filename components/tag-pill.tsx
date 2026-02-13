import { cn } from "@/lib/utils";
import { X } from "lucide-react";

interface TagPillProps {
    label: string;
    variant?: "default" | "removable" | "clickable" | "active";
    colorKey?: string; // e.g. "frontend", "python" to map to specific colors
    onRemove?: () => void;
    onClick?: () => void;
    className?: string;
}

// Map category IDs to specific color styles
const COLOR_MAP: Record<string, string> = {
    frontend: "bg-cyan-500/20 text-cyan-400 border-cyan-500/30",
    python: "bg-blue-500/20 text-blue-400 border-blue-500/30",
    devops: "bg-red-500/20 text-red-400 border-red-500/30",
    refactoring: "bg-purple-500/20 text-purple-400 border-purple-500/30",
    system: "bg-yellow-500/20 text-yellow-400 border-yellow-500/30",
};

export function TagPill({
    label,
    variant = "default",
    colorKey,
    onRemove,
    onClick,
    className,
}: TagPillProps) {
    // Determine base color classes
    let colorClasses = "bg-secondary text-secondary-foreground border-transparent";

    if (colorKey && COLOR_MAP[colorKey]) {
        colorClasses = COLOR_MAP[colorKey];
    } else if (variant === "active") {
        colorClasses = "bg-primary text-primary-foreground border-primary";
    }

    return (
        <span
            onClick={variant === "clickable" || variant === "active" ? onClick : undefined}
            className={cn(
                "inline-flex items-center gap-1.5 px-2.5 py-1 rounded-[calc(var(--radius)-4px)]",
                "font-mono text-[11px] font-semibold uppercase tracking-wider border",
                "transition-all duration-150 select-none",
                colorClasses,
                {
                    "cursor-pointer hover:brightness-110 hover:scale-[1.02] active:scale-95":
                        variant === "clickable",
                    "cursor-pointer hover:brightness-110 shadow-sm": variant === "active",
                    "pr-1.5": variant === "removable",
                },
                className
            )}
        >
            {label}
            {variant === "removable" && onRemove && (
                <button
                    type="button"
                    onClick={(e) => {
                        e.stopPropagation();
                        onRemove();
                    }}
                    className="ml-0.5 p-0.5 rounded-full hover:bg-black/20 text-current/70 hover:text-current transition-colors"
                >
                    <X size={12} strokeWidth={3} />
                </button>
            )}
        </span>
    );
}
