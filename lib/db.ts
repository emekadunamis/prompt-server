import { openDB, DBSchema, IDBPDatabase } from "idb";
import { Prompt, Category } from "./types";
import { SEED_PROMPTS, SEED_CATEGORIES } from "./seed";

// Define the DB schema
interface PromptVaultDB extends DBSchema {
    prompts: {
        key: string;
        value: Prompt;
        indexes: {
            "by-category": string;
            "by-updatedAt": Date;
            "by-usageCount": number;
        };
    };
    categories: {
        key: string;
        value: Category;
    };
}

const DB_NAME = "promptvault";
const DB_VERSION = 1;

let dbInstance: IDBPDatabase<PromptVaultDB> | null = null;

// Singleton pattern — only open the DB once
export async function getDB(): Promise<IDBPDatabase<PromptVaultDB>> {
    if (dbInstance) return dbInstance;

    dbInstance = await openDB<PromptVaultDB>(DB_NAME, DB_VERSION, {
        upgrade(db, oldVersion) {
            // First time setup
            if (oldVersion < 1) {
                // Prompts store
                const promptStore = db.createObjectStore("prompts", { keyPath: "id" });
                promptStore.createIndex("by-category", "categoryId");
                promptStore.createIndex("by-updatedAt", "updatedAt");
                promptStore.createIndex("by-usageCount", "usageCount");

                // Categories store
                db.createObjectStore("categories", { keyPath: "id" });
            }
        },
    });

    return dbInstance;
}

// ─────────────────────────────────────────
// PROMPTS — CRUD OPERATIONS
// ─────────────────────────────────────────

export async function getAllPrompts(): Promise<Prompt[]> {
    const db = await getDB();
    return db.getAll("prompts");
}

export async function getPromptById(id: string): Promise<Prompt | undefined> {
    const db = await getDB();
    return db.get("prompts", id);
}

export async function getPromptsByCategory(categoryId: string): Promise<Prompt[]> {
    const db = await getDB();
    return db.getAllFromIndex("prompts", "by-category", categoryId);
}

export async function createPrompt(
    data: Omit<Prompt, "id" | "createdAt" | "updatedAt" | "usageCount">
): Promise<Prompt> {
    const db = await getDB();
    const now = new Date();

    // Dynamically import UUID to avoid SSR issues if called on server (though db.ts is client-side)
    // For simplicity in this layer, we'll use crypto.randomUUID() which is available in modern browsers/Node
    const id = crypto.randomUUID();

    const prompt: Prompt = {
        ...data,
        id,
        createdAt: now,
        updatedAt: now,
        usageCount: 0,
    };

    await db.add("prompts", prompt);

    // Update category count
    await incrementCategoryCount(data.categoryId);

    return prompt;
}

export async function updatePrompt(
    id: string,
    updates: Partial<Omit<Prompt, "id" | "createdAt">>
): Promise<Prompt | undefined> {
    const db = await getDB();
    const existing = await db.get("prompts", id);
    if (!existing) return undefined;

    const updated: Prompt = {
        ...existing,
        ...updates,
        updatedAt: new Date(),
    };

    await db.put("prompts", updated);
    return updated;
}

export async function deletePrompt(id: string): Promise<void> {
    const db = await getDB();
    const prompt = await db.get("prompts", id);
    if (!prompt) return;

    await db.delete("prompts", id);

    // Decrement category count
    await decrementCategoryCount(prompt.categoryId);
}

export async function incrementUsageCount(id: string): Promise<void> {
    const db = await getDB();
    const prompt = await db.get("prompts", id);
    if (!prompt) return;

    await db.put("prompts", {
        ...prompt,
        usageCount: prompt.usageCount + 1,
        updatedAt: new Date(),
    });
}

export async function toggleFavorite(id: string): Promise<boolean> {
    const db = await getDB();
    const prompt = await db.get("prompts", id);
    if (!prompt) return false;

    const newValue = !prompt.isFavorite;
    await db.put("prompts", {
        ...prompt,
        isFavorite: newValue,
        updatedAt: new Date(),
    });

    return newValue;
}

// ─────────────────────────────────────────
// CATEGORIES — CRUD OPERATIONS
// ─────────────────────────────────────────

export async function getAllCategories(): Promise<Category[]> {
    const db = await getDB();
    return db.getAll("categories");
}

export async function createCategory(
    data: Omit<Category, "id" | "promptCount">
): Promise<Category> {
    const db = await getDB();

    const category: Category = {
        ...data,
        id: crypto.randomUUID(),
        promptCount: 0,
    };

    await db.add("categories", category);
    return category;
}

export async function deleteCategory(id: string): Promise<void> {
    const db = await getDB();
    await db.delete("categories", id);
}

async function incrementCategoryCount(categoryId: string): Promise<void> {
    const db = await getDB();
    const cat = await db.get("categories", categoryId);
    if (!cat) return;
    await db.put("categories", { ...cat, promptCount: cat.promptCount + 1 });
}

async function decrementCategoryCount(categoryId: string): Promise<void> {
    const db = await getDB();
    const cat = await db.get("categories", categoryId);
    if (!cat) return;
    await db.put("categories", {
        ...cat,
        promptCount: Math.max(0, cat.promptCount - 1),
    });
}

// ─────────────────────────────────────────
// SEED — Run once on first launch
// ─────────────────────────────────────────

export async function seedIfEmpty(): Promise<void> {
    const db = await getDB();

    const existingPrompts = await db.count("prompts");
    if (existingPrompts > 0) return; // Already seeded, skip

    // Seed categories first
    const categoryTx = db.transaction("categories", "readwrite");
    await Promise.all([
        ...SEED_CATEGORIES.map((cat) => categoryTx.store.add(cat)),
        categoryTx.done,
    ]);

    // Seed prompts
    const promptTx = db.transaction("prompts", "readwrite");
    await Promise.all([
        ...SEED_PROMPTS.map((prompt) => promptTx.store.add(prompt)),
        promptTx.done,
    ]);
}

// ─────────────────────────────────────────
// SEARCH — Client-side filtering & sorting
// ─────────────────────────────────────────

export function filterAndSortPrompts(
    prompts: Prompt[],
    {
        query,
        categoryId,
        sortBy,
        showFavorites,
        showRecent,
    }: {
        query: string;
        categoryId: string | null;
        sortBy: string;
        showFavorites: boolean;
        showRecent: boolean;
    }
): Prompt[] {
    let result = [...prompts];

    // Filter by search query (title + content)
    if (query.trim()) {
        const q = query.toLowerCase();
        result = result.filter(
            (p) =>
                p.title.toLowerCase().includes(q) ||
                p.content.toLowerCase().includes(q) ||
                p.tags.some((t) => t.toLowerCase().includes(q))
        );
    }

    // Filter by category
    if (categoryId) {
        result = result.filter((p) => p.categoryId === categoryId);
    }

    // Filter favorites
    if (showFavorites) {
        result = result.filter((p) => p.isFavorite);
    }

    // Filter recent (last 7 days)
    if (showRecent) {
        const sevenDaysAgo = new Date();
        sevenDaysAgo.setDate(sevenDaysAgo.getDate() - 7);
        result = result.filter((p) => new Date(p.updatedAt) >= sevenDaysAgo);
    }

    // Sort
    switch (sortBy) {
        case "lastUsed":
            result.sort((a, b) => new Date(b.updatedAt).getTime() - new Date(a.updatedAt).getTime());
            break;
        case "newest":
            result.sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
            break;
        case "oldest":
            result.sort((a, b) => new Date(a.createdAt).getTime() - new Date(b.createdAt).getTime());
            break;
        case "alphabetical":
            result.sort((a, b) => a.title.localeCompare(b.title));
            break;
        case "mostUsed":
            result.sort((a, b) => b.usageCount - a.usageCount);
            break;
        default:
            break;
    }

    return result;
}
