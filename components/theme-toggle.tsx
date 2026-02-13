"use client";

import * as React from "react";
import { Moon, Sun } from "lucide-react";
import { useTheme } from "next-themes";
import { motion, AnimatePresence } from "framer-motion";
import { cn } from "@/lib/utils";

export function ThemeToggle({ className }: { className?: string }) {
    const { setTheme, theme } = useTheme();
    const [mounted, setMounted] = React.useState(false);

    React.useEffect(() => {
        setMounted(true);
    }, []);

    if (!mounted) {
        return <div className={cn("w-9 h-9 rounded-full bg-muted", className)} />;
    }

    const isDark = theme === "dark";

    return (
        <button
            onClick={() => setTheme(isDark ? "light" : "dark")}
            className={cn(
                "relative w-9 h-9 rounded-full bg-muted/50 hover:bg-accent border border-border flex items-center justify-center transition-all duration-300 hover:shadow-sm group",
                className
            )}
            aria-label="Toggle theme"
            title={isDark ? "Switch to Light Mode" : "Switch to Dark Mode"}
        >
            <AnimatePresence mode="wait" initial={false}>
                <motion.div
                    key={theme}
                    initial={{ scale: 0.5, opacity: 0, rotate: -180 }}
                    animate={{ scale: 1, opacity: 1, rotate: 0 }}
                    exit={{ scale: 0.5, opacity: 0, rotate: 180 }}
                    transition={{ duration: 0.3, ease: "backOut" }}
                >
                    {isDark ? (
                        <Moon size={16} className="text-secondary-foreground group-hover:text-foreground transition-colors" />
                    ) : (
                        <Sun size={16} className="text-orange-500 group-hover:text-orange-600 transition-colors" />
                    )}
                </motion.div>
            </AnimatePresence>

            {/* Subtle glow effect for luxury feel */}
            <div className={cn(
                "absolute inset-0 rounded-full opacity-0 group-hover:opacity-20 transition-opacity duration-500",
                isDark ? "bg-blue-400 blur-md" : "bg-orange-400 blur-md"
            )} />
        </button>
    );
}
