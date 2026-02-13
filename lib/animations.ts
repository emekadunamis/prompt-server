import { Variants } from "framer-motion";

// Helper for reduced motion
// In a real app, you might use a hook to detect this, but for variants file we can check window if available
// const prefersReducedMotion = typeof window !== "undefined" ? window.matchMedia("(prefers-reduced-motion: reduce)").matches : false;
// For simplicity in variants, we'll assume standard motion or let Framer handle reduction if configured globally.

// Modal backdrop
export const backdropVariants: Variants = {
    hidden: { opacity: 0 },
    visible: { opacity: 1, transition: { duration: 0.2 } },
    exit: { opacity: 0, transition: { duration: 0.15 } },
};

// Modal content panel
export const modalVariants: Variants = {
    hidden: { opacity: 0, scale: 0.95, y: 8 },
    visible: {
        opacity: 1,
        scale: 1,
        y: 0,
        transition: { type: "spring", damping: 28, stiffness: 380, mass: 0.8 },
    },
    exit: {
        opacity: 0,
        scale: 0.97,
        y: 4,
        transition: { duration: 0.18, ease: "easeIn" },
    },
};

// Prompt card entering the grid
export const cardVariants: Variants = {
    hidden: { opacity: 0, y: 16, scale: 0.98 },
    visible: (i: number) => ({
        opacity: 1,
        y: 0,
        scale: 1,
        transition: {
            delay: i * 0.05, // staggered by index
            type: "spring",
            damping: 26,
            stiffness: 300,
        },
    }),
    exit: {
        opacity: 0,
        scale: 0.96,
        y: -8,
        transition: { duration: 0.15, ease: "easeIn" },
    },
};

// Tag pill entering
export const tagVariants: Variants = {
    hidden: { opacity: 0, scale: 0.75 },
    visible: {
        opacity: 1,
        scale: 1,
        transition: { type: "spring", damping: 20, stiffness: 400 },
    },
    exit: {
        opacity: 0,
        scale: 0.75,
        transition: { duration: 0.12 },
    },
};

// Sidebar category items
export const sidebarItemVariants: Variants = {
    hidden: { opacity: 0, x: -8 },
    visible: (i: number) => ({
        opacity: 1,
        x: 0,
        transition: { delay: i * 0.04, duration: 0.2, ease: "easeOut" },
    }),
};

// Empty state
export const emptyStateVariants: Variants = {
    hidden: { opacity: 0, y: 24, scale: 0.97 },
    visible: {
        opacity: 1,
        y: 0,
        scale: 1,
        transition: { type: "spring", damping: 24, stiffness: 260 },
    },
};

// Stagger container (parent of staggered children)
export const staggerContainer: Variants = {
    hidden: {},
    visible: { transition: { staggerChildren: 0.05, delayChildren: 0.05 } },
    exit: { transition: { staggerChildren: 0.03, staggerDirection: -1 } },
};

// Fade + slide up (general purpose)
export const fadeUp: Variants = {
    hidden: { opacity: 0, y: 10 },
    visible: {
        opacity: 1,
        y: 0,
        transition: { duration: 0.25, ease: "easeOut" },
    },
    exit: { opacity: 0, y: -6, transition: { duration: 0.15 } },
};

// Shake animation for validation errors
export const shakeVariants: Variants = {
    shake: {
        x: [0, -8, 8, -6, 6, -3, 3, 0],
        transition: { duration: 0.4, ease: "easeInOut" },
    },
};
