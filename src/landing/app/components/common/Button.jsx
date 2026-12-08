import React from "react";
import { RotatingLines } from "react-loader-spinner";

// utils
import { cn } from "../../utils/cn";

const LoadingSlot = ({ strokeColor = "white" }) => (
  <span
    aria-hidden
    data-testid="button-loading-slot"
    className="pointer-events-none absolute inset-0 flex items-center justify-center"
  >
    <RotatingLines
      strokeColor={strokeColor}
      strokeWidth="5"
      width="20"
      visible={true}
    />
  </span>
);

const SIZE_CLASSES = {
  md: "min-h-12 px-6 py-3 text-base",
  sm: "px-3 py-2 text-sm",
  xs: "px-4 py-2 text-xs",
};

// Variant styling built from the tokens already used by PrimaryButton /
// SecondaryButton, extended with outline/ghost/soft for smaller inline
// actions (form buttons, retake/cancel/edit links) that previously
// duplicated these strings inline instead of reusing a shared component.
const VARIANT_CLASSES = {
  primary: {
    base: "border-[1.5px]",
    enabled:
      "text-white bg-[linear-gradient(135deg,#5013c0_0%,#7a4fd6_100%)] shadow-[0_10px_22px_-10px_rgba(80,19,192,0.7)] hover:brightness-110 cursor-pointer clickable border-transparent",
    disabled: "text-neutral-shade200 bg-primary-shade200 border-primary-shade200",
    spinnerColor: "white",
  },
  secondary: {
    base: "border-[1.5px] border-primary-shade600",
    enabled: "bg-primary-shade500 text-white cursor-pointer clickable",
    disabled: "bg-primary-shade200 text-primary-shade600",
    spinnerColor: "white",
  },
  outline: {
    base: "border border-primary-shade600",
    enabled: "text-primary-shade600 cursor-pointer clickable",
    disabled: "text-primary-shade200 border-primary-shade200",
    spinnerColor: "#5013c0",
  },
  ghost: {
    base: "",
    enabled: "text-primary-shade600 cursor-pointer clickable",
    disabled: "text-content-muted",
    spinnerColor: "#5013c0",
  },
  soft: {
    base: "",
    enabled: "bg-primary-shade100 text-primary-shade700 cursor-pointer clickable",
    disabled: "bg-primary-shade100 text-content-muted",
    spinnerColor: "#4811ad",
  },
};

/**
 * Button — shared action-button primitive.
 *
 * `PrimaryButton` / `SecondaryButton` below are thin, backward-compatible
 * presets of this component (unchanged visual output for existing callers).
 * For new call sites needing an outline/ghost/soft inline action button
 * (previously hand-copied Tailwind strings), use `Button` directly with a
 * `variant`/`size`.
 *
 * When `loading` is true, label text is hidden (keeps width) and a centered
 * spinner overlays the button — so idle labels stay optically centered.
 */
export const Button = ({
  variant = "primary",
  size = "md",
  disabled = false,
  loading = false,
  onClick,
  buttonText,
  loadingText,
  className = "",
  type = "button",
  children,
  autoFocus,
  ...rest
}) => {
  const variantClasses = VARIANT_CLASSES[variant] || VARIANT_CLASSES.primary;
  const content = buttonText ?? children;
  const label = loading ? loadingText || content : content;

  return (
    <button
      type={type}
      autoFocus={autoFocus}
      aria-busy={loading || undefined}
      {...rest}
      disabled={disabled || loading}
      onClick={onClick}
      className={cn(
        "relative rounded-xl justify-center items-center inline-flex transition-all ease-in-out duration-300 leading-none font-bold whitespace-nowrap",
        SIZE_CLASSES[size],
        variantClasses.base,
        disabled ? variantClasses.disabled : variantClasses.enabled,
        className,
      )}
    >
      <span className={loading ? "invisible" : undefined}>{label}</span>
      {loading && <LoadingSlot strokeColor={variantClasses.spinnerColor} />}
    </button>
  );
};

export const PrimaryButton = (props) => (
  <Button variant="primary" size="md" {...props} />
);

export const SecondaryButton = (props) => (
  <Button variant="secondary" size="md" {...props} />
);
