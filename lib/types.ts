export interface Prompt {
  id: string;
  title: string;
  content: string;
  tags: string[];
  categoryId: string;
  createdAt: Date;
  updatedAt: Date;
  usageCount: number;
  isFavorite: boolean;
}

export interface Category {
  id: string;
  name: string;
  icon: string;
  promptCount: number;
}

export type SortOption = "lastUsed" | "newest" | "oldest" | "alphabetical" | "mostUsed";

export type ViewMode = "grid" | "list";

export interface SearchFilters {
  query: string;
  categoryId: string | null;
  tags: string[];
  sortBy: SortOption;
  showFavorites: boolean;
  showRecent: boolean;
}

export interface AppState {
  filters: SearchFilters;
  viewMode: ViewMode;
  isModalOpen: boolean;
  editingPromptId: string | null;
}
