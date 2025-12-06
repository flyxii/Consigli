import * as React from "react";
import { Slot } from "@radix-ui/react-slot";
import { cva, type VariantProps } from "class-variance-authority";
import { cn } from "../utils/cn";
import { textStyles } from "./text";

export const buttonStyleVariants = {
  primary: "text-foreground",
  ghost: "bg-white/10 text-foreground hover:bg-white/30 cursor-pointer",
};

const buttonVariants = cva(
  "disabled:pointer-events-none disabled:opacity-50 cursor-pointer w-min inline-flex items-center justify-center gap-2 whitespace-nowrap transition-colors transition-bg global-focus disabled:pointer-events-none disabled:opacity-50 [&_svg]:pointer-events-none [&_svg]:size-4 [&_svg]:shrink-0",
  {
    variants: {
      variant: buttonStyleVariants,
      textVariant: textStyles,
      round: {
        true: "rounded-full",
        false: "rounded-md",
      },
      size: {
        default: "px-3 py-1.5 min-w-32",
        sm: "text-sm min-w-8 min-h-8",
      },
    },
    defaultVariants: {
      variant: "primary",
      textVariant: "body2",
      round: false,
      size: "default",
    },
  },
);

export interface ButtonProps
  extends
    Omit<React.ButtonHTMLAttributes<HTMLButtonElement>, "type">,
    VariantProps<typeof buttonVariants> {
  type?: React.ButtonHTMLAttributes<HTMLButtonElement>["type"];
  asChild?: boolean;
}

const Button = React.forwardRef<HTMLButtonElement, ButtonProps>(
  (
    {
      className,
      variant,
      textVariant,
      round,
      size,
      type = "button",
      asChild = false,
      ...props
    },
    ref,
  ) => {
    const Comp = asChild ? Slot : "button";
    return (
      <Comp
        className={cn(
          buttonVariants({ variant, textVariant, round, size, className }),
        )}
        type={type}
        ref={ref}
        {...props}
      />
    );
  },
);
Button.displayName = "Button";

export { Button, buttonVariants };
