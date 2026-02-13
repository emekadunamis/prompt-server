"use client";

import { Bell, Command, Plus } from "lucide-react";
import { SearchBar } from "@/components/search-bar";

interface HeaderProps {
    searchQuery: string;
    setSearchQuery: (query: string) => void;
    onNewPrompt: () => void;
}

export default function Header({
    searchQuery,
    setSearchQuery,
    onNewPrompt,
}: HeaderProps) {
    return (
        <header className="h-16 border-b border-border flex items-center justify-between px-6 bg-background/50 backdrop-blur-sm sticky top-0 z-10 w-full">
            {/* Left: Logo/Brand */}
            <div className="flex items-center gap-2">
                <div className="w-8 h-8 bg-primary rounded-lg flex items-center justify-center shadow-lg shadow-primary/20">
                    <Command className="text-primary-foreground" size={18} />
                </div>
                <h1 className="font-mono font-bold text-lg tracking-tight select-none">
                    Prompt<span className="text-primary">Vault</span>
                </h1>
            </div>

            {/* Center: Search Bar */}
            <div className="flex-1 px-8 flex justify-center">
                <SearchBar
                    value={searchQuery}
                    onChange={setSearchQuery}
                    placeholder="Search prompts..."
                />
            </div>

            {/* Right: Actions */}
            <div className="flex items-center gap-3">
                <button className="p-2 text-muted-foreground hover:text-foreground transition-colors relative">
                    <Bell size={18} />
                    <span className="absolute top-1.5 right-1.5 w-2 h-2 bg-primary rounded-full ring-2 ring-background" />
                </button>

                <button
                    onClick={onNewPrompt}
                    className="flex items-center gap-2 bg-primary hover:bg-primary/90 text-primary-foreground px-4 py-2 rounded-md font-medium text-sm transition-all shadow-md hover:shadow-primary/20 active:scale-95"
                >
                    <Plus size={16} />
                    <span>New Prompt</span>
                </button>
            </div>
        </header>
    );
}
