"use client";

import { useState } from "react";
import {
    Library,
    Star,
    Clock,
    Plus,
    Folder,
    Code,
    Terminal,
    Layers,
    Check,
    X,
} from "lucide-react";
import { cn } from "@/lib/utils";
import { ThemeToggle } from "@/components/theme-toggle";
import { Category, SearchFilters } from "@/lib/types";

interface SidebarProps {
    categories: Category[];
    activeFilter: SearchFilters;
    totalCount: number;
    onSelectCategory: (id: string | null) => void;
    onToggleFavorites: () => void;
    onToggleRecent: () => void;
    onAddCategory: (name: string) => void;
    className?: string;
}

// Map icons to category names (simple heuristic for now)
const getCategoryIcon = (name: string) => {
    const n = name.toLowerCase();
    if (n.includes("react") || n.includes("frontend")) return <Code size={16} />;
    if (n.includes("css") || n.includes("ui")) return <Layers size={16} />;
    if (n.includes("backend") || n.includes("api")) return <Terminal size={16} />;
    return <Folder size={16} />;
};

export default function Sidebar({
    categories,
    activeFilter,
    totalCount,
    onSelectCategory,
    onToggleFavorites,
    onToggleRecent,
    onAddCategory,
    className,
}: SidebarProps) {
    const [isAdding, setIsAdding] = useState(false);
    const [newCategoryName, setNewCategoryName] = useState("");

    const handleAddSubmit = (e?: React.FormEvent) => {
        e?.preventDefault();
        if (newCategoryName.trim()) {
            onAddCategory(newCategoryName.trim());
            setNewCategoryName("");
            setIsAdding(false);
        }
    };

    const handleKeyDown = (e: React.KeyboardEvent) => {
        if (e.key === "Enter") handleAddSubmit();
        if (e.key === "Escape") {
            setIsAdding(false);
            setNewCategoryName("");
        }
    };

    return (
        <aside
            className={cn(
                "w-64 border-r border-border bg-card/50 flex flex-col h-full",
                className
            )}
        >
            <div className="p-4 space-y-1">
                {/* All Prompts */}
                <button
                    onClick={() => {
                        onSelectCategory(null);
                    }}
                    className={cn(
                        "w-full flex items-center justify-between px-3 py-2 rounded-md text-sm font-medium transition-colors",
                        activeFilter.categoryId === null &&
                            !activeFilter.showFavorites &&
                            !activeFilter.showRecent
                            ? "bg-primary text-primary-foreground border-l-2 border-primary-foreground/40 pl-[10px]"
                            : "text-muted-foreground hover:bg-accent hover:text-foreground"
                    )}
                >
                    <div className="flex items-center gap-2.5">
                        <Library size={16} />
                        <span>All Prompts</span>
                    </div>
                    <span
                        className={cn(
                            "text-xs px-1.5 py-0.5 rounded-full",
                            activeFilter.categoryId === null &&
                                !activeFilter.showFavorites &&
                                !activeFilter.showRecent
                                ? "bg-primary-foreground/20 text-primary-foreground"
                                : "bg-muted text-muted-foreground"
                        )}
                    >
                        {totalCount}
                    </span>
                </button>

                {/* Favorites */}
                <button
                    onClick={onToggleFavorites}
                    className={cn(
                        "w-full flex items-center justify-between px-3 py-2 rounded-md text-sm font-medium transition-colors",
                        activeFilter.showFavorites
                            ? "bg-primary text-primary-foreground border-l-2 border-primary-foreground/40 pl-[10px]"
                            : "text-muted-foreground hover:bg-accent hover:text-foreground"
                    )}
                >
                    <div className="flex items-center gap-2.5">
                        <Star size={16} />
                        <span>Favorites</span>
                    </div>
                </button>

                {/* Recent */}
                <button
                    onClick={onToggleRecent}
                    className={cn(
                        "w-full flex items-center justify-between px-3 py-2 rounded-md text-sm font-medium transition-colors",
                        activeFilter.showRecent
                            ? "bg-primary text-primary-foreground border-l-2 border-primary-foreground/40 pl-[10px]"
                            : "text-muted-foreground hover:bg-accent hover:text-foreground"
                    )}
                >
                    <div className="flex items-center gap-2.5">
                        <Clock size={16} />
                        <span>Recent</span>
                    </div>
                </button>
            </div>

            <div className="px-4 py-2 flex-1 overflow-y-auto">
                <h3 className="text-[11px] font-semibold text-muted-foreground uppercase tracking-wider mb-2 px-3">
                    Categories
                </h3>
                <div className="space-y-0.5">
                    {categories.map((cat) => (
                        <button
                            key={cat.id}
                            onClick={() => onSelectCategory(cat.id)}
                            className={cn(
                                "w-full flex items-center justify-between px-3 py-2 rounded-md text-sm transition-colors group",
                                activeFilter.categoryId === cat.id
                                    ? "bg-primary text-primary-foreground border-l-2 border-primary-foreground/40 pl-[10px] font-medium"
                                    : "text-muted-foreground hover:bg-accent hover:text-foreground"
                            )}
                        >
                            <div className="flex items-center gap-2.5">
                                {/* Dynamically get icon or use default */}
                                {getCategoryIcon(cat.name)}
                                <span className="truncate max-w-[120px]">{cat.name}</span>
                            </div>
                            {cat.promptCount > 0 && (
                                <span
                                    className={cn(
                                        "text-[10px] px-1.5 py-0.5 rounded-full transition-opacity",
                                        activeFilter.categoryId === cat.id
                                            ? "bg-primary-foreground/20 text-primary-foreground"
                                            : "bg-muted text-muted-foreground group-hover:bg-muted/80"
                                    )}
                                >
                                    {cat.promptCount}
                                </span>
                            )}
                        </button>
                    ))}
                </div>

                {/* New Category Input */}
                {isAdding ? (
                    <div className="mt-2 px-3 flex items-center gap-2 animate-in fade-in slide-in-from-top-1 duration-200">
                        <div className="relative w-full">
                            <input
                                autoFocus
                                type="text"
                                placeholder="Name..."
                                value={newCategoryName}
                                onChange={(e) => setNewCategoryName(e.target.value)}
                                onKeyDown={handleKeyDown}
                                className="w-full bg-muted/50 border border-primary/50 rounded-md text-sm px-2 py-1.5 outline-none text-foreground placeholder:text-muted-foreground"
                            />
                            <div className="absolute right-1 top-1/2 -translate-y-1/2 flex gap-0.5">
                                <button
                                    onClick={() => handleAddSubmit()}
                                    className="p-0.5 hover:bg-primary hover:text-primary-foreground rounded text-muted-foreground transition-colors"
                                >
                                    <Check size={12} />
                                </button>
                                <button
                                    onClick={() => {
                                        setIsAdding(false);
                                        setNewCategoryName("");
                                    }}
                                    className="p-0.5 hover:bg-destructive hover:text-destructive-foreground rounded text-muted-foreground transition-colors"
                                >
                                    <X size={12} />
                                </button>
                            </div>
                        </div>
                    </div>
                ) : (
                    <button
                        onClick={() => setIsAdding(true)}
                        className="w-full flex items-center gap-2 px-3 py-2 mt-1 rounded-md text-xs font-medium text-muted-foreground hover:text-foreground hover:bg-accent transition-colors"
                    >
                        <Plus size={14} />
                        <span>New Category</span>
                    </button>
                )}
            </div>

            <div className="p-4 border-t border-border mt-auto flex items-center justify-between">
                <div className="text-xs text-muted-foreground font-mono">v0.1.0</div>
                <ThemeToggle />
            </div>
        </aside>
    );
}
