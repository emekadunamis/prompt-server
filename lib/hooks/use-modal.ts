"use client";

import { useState, useCallback } from "react";
import { Prompt } from "../types";

interface UseModalReturn {
    isOpen: boolean;
    editingPrompt: Prompt | undefined;
    detailPrompt: Prompt | undefined;
    openNew: () => void;
    openEdit: (prompt: Prompt) => void;
    openDetail: (prompt: Prompt) => void;
    close: () => void;
}

export function useModal(): UseModalReturn {
    const [isOpen, setIsOpen] = useState(false);
    const [editingPrompt, setEditingPrompt] = useState<Prompt | undefined>();
    const [detailPrompt, setDetailPrompt] = useState<Prompt | undefined>();

    const openNew = useCallback(() => {
        setEditingPrompt(undefined);
        setDetailPrompt(undefined);
        setIsOpen(true);
    }, []);

    const openEdit = useCallback((prompt: Prompt) => {
        setEditingPrompt(prompt);
        setDetailPrompt(undefined);
        setIsOpen(true);
    }, []);

    const openDetail = useCallback((prompt: Prompt) => {
        setDetailPrompt(prompt);
        setEditingPrompt(undefined);
        setIsOpen(true);
    }, []);

    const close = useCallback(() => {
        setIsOpen(false);
        // Delay clearing prompt data to avoid flash during close animation
        setTimeout(() => {
            setEditingPrompt(undefined);
            setDetailPrompt(undefined);
        }, 300);
    }, []);

    return { isOpen, editingPrompt, detailPrompt, openNew, openEdit, openDetail, close };
}
