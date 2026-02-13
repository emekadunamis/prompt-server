"use client";

import { useState, useEffect } from "react";
import * as Dialog from "@radix-ui/react-dialog";
import {
    Zap,
    X,
    Save,
    Loader2,
    CheckCircle2,
    AlertCircle,
    Code,
    Layers,
    Terminal,
    Folder,
} from "lucide-react";
import { Prompt, Category } from "@/lib/types";
import { TagInput } from "@/components/tag-input";
import { cn } from "@/lib/utils";
import { motion, AnimatePresence } from "framer-motion";
import { toast } from "sonner";
import {
    backdropVariants,
    modalVariants,
    shakeVariants,
} from "@/lib/animations";

interface QuickAddModalProps {
    isOpen: boolean;
    onClose: () => void;
    onSave: (
        data: Omit<Prompt, "id" | "createdAt" | "updatedAt" | "usageCount">
    ) => Promise<Prompt | null | undefined | void>;
    categories: Category[];
    editingPrompt?: Prompt;
}

// Map icons to category names
const getCategoryIcon = (name: string) => {
    const n = name.toLowerCase();
    if (n.includes("react") || n.includes("frontend")) return <Code size={14} />;
    if (n.includes("css") || n.includes("ui")) return <Layers size={14} />;
    if (n.includes("backend") || n.includes("api")) return <Terminal size={14} />;
    return <Folder size={14} />;
};

export function QuickAddModal({
    isOpen,
    onClose,
    onSave,
    categories,
    editingPrompt,
}: QuickAddModalProps) {
    // Form State
    const [title, setTitle] = useState("");
    const [content, setContent] = useState("");
    const [tags, setTags] = useState<string[]>([]);
    const [categoryId, setCategoryId] = useState("");

    // UI State
    const [saveState, setSaveState] = useState<"idle" | "saving" | "saved" | "error">("idle");
    const [charCount, setCharCount] = useState(0);
    const [errors, setErrors] = useState<{ content?: string }>({});
    const [isDirty, setIsDirty] = useState(false);

    // Constants
    const isEditMode = !!editingPrompt;
    const MAX_CHARS = 5000;

    // Reset or Pre-fill
    useEffect(() => {
        if (isOpen) {
            if (editingPrompt) {
                setTitle(editingPrompt.title);
                setContent(editingPrompt.content);
                setTags(editingPrompt.tags);
                setCategoryId(editingPrompt.categoryId);
                setCharCount(editingPrompt.content.length);
                setIsDirty(false); // Reset dirty state after pre-fill
            } else {
                // Reset for new
                setTitle("");
                setContent("");
                setTags([]);
                setCategoryId(categories.length > 0 ? categories[0].id : "");
                setCharCount(0);
                setIsDirty(false);
            }
            setSaveState("idle");
            setErrors({});
        }
    }, [isOpen, editingPrompt, categories]);

    // Handle Save
    const handleSave = async () => {
        if (saveState !== "idle" && saveState !== "error") return;

        // Validation
        if (!content.trim()) {
            setErrors({ content: "Prompt content is required" });
            return;
        }

        setSaveState("saving");

        try {
            const finalTitle =
                title.trim() ||
                content.slice(0, 50).split("\n")[0].trim() ||
                "Untitled Prompt";

            await onSave({
                title: finalTitle,
                content,
                tags,
                categoryId: categoryId || (categories[0]?.id ?? ""),
                isFavorite: editingPrompt?.isFavorite ?? false,
            });

            setSaveState("saved");
            toast.success(isEditMode ? "Prompt updated" : "Prompt saved", {
                description: `"${finalTitle}" has been saved to your vault.`,
            });

            setTimeout(() => {
                onClose();
            }, 500); // Shorter delay for smoother feel
        } catch (err) {
            console.error("Save failed", err);
            setSaveState("error");
            toast.error("Failed to save prompt", {
                description: "Please try again.",
            });
            setTimeout(() => setSaveState("idle"), 2000);
        }
    };

    // Keyboard Shortcuts
    useEffect(() => {
        const handleKeyDown = (e: KeyboardEvent) => {
            if (!isOpen) return;

            if ((e.metaKey || e.ctrlKey) && e.key === "Enter") {
                e.preventDefault();
                handleSave();
            }
        };

        window.addEventListener("keydown", handleKeyDown);
        return () => window.removeEventListener("keydown", handleKeyDown);
    }, [isOpen, title, content, tags, categoryId, saveState]);

    // Close handler with check
    const handleClose = () => {
        if (isDirty && content.trim() !== "") {
            toast("Unsaved changes", {
                description: "Your prompt will be lost if you discard.",
                action: {
                    label: "Discard",
                    onClick: () => {
                        setIsDirty(false);
                        onClose();
                    },
                },
                cancel: {
                    label: "Keep editing",
                    onClick: () => { },
                },
                duration: 5000,
            });
            return;
        }
        onClose();
    };

    return (
        <Dialog.Root open={isOpen} onOpenChange={(open) => !open && handleClose()}>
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
                                className="fixed left-1/2 top-1/2 z-50 w-full max-w-[640px] max-h-[90vh] -translate-x-1/2 -translate-y-1/2 overflow-y-auto bg-card border border-border rounded-xl p-8 shadow-2xl ring-1 ring-primary/5 outline-none"
                            >
                                {/* HEADER */}
                                <div className="flex items-start justify-between mb-6">
                                    <div>
                                        <div className="flex items-center gap-2 mb-1">
                                            <Zap className="text-primary" size={20} />
                                            <Dialog.Title className="font-mono text-xl font-semibold text-foreground tracking-tight">
                                                {isEditMode ? "Edit Prompt" : "Quick Add"}
                                            </Dialog.Title>
                                        </div>
                                        <Dialog.Description className="font-mono text-xs text-muted-foreground">
                                            Capture your prompt quickly • Esc to cancel
                                        </Dialog.Description>
                                    </div>
                                    <button
                                        onClick={handleClose}
                                        className="p-1.5 rounded-md text-muted-foreground hover:text-foreground hover:bg-accent transition-colors"
                                        aria-label="Close dialog"
                                    >
                                        <X size={20} />
                                    </button>
                                </div>

                                {/* FORM */}
                                <div className="space-y-5">
                                    {/* FIELD 1: Title */}
                                    <div>
                                        <div className="flex items-center gap-2 mb-2">
                                            <label className="font-mono text-[13px] font-medium text-foreground">
                                                Title
                                            </label>
                                            <span className="bg-muted text-muted-foreground text-[10px] font-mono uppercase px-1.5 py-0.5 rounded-sm tracking-wider">
                                                OPTIONAL
                                            </span>
                                        </div>
                                        <input
                                            type="text"
                                            value={title}
                                            onChange={(e) => {
                                                setTitle(e.target.value);
                                                setIsDirty(true);
                                            }}
                                            placeholder="e.g., React Hook for API calls"
                                            className="w-full h-11 bg-input border border-border rounded-md px-4 font-mono text-[15px] text-foreground placeholder:text-muted-foreground focus:border-primary focus:ring-2 focus:ring-primary/15 outline-none transition-all duration-200"
                                        />
                                    </div>

                                    {/* FIELD 2: Content */}
                                    <div className="relative">
                                        <div className="flex items-center gap-2 mb-2">
                                            <label className="font-mono text-[13px] font-medium text-foreground">
                                                Your Prompt
                                            </label>
                                            <span className="bg-primary/15 text-primary text-[10px] font-mono uppercase px-1.5 py-0.5 rounded-sm tracking-wider">
                                                REQUIRED
                                            </span>
                                        </div>
                                        <motion.div
                                            variants={shakeVariants}
                                            animate={errors.content ? "shake" : ""}
                                        >
                                            <textarea
                                                value={content}
                                                onChange={(e) => {
                                                    setContent(e.target.value);
                                                    setCharCount(e.target.value.length);
                                                    setIsDirty(true);
                                                    if (errors.content) setErrors({});
                                                }}
                                                autoFocus={!isEditMode && !title} // Auto focus content if new
                                                placeholder="Paste or type your prompt here..."
                                                className={cn(
                                                    "w-full h-[220px] bg-input border border-border rounded-md p-4 font-mono text-[14px] text-foreground leading-relaxed resize-y focus:outline-none transition-all duration-200",
                                                    "focus:border-primary focus:ring-2 focus:ring-primary/15",
                                                    errors.content &&
                                                    "border-red-500/60 focus:border-red-500 focus:ring-red-500/20"
                                                )}
                                            />
                                        </motion.div>
                                        <div
                                            className={cn(
                                                "absolute bottom-3 right-3 font-mono text-[11px] text-muted-foreground pointer-events-none transition-colors",
                                                charCount > 4500 && "text-primary",
                                                charCount >= MAX_CHARS && "text-destructive"
                                            )}
                                        >
                                            {charCount} / {MAX_CHARS}
                                        </div>
                                        {errors.content && (
                                            <p className="text-[12px] text-red-400 font-mono mt-1">
                                                {errors.content}
                                            </p>
                                        )}
                                    </div>

                                    {/* FIELD 3: Category */}
                                    <div>
                                        <label className="block font-mono text-[13px] font-medium text-foreground mb-2">
                                            Category
                                        </label>
                                        <div className="flex flex-wrap gap-2">
                                            {categories.map((cat) => (
                                                <button
                                                    key={cat.id}
                                                    onClick={() => {
                                                        setCategoryId(cat.id);
                                                        setIsDirty(true);
                                                    }}
                                                    className={cn(
                                                        "flex items-center gap-1.5 px-3 py-1.5 rounded-md font-mono text-[12px] border transition-all duration-150",
                                                        categoryId === cat.id
                                                            ? "bg-primary/15 border-primary/50 text-primary"
                                                            : "bg-muted border-border text-muted-foreground hover:border-primary/30 hover:text-foreground"
                                                    )}
                                                >
                                                    {getCategoryIcon(cat.name)}
                                                    {cat.name}
                                                </button>
                                            ))}
                                        </div>
                                    </div>

                                    {/* FIELD 4: Tags */}
                                    <div>
                                        <label className="block font-mono text-[13px] font-medium text-foreground mb-2">
                                            Tags
                                        </label>
                                        <TagInput
                                            value={tags}
                                            onChange={(t) => {
                                                setTags(t);
                                                setIsDirty(true);
                                            }}
                                            suggestions={categories.map((c) => c.name.toUpperCase())}
                                            placeholder="Add tags..."
                                        />
                                    </div>
                                </div>

                                {/* FOOTER */}
                                <div className="h-px bg-border my-6" />

                                <div className="flex items-center justify-between gap-3">
                                    {/* Left: Cancel */}
                                    <div className="flex items-center gap-2">
                                        <button
                                            onClick={handleClose}
                                            className="px-5 py-2.5 border border-border rounded-md font-mono text-[14px] font-medium text-foreground hover:bg-muted hover:border-muted-foreground transition-all duration-200"
                                        >
                                            Cancel
                                        </button>
                                        <span className="hidden sm:inline-block bg-muted text-muted-foreground font-mono text-[11px] px-1.5 py-0.5 rounded border border-border">
                                            Esc
                                        </span>
                                    </div>

                                    {/* Right: Save */}
                                    <div className="flex items-center gap-2">
                                        {content.trim() && (
                                            <span className="hidden sm:inline-block bg-primary/10 text-primary font-mono text-[11px] px-1.5 py-0.5 rounded border border-primary/20">
                                                Top-Right ⌘ ↵
                                            </span>
                                        )}
                                        <button
                                            onClick={handleSave}
                                            disabled={!content.trim() || saveState === "saving"}
                                            className={cn(
                                                "px-6 py-2.5 rounded-md font-mono text-[14px] font-semibold flex items-center gap-2 transition-all duration-200 min-w-[140px] justify-center",
                                                saveState === "idle" && content.trim()
                                                    ? "bg-primary text-primary-foreground hover:brightness-110 hover:scale-[1.02] shadow-md"
                                                    : "",
                                                saveState === "idle" && !content.trim()
                                                    ? "bg-muted text-muted-foreground cursor-not-allowed opacity-60"
                                                    : "",
                                                saveState === "saving"
                                                    ? "bg-primary/70 text-primary-foreground cursor-wait"
                                                    : "",
                                                saveState === "saved"
                                                    ? "bg-emerald-500/20 text-emerald-400 border border-emerald-500/30 shadow-[0_0_16px_rgba(52,211,153,0.2)]"
                                                    : "",
                                                saveState === "error"
                                                    ? "bg-red-500/20 text-red-400 border border-red-500/30"
                                                    : ""
                                            )}
                                        >
                                            {saveState === "idle" && (
                                                <>
                                                    <Save size={16} />
                                                    {isEditMode ? "Update Prompt" : "Save Prompt"}
                                                </>
                                            )}
                                            {saveState === "saving" && (
                                                <>
                                                    <Loader2 size={16} className="animate-spin" />
                                                    Saving...
                                                </>
                                            )}
                                            {saveState === "saved" && (
                                                <>
                                                    <CheckCircle2 size={16} />
                                                    Saved!
                                                </>
                                            )}
                                            {saveState === "error" && (
                                                <>
                                                    <AlertCircle size={16} />
                                                    Failed
                                                </>
                                            )}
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
