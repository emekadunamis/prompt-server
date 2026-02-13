"use client";

import { useState } from "react";
import { Keyboard, X } from "lucide-react";
import { AnimatePresence, motion } from "framer-motion";
import { useKeyboard } from "@/lib/hooks/use-keyboard";
import { modalVariants } from "@/lib/animations";

export function ShortcutLegend() {
    const [isOpen, setIsOpen] = useState(false);

    useKeyboard({
        "?": () => setIsOpen((prev) => !prev),
        "escape": () => setIsOpen(false),
    });

    return (
        <>
            <button
                onClick={() => setIsOpen(true)}
                className="fixed bottom-6 right-6 z-40 w-10 h-10 rounded-full bg-background border border-border text-muted-foreground hover:text-foreground hover:border-primary/50 hover:bg-accent flex items-center justify-center transition-all duration-200 shadow-lg"
                aria-label="Keyboard Shortcuts"
                title="Keyboard Shortcuts (?)"
            >
                <Keyboard size={16} />
            </button>

            <AnimatePresence>
                {isOpen && (
                    <>
                        {/* Backdrop for closing on click outside */}
                        <motion.div
                            initial={{ opacity: 0 }}
                            animate={{ opacity: 1 }}
                            exit={{ opacity: 0 }}
                            className="fixed inset-0 z-40 bg-transparent"
                            onClick={() => setIsOpen(false)}
                        />

                        {/* Popover */}
                        <motion.div
                            variants={modalVariants} // Reusing modal variants for similar spring feel
                            initial="hidden"
                            animate="visible"
                            exit="exit"
                            className="fixed bottom-20 right-6 z-50 w-[320px] bg-card border border-border rounded-xl p-5 shadow-2xl"
                        >
                            <div className="flex items-center justify-between mb-4">
                                <h3 className="font-mono text-sm font-semibold text-foreground">
                                    Keyboard Shortcuts
                                </h3>
                                <button
                                    onClick={() => setIsOpen(false)}
                                    className="text-muted-foreground hover:text-foreground"
                                >
                                    <X size={16} />
                                </button>
                            </div>

                            <div className="grid grid-cols-[1fr_auto] gap-x-4 gap-y-3 text-sm">
                                <div className="text-muted-foreground text-xs font-mono self-center">Open Quick Add</div>
                                <Badge>⌘ K</Badge>

                                <div className="text-muted-foreground text-xs font-mono self-center">Focus Search</div>
                                <Badge>/</Badge>

                                <div className="h-px bg-border col-span-2 my-1" />

                                <div className="text-muted-foreground text-xs font-mono self-center">Toggle Favorites</div>
                                <Badge>⌘ ⇧ F</Badge>

                                <div className="text-muted-foreground text-xs font-mono self-center">Toggle Recent</div>
                                <Badge>⌘ ⇧ R</Badge>

                                <div className="h-px bg-border col-span-2 my-1" />

                                <div className="text-muted-foreground text-xs font-mono self-center">Visual Mode</div>
                                <div className="flex gap-1 justify-end">
                                    <Badge>⌘ ⇧ G</Badge>
                                    <Badge>⌘ ⇧ L</Badge>
                                </div>

                                <div className="text-muted-foreground text-xs font-mono self-center">Sort</div>
                                <div className="flex gap-1 justify-end flex-wrap max-w-[120px]">
                                    <Badge>⌘ 1</Badge>
                                    <Badge>⌘ 2</Badge>
                                    <Badge>⌘ 3</Badge>
                                </div>

                                <div className="h-px bg-border col-span-2 my-1" />

                                <div className="text-muted-foreground text-xs font-mono self-center">Save (In Modal)</div>
                                <Badge>⌘ ↵</Badge>

                                <div className="text-muted-foreground text-xs font-mono self-center">Close / Clear</div>
                                <Badge>Esc</Badge>
                            </div>
                        </motion.div>
                    </>
                )}
            </AnimatePresence>
        </>
    );
}

function Badge({ children }: { children: React.ReactNode }) {
    return (
        <kbd className="inline-flex items-center justify-center bg-muted border border-border rounded px-1.5 py-0.5 font-mono text-[10px] font-bold text-foreground min-w-[20px]">
            {children}
        </kbd>
    );
}
