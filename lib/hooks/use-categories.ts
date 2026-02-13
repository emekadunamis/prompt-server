"use client";

import { useState, useEffect, useCallback } from "react";
import { Category, Prompt } from "../types";
import { getAllCategories, createCategory, deleteCategory } from "../db";
import { toast } from "sonner";

interface UseCategoriesReturn {
    categories: Category[];
    isLoading: boolean;
    addCategory: (data: Omit<Category, "id" | "promptCount">) => Promise<void>;
    removeCategory: (id: string) => Promise<void>;
    getCategoryById: (id: string) => Category | undefined;
    withLiveCounts: (prompts: Prompt[]) => Category[];
}

export function useCategories(): UseCategoriesReturn {
    const [categories, setCategories] = useState<Category[]>([]);
    const [isLoading, setIsLoading] = useState(true);

    const load = useCallback(async () => {
        try {
            const data = await getAllCategories();
            setCategories(data);
        } catch (err) {
            console.error("Failed to load categories", err);
        } finally {
            setIsLoading(false);
        }
    }, []);

    useEffect(() => {
        load();
    }, [load]);

    const addCategory = useCallback(
        async (data: Omit<Category, "id" | "promptCount">) => {
            try {
                const newCat = await createCategory(data);
                setCategories((prev) => [...prev, newCat]);
                toast.success(`Category "${data.name}" created`);
            } catch (err) {
                console.error("Failed to add category", err);
                toast.error("Failed to create category");
            }
        },
        []
    );

    const removeCategory = useCallback(async (id: string) => {
        try {
            await deleteCategory(id);
            setCategories((prev) => prev.filter((c) => c.id !== id));
            toast.success("Category deleted");
        } catch (err) {
            console.error("Failed to delete category", err);
            toast.error("Failed to delete category");
        }
    }, []);

    const getCategoryById = useCallback(
        (id: string) => categories.find((c) => c.id === id),
        [categories]
    );

    // Returns categories with live prompt counts derived from current state
    // Avoids stale counts in the DB
    const withLiveCounts = useCallback(
        (prompts: Prompt[]): Category[] => {
            return categories.map((cat) => ({
                ...cat,
                promptCount: prompts.filter((p) => p.categoryId === cat.id).length,
            }));
        },
        [categories]
    );

    return {
        categories,
        isLoading,
        addCategory,
        removeCategory,
        getCategoryById,
        withLiveCounts,
    };
}
