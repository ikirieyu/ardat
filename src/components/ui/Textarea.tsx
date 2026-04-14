import { forwardRef, useEffect, useRef } from "react";
import { cn } from "@/lib/utils";

interface TextareaProps extends React.TextareaHTMLAttributes<HTMLTextAreaElement> {
  label?: string;
  error?: string;
  helperText?: string;
  autoResize?: boolean;
  minRows?: number;
  maxRows?: number;
}

const Textarea = forwardRef<HTMLTextAreaElement, TextareaProps>(
  (
    { className, label, error, helperText, autoResize = false, minRows = 3, maxRows = 8, id, onChange, ...props },
    ref
  ) => {
    const textareaRef = useRef<HTMLTextAreaElement>(null);
    const inputId = id || label?.toLowerCase().replace(/\s+/g, "-");

    const adjustHeight = () => {
      const textarea = textareaRef.current;
      if (!textarea || !autoResize) return;

      textarea.style.height = "auto";
      const lineHeight = parseFloat(getComputedStyle(textarea).lineHeight);
      const maxHeight = lineHeight * maxRows;
      const minHeight = lineHeight * minRows;
      textarea.style.height = `${Math.min(textarea.scrollHeight, maxHeight)}px`;
      textarea.style.height = `${Math.max(parseFloat(textarea.style.height), minHeight)}px`;
    };

    useEffect(() => {
      adjustHeight();
    }, [props.value, autoResize]);

    const handleChange = (e: React.ChangeEvent<HTMLTextAreaElement>) => {
      onChange?.(e);
      if (autoResize) {
        adjustHeight();
      }
    };

    return (
      <div className="w-full">
        {label && (
          <label
            htmlFor={inputId}
            className="block text-sm font-medium text-foreground/80 mb-1.5"
          >
            {label}
          </label>
        )}
        <textarea
          ref={(node) => {
            if (typeof ref === "function") ref(node);
            else if (ref) (ref as React.MutableRefObject<HTMLTextAreaElement | null>).current = node;
            textareaRef.current = node;
          }}
          id={inputId}
          rows={minRows}
          className={cn(
            // Base
            "w-full px-4 py-2.5 rounded-xl border bg-background text-foreground placeholder:text-muted-foreground/50",
            // Focus
            "focus:outline-none focus:ring-2 focus:ring-ring/50 focus:border-primary transition-all duration-200",
            // Resize disabled (handled by JS)
            "resize-none",
            // Error state
            error
              ? "border-red-500 focus:ring-red-500/50 focus:border-red-500"
              : "border-border",
            className
          )}
          onChange={handleChange}
          {...props}
        />
        {error && <p className="mt-1.5 text-sm text-red-500">{error}</p>}
        {helperText && !error && (
          <p className="mt-1.5 text-sm text-muted-foreground">{helperText}</p>
        )}
      </div>
    );
  }
);

Textarea.displayName = "Textarea";

export { Textarea };
