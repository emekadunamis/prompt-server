"use client";

import { LayoutGrid, List } from "lucide-react";
import Header from "@/components/layout/header";
import Sidebar from "@/components/layout/sidebar";
import { PromptCard } from "@/components/prompt-card";
import { LoadingSkeleton } from "@/components/loading-skeleton";
import { EmptyState } from "@/components/empty-state";
import { usePrompts } from "@/lib/hooks/use-prompts";
import { useCategories } from "@/lib/hooks/use-categories";
import { useSearch } from "@/lib/hooks/use-search";
import { SortOption, ViewMode } from "@/lib/types";

import { motion, AnimatePresence } from "framer-motion";
import { staggerContainer } from "@/lib/animations";
import { ShortcutLegend } from "@/components/shortcut-legend";
import { cn } from "@/lib/utils";

import { useModal } from "@/lib/hooks/use-modal";
import { useKeyboard } from "@/lib/hooks/use-keyboard";
import { QuickAddModal } from "@/components/modals/quick-add-modal";
import { DetailModal } from "@/components/modals/detail-modal";

export default function VaultPage() {
  // Hooks
  const {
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
  } = useSearch();

  const {
    prompts,
    allPrompts,
    isLoading,
    totalCount,
    addPrompt,
    editPrompt,
    removePrompt,
    copyPrompt,
    starPrompt,
  } = usePrompts(filters);

  const { categories, addCategory, withLiveCounts } = useCategories();
  const liveCategories = withLiveCounts(allPrompts);

  // Modal State (Layer 4)
  const modal = useModal();

  // Keyboard Shortcuts
  // Keyboard Shortcuts
  useKeyboard({
    "cmd+k": () => modal.openNew(),
    "/": (e) => {
      e.preventDefault();
      document.querySelector<HTMLInputElement>('input[type="text"][placeholder="Search prompts..."]')?.focus();
    },
    // Filters
    "cmd+shift+f": toggleFavoritesFilter,
    "cmd+shift+r": toggleRecentFilter,
    // View Mode
    "cmd+shift+g": () => setViewMode("grid"),
    "cmd+shift+l": () => setViewMode("list"),
    // Sorting
    "cmd+1": () => setSort("lastUsed"),
    "cmd+2": () => setSort("newest"),
    "cmd+3": () => setSort("oldest"),
    "cmd+4": () => setSort("alphabetical"),
    "cmd+5": () => setSort("mostUsed"),
  });

  // Handlers
  const handleEdit = (id: string) => {
    const prompt = allPrompts.find((p) => p.id === id);
    if (prompt) modal.openEdit(prompt);
  };

  const handleDelete = async (id: string) => {
    if (confirm("Are you sure you want to delete this prompt?")) {
      await removePrompt(id);
    }
  };

  const handleNewPrompt = () => {
    modal.openNew();
  };

  const handleCreateCategory = async (name: string) => {
    await addCategory({ name, icon: "📁" });
  };

  // Derived state for titles
  const getPageTitle = () => {
    if (filters.showFavorites) return "Favorites";
    if (filters.showRecent) return "Recent";
    if (filters.categoryId) {
      const cat = categories.find((c) => c.id === filters.categoryId);
      return cat ? cat.name : "Category";
    }
    return "Library";
  };

  return (
    <div className="flex flex-col h-screen bg-background overflow-hidden relative">
      <Header
        searchQuery={filters.query}
        setSearchQuery={setQuery}
        onNewPrompt={modal.openNew}
      />

      <div className="flex flex-row h-[calc(100vh-64px)] w-full">
        {/* Fixed sidebar */}
        <Sidebar
          categories={liveCategories}
          activeFilter={filters}
          totalCount={totalCount}
          onSelectCategory={setCategory}
          onToggleFavorites={toggleFavoritesFilter}
          onToggleRecent={toggleRecentFilter}
          onAddCategory={handleCreateCategory}
        />

        {/* Main Content Area - Scrollable */}
        <main className="flex-1 overflow-y-auto p-6 md:p-8 relative scroll-smooth">
          <div className="max-w-7xl mx-auto pb-20">
            {/* Page Header */}
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-8">
              <div>
                <h2 className="text-2xl font-bold font-mono text-foreground flex items-center gap-2">
                  {getPageTitle()}
                  <span className="text-sm font-normal text-muted-foreground bg-muted px-2 py-0.5 rounded-full">
                    {prompts.length}
                  </span>
                </h2>
                <p className="text-sm text-muted-foreground mt-1">
                  Manage your personal prompt library.
                </p>
              </div>

              <div className="flex items-center gap-3">
                {/* View Toggle */}
                <div className="bg-muted p-1 rounded-md flex items-center">
                  <button
                    onClick={() => setViewMode("grid")}
                    className={cn(
                      "p-1.5 rounded-sm transition-all",
                      viewMode === "grid"
                        ? "bg-background text-foreground shadow-sm"
                        : "text-muted-foreground hover:text-foreground"
                    )}
                    title="Grid view"
                  >
                    <LayoutGrid size={16} />
                  </button>
                  <button
                    onClick={() => setViewMode("list")}
                    className={cn(
                      "p-1.5 rounded-sm transition-all",
                      viewMode === "list"
                        ? "bg-background text-foreground shadow-sm"
                        : "text-muted-foreground hover:text-foreground"
                    )}
                    title="List view"
                  >
                    <List size={16} />
                  </button>
                </div>

                {/* Sort Dropdown */}
                <select
                  value={filters.sortBy}
                  onChange={(e) => setSort(e.target.value as SortOption)}
                  className="h-9 px-3 rounded-md border border-border bg-background text-sm text-foreground focus:outline-none focus:ring-2 focus:ring-primary/20 cursor-pointer"
                >
                  <option value="lastUsed">Last Used</option>
                  <option value="newest">Newest</option>
                  <option value="oldest">Oldest</option>
                  <option value="alphabetical">A-Z</option>
                  <option value="mostUsed">Most Used</option>
                </select>
              </div>
            </div>

            {/* Content */}
            {isLoading ? (
              <LoadingSkeleton
                count={6}
                className={
                  viewMode === "list"
                    ? "grid-cols-1 max-w-3xl"
                    : "grid-cols-1 md:grid-cols-2 xl:grid-cols-3"
                }
              />
            ) : prompts.length === 0 ? (
              totalCount === 0 &&
                !filters.query &&
                !filters.categoryId &&
                !filters.showFavorites &&
                !filters.showRecent ? (
                // Fresh Install / Empty DB
                <EmptyState
                  variant="empty-vault"
                  onAddPrompt={modal.openNew}
                />
              ) : (
                // Search/Filter Empty
                <EmptyState
                  variant="no-results"
                  query={filters.query}
                  onClearFilters={clearFilters}
                  onAddPrompt={modal.openNew}
                />
              )
            ) : (
              <motion.div
                variants={staggerContainer}
                initial="hidden"
                animate="visible"
                exit="hidden"
                className={cn(
                  "grid gap-6 fill-mode-both",
                  viewMode === "list"
                    ? "grid-cols-1 max-w-3xl"
                    : "grid-cols-1 md:grid-cols-2 xl:grid-cols-3"
                )}
              >
                <AnimatePresence mode="popLayout">
                  {prompts.map((prompt, index) => (
                    <PromptCard
                      key={prompt.id}
                      prompt={prompt}
                      index={index}
                      category={liveCategories.find(
                        (c) => c.id === prompt.categoryId
                      )}
                      onCopy={copyPrompt}
                      onEdit={handleEdit}
                      onDelete={handleDelete}
                      onStar={starPrompt}
                      onDetail={modal.openDetail}
                    />
                  ))}
                </AnimatePresence>
              </motion.div>
            )}
          </div>
        </main>
      </div>

      <ShortcutLegend />

      {/* Layer 4: Modals */}
      <QuickAddModal
        isOpen={modal.isOpen}
        onClose={modal.close}
        onSave={async (data) => {
          if (modal.editingPrompt) {
            await editPrompt(modal.editingPrompt.id, data);
          } else {
            await addPrompt(data);
          }
          // modal.close() is called inside QuickAddModal after animation/toast
        }}
        categories={liveCategories}
        editingPrompt={modal.editingPrompt}
      />

      <DetailModal
        isOpen={modal.isOpen && !!modal.detailPrompt}
        onClose={modal.close}
        // Find the "live" prompt from the list to ensure updates (like usage count) are reflected immediately
        prompt={
          modal.detailPrompt
            ? allPrompts.find((p) => p.id === modal.detailPrompt?.id) || modal.detailPrompt
            : undefined
        }
        category={
          modal.detailPrompt
            ? liveCategories.find((c) => c.id === modal.detailPrompt?.categoryId)
            : undefined
        }
        onEdit={handleEdit}
        onDelete={handleDelete}
        onStar={starPrompt}
        onCopy={copyPrompt}
      />
    </div>
  );
}
