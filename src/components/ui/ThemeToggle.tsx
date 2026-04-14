import { useTheme } from "next-themes";
import { Sun, Moon, Monitor } from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";
import { cn } from "@/lib/utils";
import { useState, useEffect } from "react";

interface ThemeToggleProps {
  size?: "sm" | "md" | "lg";
  className?: string;
  showLabel?: boolean;
}

function ThemeToggle({ size = "md", className, showLabel = false }: ThemeToggleProps) {
  const { theme, setTheme, resolvedTheme } = useTheme();
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
  }, []);

  if (!mounted) {
    return (
      <button
        className={cn(
          "flex items-center gap-2 rounded-xl transition-all duration-200",
          size === "sm" && "p-1.5",
          size === "md" && "p-2",
          size === "lg" && "p-2.5",
          "bg-muted hover:bg-muted/80",
          className
        )}
        aria-label="Toggle theme"
      >
        <div className="w-5 h-5 rounded-full bg-muted-foreground/30 animate-pulse" />
      </button>
    );
  }

  const themes: { value: string; icon: React.ReactNode; label: string }[] = [
    { value: "light", icon: <Sun className="w-4 h-4" />, label: "Light" },
    { value: "dark", icon: <Moon className="w-4 h-4" />, label: "Dark" },
    { value: "system", icon: <Monitor className="w-4 h-4" />, label: "System" },
  ];

  const currentTheme = theme || "light";

  return (
    <div className="flex items-center gap-1">
      {showLabel && (
        <span className="text-xs text-muted-foreground mr-2">Theme:</span>
      )}
      {themes.map(({ value, icon, label }) => (
        <button
          key={value}
          onClick={() => setTheme(value)}
          className={cn(
            // Base
            "relative flex items-center justify-center rounded-lg transition-all duration-200",
            "hover:bg-muted",
            // Size
            size === "sm" && "p-1.5",
            size === "md" && "p-2",
            size === "lg" && "p-2.5",
            // Active state
            currentTheme === value && "bg-primary/15 text-primary",
            className
          )}
          aria-label={`Switch to ${label} mode`}
          title={label}
        >
          <AnimatePresence mode="wait">
            <motion.span
              key={currentTheme === value ? value : "default"}
              initial={{ scale: 0.8, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.8, opacity: 0 }}
              transition={{ duration: 0.15 }}
            >
              {icon}
            </motion.span>
          </AnimatePresence>
        </button>
      ))}
    </div>
  );
}

export { ThemeToggle };
