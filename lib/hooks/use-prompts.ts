"use client";

import { useState, useEffect, useCallback } from "react";
import { toast } from "sonner";
import { Prompt } from "../types";
import {
    getAllPrompts,
    createPrompt,
    updatePrompt,
    deletePrompt,
    incrementUsageCount,
    toggleFavorite,
    seedIfEmpty,
    filterAndSortPrompts,
} from "../db";

interface UsePromptsOptions {
    query?: string;
    categoryId?: string | null;
    sortBy?: string;
    showFavorites?: boolean;
    showRecent?: boolean;
}

interface UsePromptsReturn {
    prompts: Prompt[];           // Filtered + sorted results
    allPrompts: Prompt[];        // Unfiltered, used for counts
    isLoading: boolean;
    error: string | null;
    totalCount: number;
    addPrompt: (data: Omit<Prompt, "id" | "createdAt" | "updatedAt" | "usageCount">) => Promise<Prompt | null>;
    editPrompt: (id: string, updates: Partial<Prompt>) => Promise<void>;
    removePrompt: (id: string) => Promise<void>;
    copyPrompt: (id: string) => Promise<void>;   // Copies + increments usageCount
    starPrompt: (id: string) => Promise<void>;   // Toggles isFavorite
    refresh: () => Promise<void>;
}

export function usePrompts(options: UsePromptsOptions = {}): UsePromptsReturn {
    const {
        query = "",
        categoryId = null,
        sortBy = "lastUsed",
        showFavorites = false,
        showRecent = false,
    } = options;

    const [allPrompts, setAllPrompts] = useState<Prompt[]>([]);
    const [isLoading, setIsLoading] = useState(true);
    const [error, setError] = useState<string | null>(null);

    const loadPrompts = useCallback(async () => {
        try {
            setIsLoading(true);
            await seedIfEmpty();            // No-op if already seeded
            const data = await getAllPrompts();
            setAllPrompts(data);
            setError(null);
        } catch (err) {
            setError("Failed to load prompts from IndexedDB");
            console.error(err);
        } finally {
            setIsLoading(false);
        }
    }, []);

    useEffect(() => {
        loadPrompts();
    }, [loadPrompts]);

    // Derived: filtered + sorted prompts
    const prompts = filterAndSortPrompts(allPrompts, {
        query,
        categoryId,
        sortBy,
        showFavorites,
        showRecent,
    });

    const addPrompt = useCallback(
        async (data: Omit<Prompt, "id" | "createdAt" | "updatedAt" | "usageCount">) => {
            try {
                const newPrompt = await createPrompt(data);
                setAllPrompts((prev) => [...prev, newPrompt]);
                return newPrompt;
            } catch (err) {
                setError("Failed to save prompt");
                console.error(err);
                return null;
            }
        },
        []
    );

    const editPrompt = useCallback(async (id: string, updates: Partial<Prompt>) => {
        try {
            const updated = await updatePrompt(id, updates);
            if (updated) {
                setAllPrompts((prev) => prev.map((p) => (p.id === id ? updated : p)));
            }
        } catch (err) {
            setError("Failed to update prompt");
            console.error(err);
        }
    }, []);

    const removePrompt = useCallback(async (id: string) => {
        try {
            // Get prompt data before deleting for potential undo (future)
            const prompt = allPrompts.find(p => p.id === id);
            await deletePrompt(id);
            setAllPrompts((prev) => prev.filter((p) => p.id !== id));
            toast.success("Prompt deleted", {
                description: prompt ? `"${prompt.title}" has been removed.` : undefined,
            });
        } catch (err) {
            setError("Failed to delete prompt");
            toast.error("Failed to delete prompt");
            console.error(err);
        }
    }, [allPrompts]);

    const copyPrompt = useCallback(async (id: string) => {
        const prompt = allPrompts.find((p) => p.id === id);
        if (!prompt) return;
        try {
            await navigator.clipboard.writeText(prompt.content);
            await incrementUsageCount(id);
            setAllPrompts((prev) =>
                prev.map((p) =>
                    p.id === id ? { ...p, usageCount: p.usageCount + 1, updatedAt: new Date() } : p
                )
            );
            toast.success("Copied to clipboard", {
                duration: 2000,
                icon: "📋"
            });
        } catch (err) {
            console.error("Clipboard write failed:", err);
            toast.error("Failed to copy");
        }
    }, [allPrompts]);

    const starPrompt = useCallback(async (id: string) => {
        try {
            const newValue = await toggleFavorite(id);
            setAllPrompts((prev) =>
                prev.map((p) => (p.id === id ? { ...p, isFavorite: newValue } : p))
            );
            // No toast for star, visual feedback is enough usually, but let's add a subtle one if needed
            // toast.success(newValue ? "Added to favorites" : "Removed from favorites");
        } catch (err) {
            setError("Failed to toggle favorite");
            toast.error("Failed to update favorite status");
            console.error(err);
        }
    }, []);

    return {
        prompts,
        allPrompts,
        isLoading,
        error,
        totalCount: allPrompts.length,
        addPrompt,
        editPrompt,
        removePrompt,
        copyPrompt,
        starPrompt,
        refresh: loadPrompts,
    };
}
