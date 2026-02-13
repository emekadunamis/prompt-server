"use client";

import { useState, useRef, useEffect } from "react";
import { CopyButton } from "./copy-button";
import { TagPill } from "./tag-pill";
import { Prompt, Category } from "@/lib/types";
import { timeAgo } from "@/lib/utils";
import {
    Star,
    StarOff,
    MoreHorizontal,
    Pencil,
    Trash2,
} from "lucide-react";
import { cn } from "@/lib/utils";
import { motion, AnimatePresence } from "framer-motion";
import { cardVariants } from "@/lib/animations";

interface PromptCardProps {
    prompt: Prompt;
    category?: Category;
    index?: number; // Added for staggered animation
    onCopy: (id: string) => Promise<void>;
    onEdit: (id: string) => void;
    onDelete: (id: string) => void;
    onStar: (id: string) => Promise<void>;
    onDetail?: (prompt: Prompt) => void; // Optional for now to avoid breaking other usages if any
}

export function PromptCard({
    prompt,
    category,
    index = 0,
    onCopy,
    onEdit,
    onDelete,
    onStar,
    onDetail,
}: PromptCardProps) {
    const [menuOpen, setMenuOpen] = useState(false);
    const menuRef = useRef<HTMLDivElement>(null);

    // Close menu on outside click
    useEffect(() => {
        const handleClickOutside = (event: MouseEvent) => {
            if (menuRef.current && !menuRef.current.contains(event.target as Node)) {
                setMenuOpen(false);
            }
        };

        if (menuOpen) {
            document.addEventListener("mousedown", handleClickOutside);
        }
        return () => {
            document.removeEventListener("mousedown", handleClickOutside);
        };
    }, [menuOpen]);

    // Syntax highlighting helper (simple heuristics)
    const renderContent = (text: string) => {
        // Detect code-like content
        const isCode =
            text.includes("import ") ||
            text.includes("const ") ||
            text.includes("function") ||
            text.includes("=>") ||
            text.includes("SELECT ") ||
            text.includes("class ") ||
            text.includes("def ");

        if (!isCode) {
            return (
                <p className="font-mono text-[13px] text-muted-foreground leading-relaxed line-clamp-3 whitespace-pre-wrap">
                    {text}
                </p>
            );
        }

        return (
            <div className="bg-muted/50 rounded-md p-2 overflow-hidden border border-border/50">
                <pre className="font-mono text-[12px] leading-relaxed overflow-hidden text-muted-foreground">
                    {text.split("\n").map((line, i) => {
                        // Very basic syntax highlighting for common keywords
                        const highlighted = line
                            .replace(
                                /\b(const|let|var|import|from|return|def|class|if|else|for|while|SELECT|FROM|WHERE|JOIN)\b/g,
                                '<span class="text-blue-400">$1</span>'
                            )
                            .replace(
                                /(['"`].*?['"`])/g,
                                '<span class="text-emerald-400">$1</span>'
                            )
                            .replace(
                                /(\/\/.*$|#.*$)/g,
                                '<span class="text-stone-500 italic">$1</span>'
                            )
                            .replace(
                                /\b([a-zA-Z0-9_]+)\(/g,
                                '<span class="text-yellow-400">$1</span>('
                            );

                        return (
                            <div
                                key={i}
                                dangerouslySetInnerHTML={{ __html: highlighted || "&nbsp;" }}
                            />
                        );
                    })}
                </pre>
            </div>
        );
    };

    return (
        <motion.div
            onClick={() => onDetail?.(prompt)}
            variants={cardVariants}
            initial="hidden"
            animate="visible"
            exit="exit"
            custom={index}
            layout
            layoutId={prompt.id}
            whileHover={{ y: -2, transition: { duration: 0.15 } }}
            className="group relative bg-card border border-border rounded-lg p-5 flex flex-col min-h-[180px] shadow-sm hover:shadow-lg hover:border-primary/30 cursor-pointer"
        >
            {/* SECTION 1: TOP ROW (Tags + Actions) */}
            <div className="flex items-start justify-between mb-3 min-h-[28px]">
                {/* Left: Tags */}
                <div className="flex flex-wrap gap-1.5 max-w-[70%]">
                    {prompt.tags.map((tag) => (
                        <TagPill
                            key={tag}
                            label={tag}
                            colorKey={prompt.categoryId}
                            variant="default"
                        />
                    ))}
                </div>

                {/* Right: Actions (Visible on hover) */}
                <div className="flex items-center gap-1 opacity-0 group-hover:opacity-100 transition-opacity duration-200 bg-card pl-2">
                    <motion.button
                        whileTap={{ scale: 0.8 }}
                        onClick={(e) => {
                            e.stopPropagation();
                            onStar(prompt.id);
                        }}
                        className="p-1.5 rounded-md hover:bg-muted text-muted-foreground hover:text-primary transition-colors"
                        title={prompt.isFavorite ? "Unfavorite" : "Favorite"}
                    >
                        <motion.div
                            key={prompt.isFavorite ? "filled" : "empty"}
                            animate={{ scale: prompt.isFavorite ? [1, 1.4, 1] : 1 }}
                            transition={{ duration: 0.3, type: "tween", ease: "easeInOut" }}
                        >
                            {prompt.isFavorite ? (
                                <Star size={16} className="text-primary fill-primary" />
                            ) : (
                                <Star size={16} />
                            )}
                        </motion.div>
                    </motion.button>

                    <div className="relative" ref={menuRef}>
                        <button
                            onClick={(e) => {
                                e.stopPropagation();
                                setMenuOpen(!menuOpen);
                            }}
                            className={cn(
                                "p-1.5 rounded-md hover:bg-muted text-muted-foreground hover:text-foreground transition-colors",
                                menuOpen && "bg-muted text-foreground opacity-100"
                            )}
                        >
                            <MoreHorizontal size={16} />
                        </button>

                        {/* Dropdown Menu */}
                        <AnimatePresence>
                            {menuOpen && (
                                <motion.div
                                    initial={{ opacity: 0, scale: 0.92, y: -4 }}
                                    animate={{
                                        opacity: 1,
                                        scale: 1,
                                        y: 0,
                                        transition: { type: "spring", damping: 24, stiffness: 380 },
                                    }}
                                    exit={{
                                        opacity: 0,
                                        scale: 0.92,
                                        y: -4,
                                        transition: { duration: 0.12 },
                                    }}
                                    className="absolute top-full right-0 mt-1 min-w-[140px] bg-popover border border-border rounded-md shadow-xl z-20 py-1"
                                >
                                    <button
                                        onClick={(e) => {
                                            e.stopPropagation();
                                            onEdit(prompt.id);
                                            setMenuOpen(false);
                                        }}
                                        className="w-full flex items-center gap-2 px-3 py-2 text-sm text-foreground hover:bg-accent font-mono text-left"
                                    >
                                        <Pencil size={14} /> Edit
                                    </button>
                                    <div className="h-px bg-border my-1" />
                                    <button
                                        onClick={(e) => {
                                            e.stopPropagation();
                                            onDelete(prompt.id);
                                            setMenuOpen(false);
                                        }}
                                        className="w-full flex items-center gap-2 px-3 py-2 text-sm text-destructive hover:bg-destructive/10 font-mono text-left"
                                    >
                                        <Trash2 size={14} /> Delete
                                    </button>
                                </motion.div>
                            )}
                        </AnimatePresence>
                    </div>
                </div>
            </div>

            {/* SECTION 2: TITLE */}
            <h3 className="font-mono text-base font-semibold text-foreground leading-snug mb-2 line-clamp-2 group-hover:text-primary transition-colors">
                {prompt.title}
            </h3>

            {/* SECTION 3: CONTENT PREVIEW */}
            <div className="flex-1 mb-4 overflow-hidden relative">
                {renderContent(prompt.content)}
                {/* Gradient fade at bottom if too long */}
                <div className="absolute bottom-0 left-0 right-0 h-6 bg-gradient-to-t from-card to-transparent pointer-events-none" />
            </div>

            {/* SECTION 4: DIVIDER */}
            <div className="h-px bg-border mb-3" />

            {/* SECTION 5: FOOTER */}
            <div className="flex items-center justify-between">
                <div className="flex items-center gap-2 text-[12px] text-muted-foreground font-mono">
                    <span>{timeAgo(prompt.updatedAt)}</span>
                    <span>·</span>
                    <span className={prompt.usageCount === 0 ? "opacity-60" : ""}>
                        {prompt.usageCount > 0
                            ? `Used ${prompt.usageCount}x`
                            : "Never used"}
                    </span>
                </div>

                <motion.div whileTap={{ scale: 0.95 }}>
                    <CopyButton onCopy={() => onCopy(prompt.id)} />
                </motion.div>
            </div>
        </motion.div>
    );
}
