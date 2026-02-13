"use client";

import { useState, useCallback, useTransition } from "react";
import { SearchFilters, SortOption, ViewMode } from "../types";

interface UseSearchReturn {
    filters: SearchFilters;
    viewMode: ViewMode;
    isPending: boolean;
    setQuery: (q: string) => void;
    setCategory: (id: string | null) => void;
    setSort: (sort: SortOption) => void;
    toggleFavoritesFilter: () => void;
    toggleRecentFilter: () => void;
    setViewMode: (mode: ViewMode) => void;
    clearFilters: () => void;
    hasActiveFilters: boolean;
}

const DEFAULT_FILTERS: SearchFilters = {
    query: "",
    categoryId: null,
    tags: [],
    sortBy: "lastUsed",
    showFavorites: false,
    showRecent: false,
};

export function useSearch(): UseSearchReturn {
    const [filters, setFilters] = useState<SearchFilters>(DEFAULT_FILTERS);
    const [viewMode, setViewMode] = useState<ViewMode>("grid");
    const [isPending, startTransition] = useTransition();

    const setQuery = useCallback((q: string) => {
        startTransition(() => {
            setFilters((prev) => ({ ...prev, query: q }));
        });
    }, []);

    const setCategory = useCallback((id: string | null) => {
        setFilters((prev) => ({
            ...prev,
            categoryId: id,
            // Clear special filters when picking a category
            showFavorites: false,
            showRecent: false,
        }));
    }, []);

    const setSort = useCallback((sort: SortOption) => {
        setFilters((prev) => ({ ...prev, sortBy: sort }));
    }, []);

    const toggleFavoritesFilter = useCallback(() => {
        setFilters((prev) => ({
            ...prev,
            showFavorites: !prev.showFavorites,
            showRecent: false,
            categoryId: null,
        }));
    }, []);

    const toggleRecentFilter = useCallback(() => {
        setFilters((prev) => ({
            ...prev,
            showRecent: !prev.showRecent,
            showFavorites: false,
            categoryId: null,
        }));
    }, []);

    const clearFilters = useCallback(() => {
        setFilters(DEFAULT_FILTERS);
    }, []);

    const hasActiveFilters =
        filters.query !== "" ||
        filters.categoryId !== null ||
        filters.showFavorites ||
        filters.showRecent;

    return {
        filters,
        viewMode,
        isPending,
        setQuery,
        setCategory,
        setSort,
        toggleFavoritesFilter,
        toggleRecentFilter,
        setViewMode,
        clearFilters,
        hasActiveFilters,
    };
}
