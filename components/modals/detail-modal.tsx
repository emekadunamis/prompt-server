"use client";

import * as Dialog from "@radix-ui/react-dialog";
import {
    X,
    Copy,
    Calendar,
    Tag,
    Share2,
    Eye,
    Pencil,
    Star,
    MoreHorizontal,
    Trash2,
} from "lucide-react";
import { Prompt, Category } from "@/lib/types";
import { TagPill } from "@/components/tag-pill";
import { cn, timeAgo } from "@/lib/utils";
import { motion, AnimatePresence } from "framer-motion";
import { CopyButton } from "@/components/copy-button";
import { backdropVariants, modalVariants } from "@/lib/animations";

interface DetailModalProps {
    isOpen: boolean;
    onClose: () => void;
    prompt?: Prompt;
    category?: Category;
    onEdit: (id: string) => void;
    onDelete: (id: string) => void;
    onStar: (id: string) => Promise<void>;
    onCopy: (id: string) => Promise<void>;
}

export function DetailModal({
    isOpen,
    onClose,
    prompt,
    category,
    onEdit,
    onDelete,
    onStar,
    onCopy,
}: DetailModalProps) {
    if (!prompt) return null;

    return (
        <Dialog.Root open={isOpen} onOpenChange={(open) => !open && onClose()}>
            <AnimatePresence>
                {isOpen && (
                    <Dialog.Portal forceMount>
                        <Dialog.Overlay asChild>
                            <motion.div
                                variants={backdropVariants}
                                initial="hidden"
                                animate="visible"
                                exit="exit"
                                className="fixed inset-0 z-50 bg-background/80 backdrop-blur-sm"
                            />
                        </Dialog.Overlay>
                        <Dialog.Content asChild>
                            <motion.div
                                variants={modalVariants}
                                initial="hidden"
                                animate="visible"
                                exit="exit"
                                className="fixed left-1/2 top-1/2 z-50 w-full max-w-[800px] max-h-[90vh] -translate-x-1/2 -translate-y-1/2 overflow-hidden bg-card border border-border rounded-xl shadow-2xl ring-1 ring-primary/5 outline-none flex flex-col"
                            >
                                {/* HEADER */}
                                <div className="flex items-start justify-between p-6 border-b border-border bg-muted/20">
                                    <div className="space-y-1 pr-8">
                                        <div className="flex items-center gap-2 mb-2">
                                            {category && (
                                                <span className="flex items-center gap-1 text-[11px] font-mono uppercase tracking-wider text-muted-foreground bg-muted px-2 py-0.5 rounded-sm border border-border/50">
                                                    {category.icon} {category.name}
                                                </span>
                                            )}
                                            {prompt.isFavorite && (
                                                <span className="flex items-center gap-1 text-[11px] font-mono uppercase tracking-wider text-primary bg-primary/10 px-2 py-0.5 rounded-sm border border-primary/20">
                                                    <Star size={10} className="fill-primary" /> Favorite
                                                </span>
                                            )}
                                        </div>
                                        <Dialog.Title className="font-mono text-xl md:text-2xl font-semibold text-foreground tracking-tight leading-snug">
                                            {prompt.title}
                                        </Dialog.Title>
                                    </div>
                                    <button
                                        onClick={onClose}
                                        className="p-1.5 rounded-md text-muted-foreground hover:text-foreground hover:bg-accent transition-colors shrink-0"
                                        aria-label="Close dialog"
                                    >
                                        <X size={20} />
                                    </button>
                                </div>

                                {/* SCROLLABLE CONTENT */}
                                <div className="flex-1 overflow-y-auto p-6 md:p-8 space-y-8">
                                    {/* Content Block */}
                                    <div className="relative group">
                                        <div className="absolute right-2 top-2 opacity-0 group-hover:opacity-100 transition-opacity">
                                            <CopyButton onCopy={() => onCopy(prompt.id)} />
                                        </div>
                                        <div className="bg-muted/30 border border-border rounded-lg p-6 font-mono text-[14px] md:text-[15px] leading-relaxed whitespace-pre-wrap text-foreground hover:bg-muted/50 transition-colors">
                                            {prompt.content}
                                        </div>
                                    </div>

                                    {/* Meta Info */}
                                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                                        <div>
                                            <h4 className="text-xs font-mono uppercase tracking-wider text-muted-foreground mb-3 flex items-center gap-2">
                                                <Tag size={12} /> Tags
                                            </h4>
                                            <div className="flex flex-wrap gap-2">
                                                {prompt.tags.length > 0 ? (
                                                    prompt.tags.map((tag) => (
                                                        <TagPill key={tag} label={tag} colorKey={prompt.categoryId} />
                                                    ))
                                                ) : (
                                                    <span className="text-sm text-muted-foreground italic">No tags</span>
                                                )}
                                            </div>
                                        </div>

                                        <div className="space-y-3">
                                            <h4 className="text-xs font-mono uppercase tracking-wider text-muted-foreground mb-3 flex items-center gap-2">
                                                <Calendar size={12} /> Timeline
                                            </h4>
                                            <div className="space-y-2 text-sm text-foreground font-mono">
                                                <div className="flex justify-between border-b border-border/50 pb-2">
                                                    <span className="text-muted-foreground">Created</span>
                                                    <span>{new Date(prompt.createdAt).toLocaleDateString()}</span>
                                                </div>
                                                <div className="flex justify-between border-b border-border/50 pb-2">
                                                    <span className="text-muted-foreground">Last Updated</span>
                                                    <span>{timeAgo(prompt.updatedAt)}</span>
                                                </div>
                                                <div className="flex justify-between">
                                                    <span className="text-muted-foreground">Usage Count</span>
                                                    <span className="bg-muted px-1.5 rounded">{prompt.usageCount}</span>
                                                </div>
                                            </div>
                                        </div>
                                    </div>
                                </div>

                                {/* FOOTER ACTIONS */}
                                <div className="p-4 border-t border-border bg-muted/20 flex items-center justify-between gap-4">
                                    <div className="flex items-center gap-2">
                                        <button
                                            onClick={() => {
                                                onStar(prompt.id);
                                                // Optimistic update handled by onStar, component will re-render
                                            }}
                                            className={cn(
                                                "px-3 py-2 rounded-md font-mono text-xs font-medium border flex items-center gap-2 transition-all",
                                                prompt.isFavorite
                                                    ? "bg-primary/10 border-primary/20 text-primary hover:bg-primary/20"
                                                    : "bg-background border-border text-muted-foreground hover:text-foreground hover:border-foreground/30"
                                            )}
                                        >
                                            <Star size={14} className={prompt.isFavorite ? "fill-current" : ""} />
                                            {prompt.isFavorite ? "Favorited" : "Favorite"}
                                        </button>
                                    </div>

                                    <div className="flex items-center gap-2">
                                        <button
                                            onClick={() => {
                                                onDelete(prompt.id);
                                                onClose();
                                            }}
                                            className="px-3 py-2 rounded-md font-mono text-xs font-medium text-destructive hover:bg-destructive/10 transition-colors flex items-center gap-2"
                                        >
                                            <Trash2 size={14} /> Delete
                                        </button>
                                        <div className="w-px h-4 bg-border" />
                                        <button
                                            onClick={() => {
                                                onEdit(prompt.id);
                                                onClose();
                                            }}
                                            className="px-4 py-2 rounded-md font-mono text-xs font-medium bg-foreground text-background hover:opacity-90 transition-opacity flex items-center gap-2 shadow-sm"
                                        >
                                            <Pencil size={14} /> Edit Prompt
                                        </button>
                                    </div>
                                </div>
                            </motion.div>
                        </Dialog.Content>
                    </Dialog.Portal>
                )}
            </AnimatePresence>
        </Dialog.Root>
    );
}
