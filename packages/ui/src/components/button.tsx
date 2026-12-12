import type { VariantProps } from "class-variance-authority";
import { cva } from "class-variance-authority";
import { Slot } from "radix-ui";
import type { ComponentProps } from "react";
import { cn } from "../lib/cn";

const buttonVariants = cva(
  [
    "inline-flex shrink-0 items-center justify-center gap-2",
    "rounded-lg text-sm font-medium whitespace-nowrap outline-none",
    "aria-invalid:outline-danger",
    "is-disabled:cursor-not-allowed is-disabled:shadow-none is-disabled:grayscale is-disabled:opacity-70",
    "[&_svg]:pointer-events-none [&_svg]:shrink-0 [&_svg:not([class*='size-'])]:size-4",
  ],
  {
    variants: {
      variant: {
        default: "variant-solid",
        destructive: "variant-solid danger",
        outline: "variant-outlined neutral",
        secondary: "variant-soft accent",
        ghost: "variant-ghost neutral",
        link: "focus-ring text-primary underline-offset-4 is-hover:underline is-disabled:text-disabled-foreground",
      },
      size: {
        default: "h-10 px-3 py-2 has-[>svg]:px-2.5",
        xs: "h-6 gap-1 px-1.5 text-xs has-[>svg]:px-1 [&_svg:not([class*='size-'])]:size-3",
        sm: "h-8 gap-1.5 px-2.5 has-[>svg]:px-2",
        lg: "h-11 px-5 has-[>svg]:px-3.5",
        icon: "size-10",
        "icon-xs": "size-6 [&_svg:not([class*='size-'])]:size-3",
        "icon-sm": "size-8",
        "icon-lg": "size-11",
      },
    },
    defaultVariants: {
      variant: "default",
      size: "default",
    },
  },
);

export type ButtonProps = ComponentProps<"button"> &
  VariantProps<typeof buttonVariants> & {
    asChild?: boolean;
  };

function Button({
  className,
  variant,
  size,
  asChild = false,
  ...props
}: ButtonProps) {
  const Comp = asChild ? Slot.Root : "button";

  return (
    <Comp
      data-slot="button"
      data-variant={variant}
      data-size={size}
      className={cn(buttonVariants({ variant, size }), className)}
      {...props}
    />
  );
}

export { Button, buttonVariants };
