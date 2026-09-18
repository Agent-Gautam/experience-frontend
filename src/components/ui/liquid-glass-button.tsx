import * as React from "react"
import { Button as ButtonPrimitive } from "@base-ui/react/button"
import { cva, type VariantProps } from "class-variance-authority"
import { cn } from "@/lib/utils"

/**
 * iOS & iPadOS Liquid Glass Button Variants
 * Designed from Figma node 5473:26011 (iOS and iPadOS 26 Design System)
 */
const liquidGlassButtonVariants = cva(
  "group/liquid-btn relative inline-flex items-center justify-center font-medium select-none overflow-hidden transition-all duration-200 ease-out cursor-pointer active:scale-[0.97] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:pointer-events-none disabled:opacity-40 disabled:shadow-none [&_svg]:shrink-0 [&_svg:not([class*='size-'])]:size-[19px]",
  {
    variants: {
      variant: {
        // Untinted / Clear Frosted Glass
        glass:
          "bg-white/65 dark:bg-neutral-900/65 backdrop-blur-2xl backdrop-saturate-150 text-[#1a1a1a] dark:text-neutral-100 border border-white/60 dark:border-white/15 shadow-[0_8px_40px_0_rgba(0,0,0,0.12),inset_0_1px_1.5px_0_rgba(255,255,255,0.8),inset_0_-1px_1.5px_0_rgba(0,0,0,0.06)] hover:bg-white/80 dark:hover:bg-neutral-800/80 hover:shadow-[0_12px_44px_0_rgba(0,0,0,0.16),inset_0_1px_2px_0_rgba(255,255,255,0.9)] active:bg-white/90",
        // Tinted Accent (Apple iOS Blue / Accent Tint)
        tinted:
          "bg-[#0091ff] text-white border border-white/25 shadow-[0_8px_40px_0_rgba(0,145,255,0.32),inset_0_1.5px_2px_0_rgba(255,255,255,0.45),inset_0_-1.5px_2px_0_rgba(0,0,0,0.18)] hover:brightness-108 hover:shadow-[0_12px_44px_0_rgba(0,145,255,0.42),inset_0_1.5px_2px_0_rgba(255,255,255,0.55)] active:brightness-95",
      },
      size: {
        default: "h-[48px] px-5 py-[6px] gap-2 rounded-full text-[17px] tracking-[-0.01em]",
        sm: "h-[40px] px-4 py-1 gap-1.5 rounded-full text-[15px] tracking-[-0.01em] [&_svg:not([class*='size-'])]:size-[16px]",
        lg: "h-[56px] px-6 py-2 gap-2.5 rounded-full text-[19px] tracking-[-0.01em] [&_svg:not([class*='size-'])]:size-[22px]",
        icon: "size-[48px] p-0 rounded-full",
        "icon-sm": "size-[40px] p-0 rounded-full [&_svg:not([class*='size-'])]:size-[16px]",
        "icon-lg": "size-[56px] p-0 rounded-full [&_svg:not([class*='size-'])]:size-[22px]",
      },
    },
    defaultVariants: {
      variant: "tinted",
      size: "default",
    },
  }
)

export interface LiquidGlassButtonProps
  extends React.ComponentPropsWithoutRef<typeof ButtonPrimitive>,
    VariantProps<typeof liquidGlassButtonVariants> {
  /** Optional leading icon */
  icon?: React.ReactNode
  /** Optional trailing icon */
  endIcon?: React.ReactNode
  /** Whether to render only the icon in a circular pill */
  isIconOnly?: boolean
}

const LiquidGlassButton = React.forwardRef<HTMLButtonElement, LiquidGlassButtonProps>(
  (
    {
      className,
      variant = "tinted",
      size = "default",
      icon,
      endIcon,
      isIconOnly,
      children,
      ...props
    },
    ref
  ) => {
    // If isIconOnly is specified or there is only an icon and no children, adjust the size to icon mode if default size was passed
    const computedSize =
      isIconOnly || (icon && !children && !endIcon)
        ? size === "sm"
          ? "icon-sm"
          : size === "lg"
            ? "icon-lg"
            : "icon"
        : size

    return (
      <ButtonPrimitive
        ref={ref}
        data-slot="liquid-glass-button"
        className={cn(
          liquidGlassButtonVariants({
            variant,
            size: computedSize,
            className,
          })
        )}
        {...props}
      >
        {/* Subtle inner liquid glass gradient reflection effect */}
        <span
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 rounded-[inherit] bg-gradient-to-b from-white/20 via-transparent to-black/5"
        />

        {/* Leading Icon */}
        {icon && (
          <span className="relative z-10 inline-flex items-center justify-center">
            {icon}
          </span>
        )}

        {/* Text Content */}
        {children && <span className="relative z-10 leading-none">{children}</span>}

        {/* Trailing Icon */}
        {endIcon && (
          <span className="relative z-10 inline-flex items-center justify-center">
            {endIcon}
          </span>
        )}
      </ButtonPrimitive>
    )
  }
)

LiquidGlassButton.displayName = "LiquidGlassButton"

export { LiquidGlassButton, liquidGlassButtonVariants }
