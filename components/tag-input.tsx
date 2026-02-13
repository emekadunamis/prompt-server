"use client";

import { useState, useRef, useEffect } from "react";
import { X } from "lucide-react";
import { cn } from "@/lib/utils";
import { TagPill } from "./tag-pill";

import { motion, AnimatePresence } from "framer-motion";
import { tagVariants } from "@/lib/animations";

interface TagInputProps {
    value: string[];
    onChange: (tags: string[]) => void;
    suggestions: string[];
    placeholder?: string;
    maxTags?: number;
    className?: string;
}

export function TagInput({
    value,
    onChange,
    suggestions,
    placeholder = "Add tags...",
    maxTags = 5,
    className,
}: TagInputProps) {
    const [inputValue, setInputValue] = useState("");
    const [isOpen, setIsOpen] = useState(false);
    const [highlightedIndex, setHighlightedIndex] = useState(0);
    const inputRef = useRef<HTMLInputElement>(null);
    const containerRef = useRef<HTMLDivElement>(null);

    // Filter suggestions
    const filteredSuggestions = suggestions
        .filter(
            (s) =>
                s.toLowerCase().includes(inputValue.toLowerCase()) && !value.includes(s)
        )
        .slice(0, 6); // Limit to 6

    // Handle outside click
    useEffect(() => {
        const handleClickOutside = (event: MouseEvent) => {
            if (
                containerRef.current &&
                !containerRef.current.contains(event.target as Node)
            ) {
                setIsOpen(false);
            }
        };

        document.addEventListener("mousedown", handleClickOutside);
        return () => document.removeEventListener("mousedown", handleClickOutside);
    }, []);

    // Add tag logic
    const addTag = (tag: string) => {
        const trimmed = tag.trim().toUpperCase(); // Enforce uppercase
        if (trimmed && !value.includes(trimmed) && value.length < maxTags) {
            onChange([...value, trimmed]);
            setInputValue("");
            setIsOpen(false);
        }
    };

    // Remove tag logic
    const removeTag = (tag: string) => {
        onChange(value.filter((t) => t !== tag));
    };

    // Keyboard navigation
    const handleKeyDown = (e: React.KeyboardEvent) => {
        if (e.key === "Enter") {
            e.preventDefault();
            if (isOpen && filteredSuggestions.length > 0) {
                addTag(filteredSuggestions[highlightedIndex]);
            } else if (inputValue.trim()) {
                addTag(inputValue);
            }
        } else if (e.key === "ArrowDown") {
            e.preventDefault();
            setHighlightedIndex((prev) =>
                prev < filteredSuggestions.length - 1 ? prev + 1 : 0
            );
        } else if (e.key === "ArrowUp") {
            e.preventDefault();
            setHighlightedIndex((prev) =>
                prev > 0 ? prev - 1 : filteredSuggestions.length - 1
            );
        } else if (e.key === "Backspace" && !inputValue && value.length > 0) {
            removeTag(value[value.length - 1]);
        } else if (e.key === "Escape") {
            setIsOpen(false);
        } else if (e.key === "," || e.key === "Tab") {
            if (inputValue.trim()) {
                e.preventDefault();
                addTag(inputValue);
            }
        }
    };

    // Reset highlight when suggestions change
    useEffect(() => {
        setHighlightedIndex(0);
    }, [inputValue]);

    // Handle focus
    const handleContainerClick = () => {
        inputRef.current?.focus();
    };

    return (
        <div className={cn("relative z-20", className)} ref={containerRef}>
            <div
                onClick={handleContainerClick}
                className={cn(
                    "w-full min-h-[44px] flex flex-wrap items-center gap-2 bg-input border border-border rounded-md px-3 py-2 transition-all duration-200 cursor-text",
                    "focus-within:border-primary focus-within:ring-2 focus-within:ring-primary/15"
                )}
            >
                <AnimatePresence mode="popLayout">
                    {value.map((tag) => (
                        <motion.div
                            key={tag}
                            variants={tagVariants}
                            initial="hidden"
                            animate="visible"
                            exit="exit"
                            layout
                        >
                            <TagPill
                                variant="removable"
                                label={tag}
                                onRemove={() => removeTag(tag)}
                                className="animate-in zoom-in-50 duration-200"
                            />
                        </motion.div>
                    ))}
                </AnimatePresence>

                <input
                    ref={inputRef}
                    type="text"
                    value={inputValue}
                    onChange={(e) => {
                        setInputValue(e.target.value);
                        setIsOpen(true);
                    }}
                    onFocus={() => setIsOpen(true)}
                    onKeyDown={handleKeyDown}
                    placeholder={value.length === 0 ? placeholder : ""}
                    className="bg-transparent border-none outline-none font-mono text-sm text-foreground placeholder:text-muted-foreground min-w-[120px] flex-1 h-6"
                    disabled={value.length >= maxTags}
                />
            </div>

            {/* Autocomplete Dropdown */}
            {isOpen && (filteredSuggestions.length > 0 || inputValue.trim().length > 0) && (
                <div className="absolute top-full left-0 right-0 mt-1 bg-popover border border-border rounded-md shadow-lg py-1 overflow-hidden animate-in fade-in zoom-in-95 duration-100">
                    {filteredSuggestions.map((suggestion, index) => (
                        <div
                            key={suggestion}
                            onClick={() => addTag(suggestion)}
                            onMouseEnter={() => setHighlightedIndex(index)}
                            className={cn(
                                "px-3 py-2 text-sm font-mono cursor-pointer transition-colors flex items-center gap-2",
                                index === highlightedIndex
                                    ? "bg-accent text-accent-foreground"
                                    : "text-foreground hover:bg-accent/50"
                            )}
                        >
                            <span>{suggestion}</span>
                        </div>
                    ))}

                    {/* Create New Option */}
                    {inputValue.trim() &&
                        !filteredSuggestions.includes(inputValue.toUpperCase()) &&
                        !value.includes(inputValue.toUpperCase()) && (
                            <div
                                onClick={() => addTag(inputValue)}
                                className="border-t border-border mt-1 pt-1 px-3 py-2 text-sm font-mono cursor-pointer text-primary hover:bg-accent/50 font-medium flex items-center gap-2"
                            >
                                <PlusIcon className="w-3 h-3" />
                                Create &quot;{inputValue.toUpperCase()}&quot;
                            </div>
                        )}
                </div>
            )}

            {value.length >= maxTags && (
                <p className="text-[10px] text-muted-foreground mt-1 text-right">Max {maxTags} tags reached</p>
            )}
        </div>
    );
}

function PlusIcon({ className }: { className?: string }) {
    return (
        <svg
            xmlns="http://www.w3.org/2000/svg"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="3"
            strokeLinecap="round"
            strokeLinejoin="round"
            className={className}
        >
            <path d="M5 12h14" />
            <path d="M12 5v14" />
        </svg>
    );
}
