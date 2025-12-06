import React from "react";
import { cva } from "class-variance-authority";
import { cn } from "../utils/cn";
import type { VariantProps } from "class-variance-authority";

export const textStyles = {
  h1: "text-5xl font-light lg:text-7xl",
  h2: "text-4xl font-light lg:text-6xl",
  h3: "text-4xl font-light lg:text-5xl",
  h4: "text-2xl font-light lg:text-3xl",
  h5: "text-xl font-light lg:text-2xl",
  body1: "text-base font-normal",
  body2: "text-sm font-normal",
  caption: "text-xs font-normal",
  error: "text-sm font-normal text-tertiary",
};

const baseStyles = "antialiased whitespace-pre-line text-foreground";

const textVariants = cva(baseStyles, {
  variants: {
    variant: textStyles,
    size: {
      xs: "text-xs",
      sm: "text-sm",
      md: "text-base",
      lg: "text-lg",
      xl: "text-xl",
      "2xl": "text-2xl",
      "3xl": "text-3xl",
      "4xl": "text-4xl",
      "5xl": "text-5xl",
      "6xl": "text-6xl",
      "7xl": "text-7xl",
      "8xl": "text-8xl",
    },
    weight: {
      light: "font-light",
      normal: "font-normal",
      medium: "font-medium",
      bold: "font-bold",
    },
    italic: {
      true: "italic",
    },
    underline: {
      true: "underline underline-offset-4",
    },
  },
  defaultVariants: {
    variant: "body1",
  },
});

export const variantToTag = {
  h1: "h1",
  h2: "h2",
  h3: "h3",
  h4: "h4",
  h5: "h5",
  body1: "p",
  body2: "p",
  caption: "span",
  error: "span",
} as const;

interface TextProps extends VariantProps<typeof textVariants> {
  htmlTag?: "p" | "h1" | "h2" | "h3" | "h4" | "span" | "div";
  variant?: keyof typeof variantToTag;
  className?: string;
  children: React.ReactNode;
}

export const Text: React.FC<TextProps> = ({
  htmlTag,
  variant = "body1",
  size,
  weight,
  italic,
  underline,
  className,
  children,
  ...props
}) => {
  const Component = htmlTag || variantToTag[variant];

  return React.createElement(
    Component,
    {
      className: cn(
        textVariants({ variant, size, weight, italic, underline }),
        className,
      ),
      ...props,
    },
    children,
  );
};
