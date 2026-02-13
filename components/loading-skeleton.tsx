import { cn } from "@/lib/utils";
import { motion } from "framer-motion";

interface LoadingSkeletonProps {
    count?: number;
    className?: string;
}

export function LoadingSkeleton({ count = 6, className }: LoadingSkeletonProps) {
    return (
        <div
            className={cn(
                "grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-6",
                className
            )}
        >
            {[...Array(count)].map((_, i) => (
                <motion.div
                    key={i}
                    initial={{ opacity: 0, y: 12 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: i * 0.04, duration: 0.2 }}
                    className="bg-card border border-border rounded-lg p-5 min-h-[180px] flex flex-col"
                >
                    {/* Tags Row */}
                    <div className="flex gap-2 mb-4">
                        <div className="h-5 w-16 shimmer rounded-sm" />
                        <div className="h-5 w-12 shimmer rounded-sm" />
                    </div>

                    {/* Title */}
                    <div className="h-5 w-3/4 shimmer rounded mb-3" />

                    {/* Content Lines */}
                    <div className="flex-1 space-y-2 mb-4">
                        <div className="h-3 w-full shimmer rounded" />
                        <div className="h-3 w-5/6 shimmer rounded" />
                        <div className="h-3 w-4/6 shimmer rounded" />
                    </div>

                    {/* Divider */}
                    <div className="h-px bg-border/50 mb-3" />

                    {/* Footer */}
                    <div className="flex items-center justify-between">
                        <div className="h-3 w-24 shimmer rounded" />
                        <div className="h-7 w-16 shimmer rounded" />
                    </div>
                </motion.div>
            ))}
        </div>
    );
}
