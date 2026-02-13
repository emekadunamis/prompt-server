"use client";

import { useState } from "react";
import { Copy, Check, X as XIcon, Loader2 } from "lucide-react";
import { cn } from "@/lib/utils";

interface CopyButtonProps {
    onCopy: () => Promise<void>;
    size?: "sm" | "md";
    className?: string;
}

type CopyState = "idle" | "copying" | "copied" | "error";

export function CopyButton({ onCopy, size = "md", className }: CopyButtonProps) {
    const [state, setState] = useState<CopyState>("idle");

    const handleCopy = async (e: React.MouseEvent) => {
        e.stopPropagation();
        if (state !== "idle") return;

        setState("copying");
        try {
            // Simulate a tiny delay for visual feedback if operation is too fast
            await Promise.all([onCopy(), new Promise((resolve) => setTimeout(resolve, 300))]);
            setState("copied");
            setTimeout(() => setState("idle"), 2000);
        } catch (err) {
            console.error("Copy failed", err);
            setState("error");
            setTimeout(() => setState("idle"), 2000);
        }
    };

    const isSmall = size === "sm";

    return (
        <button
            onClick={handleCopy}
            disabled={state !== "idle" && state !== "error"} // allow retry on error
            className={cn(
                "flex items-center gap-1.5 font-mono font-semibold rounded-md transition-all duration-200 ease-out",
                isSmall ? "px-2.5 py-1 text-[12px]" : "px-3.5 py-1.5 text-[13px]",
                {
                    // Idle
                    "bg-transparent text-primary hover:bg-primary hover:text-primary-foreground border border-primary":
                        state === "idle",
                    // Copying
                    "bg-primary/50 text-primary-foreground border-transparent cursor-wait":
                        state === "copying",
                    // Copied
                    "bg-emerald-500/20 text-emerald-400 border border-emerald-500/30 shadow-[0_0_12px_rgba(52,211,153,0.2)]":
                        state === "copied",
                    // Error
                    "bg-red-500/20 text-red-400 border border-red-500/30":
                        state === "error",
                },
                className
            )}
        >
            {state === "idle" && <Copy size={isSmall ? 12 : 14} />}
            {state === "copying" && (
                <Loader2 size={isSmall ? 12 : 14} className="animate-spin" />
            )}
            {state === "copied" && <Check size={isSmall ? 12 : 14} />}
            {state === "error" && <XIcon size={isSmall ? 12 : 14} />}

            <span>
                {state === "idle" && "Copy"}
                {state === "copying" && "Copying..."}
                {state === "copied" && "Copied!"}
                {state === "error" && "Failed"}
            </span>
        </button>
    );
}
