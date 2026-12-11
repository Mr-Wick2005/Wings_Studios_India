import * as React from "react";
import { Toaster as SonnerToaster, toast, type ToasterProps } from "sonner";

/**
 * Studio-themed Toast viewport powered by Sonner.
 * Mount once near the application root (`<ToastViewport />` or `<Toaster />`).
 */
function Toaster({ position = "bottom-right", ...props }: ToasterProps) {
  return (
    <SonnerToaster
      theme="dark"
      position={position}
      toastOptions={{
        classNames: {
          toast:
            "group rounded-sm border border-border-strong bg-surface-1 text-foreground shadow-cinema font-sans",
          title: "font-display text-sm font-medium text-foreground",
          description: "font-sans text-xs text-ink-secondary",
          actionButton:
            "bg-primary text-primary-foreground font-medium rounded-xs px-3 py-1 text-xs",
          cancelButton:
            "bg-surface-2 text-ink-secondary rounded-xs px-3 py-1 text-xs",
          success: "border-success/60",
          error: "border-destructive/60",
          warning: "border-warning/60",
          info: "border-info/60",
        },
      }}
      style={
        {
          "--normal-bg": "var(--surface-1)",
          "--normal-text": "var(--foreground)",
          "--normal-border": "var(--border-strong)",
        } as React.CSSProperties
      }
      {...props}
    />
  );
}

export { Toaster, Toaster as ToastViewport, toast };
