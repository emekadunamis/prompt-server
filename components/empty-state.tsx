import { Telescope, PackageOpen } from "lucide-react";
import { cn } from "@/lib/utils";

interface EmptyStateProps {
    variant: "no-results" | "empty-vault";
    query?: string;
    onClearFilters?: () => void;
    onAddPrompt?: () => void;
    className?: string;
}

export function EmptyState({
    variant,
    query,
    onClearFilters,
    onAddPrompt,
    className,
}: EmptyStateProps) {
    const isEmptyVault = variant === "empty-vault";

    return (
        <div
            className={cn(
                "flex flex-col items-center justify-center py-20 px-4 text-center animate-in fade-in duration-500",
                className
            )}
        >
            <div className="bg-muted/30 p-6 rounded-full mb-6">
                {isEmptyVault ? (
                    <PackageOpen size={48} className="text-muted-foreground/40" />
                ) : (
                    <Telescope size={48} className="text-muted-foreground/40" />
                )}
            </div>

            <h3 className="font-mono text-xl font-semibold text-foreground mb-2">
                {isEmptyVault ? "Your vault is empty" : "No prompts found"}
            </h3>

            <p className="text-sm text-muted-foreground max-w-sm mb-8 leading-relaxed">
                {isEmptyVault
                    ? "Start building your personal library of reusable prompts. Save once, use forever."
                    : query
                        ? `We couldn't find any prompts matching "${query}".`
                        : "Try adjusting your filters or search terms."}
            </p>

            <div className="flex items-center gap-3">
                {!isEmptyVault && onClearFilters && (
                    <button
                        onClick={onClearFilters}
                        className="px-4 py-2 rounded-lg border border-border text-foreground text-sm font-medium hover:bg-muted transition-colors"
                    >
                        Clear Filters
                    </button>
                )}

                {onAddPrompt && (
                    <button
                        onClick={onAddPrompt}
                        className="px-6 py-2 rounded-lg bg-primary text-primary-foreground text-sm font-semibold hover:brightness-110 hover:scale-[1.02] transition-all shadow-md active:scale-95"
                    >
                        {isEmptyVault ? "⚡ Add First Prompt" : "Add New Prompt"}
                    </button>
                )}
            </div>
        </div>
    );
}
