"use client";

import { useEffect } from "react";

interface ShortcutMap {
    [key: string]: (e: KeyboardEvent) => void;
}

export function useKeyboard(shortcuts: ShortcutMap) {
    useEffect(() => {
        const handler = (e: KeyboardEvent) => {
            // Build a key string like "cmd+k", "ctrl+enter", "escape"
            const parts: string[] = [];
            if (e.metaKey || e.ctrlKey) parts.push("cmd");
            if (e.shiftKey) parts.push("shift");
            if (e.altKey) parts.push("alt");
            parts.push(e.key.toLowerCase());

            const combo = parts.join("+");

            if (shortcuts[combo]) {
                e.preventDefault();
                shortcuts[combo](e);
            }
        };

        window.addEventListener("keydown", handler);
        return () => window.removeEventListener("keydown", handler);
    }, [shortcuts]);
}
