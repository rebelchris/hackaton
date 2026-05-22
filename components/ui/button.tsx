"use client";

import * as React from "react";
import { cva, type VariantProps } from "class-variance-authority";
import { cn } from "@/lib/utils";

const buttonVariants = cva(
  "inline-flex items-center justify-center gap-2 whitespace-nowrap rounded-lg text-sm font-medium transition-all focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent/50 disabled:opacity-50 disabled:pointer-events-none",
  {
    variants: {
      variant: {
        default:
          "bg-white text-bg hover:bg-white/90 shadow-[0_8px_30px_-12px_rgba(255,255,255,0.5)]",
        primary:
          "relative bg-gradient-to-b from-[#8b6dff] to-[#5d3df0] text-white border border-white/15 hover:from-[#9b7fff] hover:to-[#6e4ff5] shadow-[0_8px_28px_-8px_rgba(124,92,255,0.7),inset_0_1px_0_rgba(255,255,255,0.18)]",
        ghost:
          "text-ink-muted hover:text-ink hover:bg-white/5",
        outline:
          "border border-white/10 bg-white/[0.02] text-ink hover:bg-white/5 hover:border-white/20",
        subtle:
          "bg-white/[0.04] text-ink hover:bg-white/[0.08]",
      },
      size: {
        default: "h-9 px-4",
        sm: "h-8 px-3 text-xs",
        lg: "h-11 px-6 text-base",
        icon: "h-9 w-9",
      },
    },
    defaultVariants: { variant: "default", size: "default" },
  },
);

export interface ButtonProps
  extends React.ButtonHTMLAttributes<HTMLButtonElement>,
    VariantProps<typeof buttonVariants> {
  asChild?: boolean;
}

// Minimal Slot — clones the single child and merges className/refs so we can
// apply button styling to an arbitrary element (e.g. next/link's <Link>).
const Slot = React.forwardRef<HTMLElement, React.HTMLAttributes<HTMLElement> & { children?: React.ReactNode }>(
  ({ children, className, ...slotProps }, ref) => {
    if (!React.isValidElement(children)) return null;
    const child = children as React.ReactElement<{ className?: string; ref?: React.Ref<HTMLElement> }>;
    return React.cloneElement(child, {
      ...slotProps,
      ...child.props,
      className: cn(className, child.props.className),
      ref,
    });
  },
);
Slot.displayName = "Slot";

export const Button = React.forwardRef<HTMLButtonElement, ButtonProps>(
  ({ className, variant, size, asChild, ...props }, ref) => {
    const Comp = asChild ? (Slot as unknown as React.ElementType) : "button";
    return <Comp ref={ref} className={cn(buttonVariants({ variant, size }), className)} {...props} />;
  },
);
Button.displayName = "Button";

export { buttonVariants };
