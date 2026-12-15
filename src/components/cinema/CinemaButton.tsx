import {
  forwardRef,
  useRef,
  type ButtonHTMLAttributes,
  type AnchorHTMLAttributes,
  type ReactNode,
} from "react";
import { Link } from "react-router-dom";

import { useMagnetic } from "@/hooks/useMagnetic";
import { cn } from "@/lib/utils";

export type CinemaButtonVariant = "red" | "black" | "ghost-dark" | "ghost-light";
export type CinemaButtonSize = "sm" | "md" | "lg";

interface BaseProps {
  variant?: CinemaButtonVariant;
  size?: CinemaButtonSize;
  magnetic?: boolean;
  icon?: "play" | "arrow";
  className?: string;
  children: ReactNode;
}

export type CinemaButtonProps = BaseProps &
  (
    | ({ to: string; href?: never } & Omit<
        AnchorHTMLAttributes<HTMLAnchorElement>,
        "href"
      >)
    | ({ href: string; to?: never } & AnchorHTMLAttributes<HTMLAnchorElement>)
    | ({ to?: never; href?: never } & ButtonHTMLAttributes<HTMLButtonElement>)
  );

function IconGlyph({ kind }: { kind: "play" | "arrow" }) {
  if (kind === "play") {
    return (
      <svg
        width="10"
        height="11"
        viewBox="0 0 10 11"
        fill="none"
        aria-hidden="true"
        className="shrink-0"
      >
        <path d="M1.5 1.25L8.75 5.5L1.5 9.75V1.25Z" fill="currentColor" />
      </svg>
    );
  }
  return (
    <svg
      width="12"
      height="10"
      viewBox="0 0 12 10"
      fill="none"
      aria-hidden="true"
      className="shrink-0"
    >
      <path
        d="M1 5H10.5M10.5 5L6.75 1.25M10.5 5L6.75 8.75"
        stroke="currentColor"
        strokeWidth="1.4"
        strokeLinecap="square"
      />
    </svg>
  );
}

const VARIANT_STYLES: Record<
  CinemaButtonVariant,
  {
    root: string;
    wipe: string;
    label: string;
    iconCell: string;
  }
> = {
  red: {
    root: "border-signal bg-signal/92 backdrop-blur-md text-white shadow-[0_8px_24px_-6px_rgba(214,42,47,0.45)]",
    wipe: "bg-ink/90",
    label: "text-white",
    iconCell:
      "border-l border-signal bg-white text-ink group-hover/cbtn:text-signal group-focus-visible/cbtn:text-signal",
  },
  black: {
    root: "border-paper/30 bg-white/[0.08] backdrop-blur-md text-paper hover:border-paper/60",
    wipe: "bg-signal",
    label:
      "text-paper group-hover/cbtn:text-white group-focus-visible/cbtn:text-white",
    iconCell:
      "border-l border-paper/25 bg-paper text-ink group-hover/cbtn:bg-white group-hover/cbtn:text-signal group-focus-visible/cbtn:text-signal",
  },
  "ghost-dark": {
    root: "border-paper/35 bg-white/[0.06] backdrop-blur-md text-paper hover:border-paper/75 focus-visible:border-paper",
    wipe: "bg-paper",
    label:
      "text-paper group-hover/cbtn:text-ink group-focus-visible/cbtn:text-ink",
    iconCell:
      "border-l border-paper/35 bg-paper/95 text-ink group-hover/cbtn:bg-signal group-hover/cbtn:text-white group-hover/cbtn:border-signal group-focus-visible/cbtn:bg-signal group-focus-visible/cbtn:text-white",
  },
  "ghost-light": {
    root: "border-paper/35 bg-white/[0.07] backdrop-blur-md text-paper hover:border-paper/75 focus-visible:border-paper",
    wipe: "bg-paper",
    label:
      "text-paper group-hover/cbtn:text-ink group-focus-visible/cbtn:text-ink",
    iconCell:
      "border-l border-paper/35 bg-paper/95 text-ink group-hover/cbtn:bg-signal group-hover/cbtn:text-white group-hover/cbtn:border-signal group-focus-visible/cbtn:bg-signal group-focus-visible/cbtn:text-white",
  },
};

const SIZE_STYLES: Record<
  CinemaButtonSize,
  { height: string; px: string; cell: string; text: string }
> = {
  sm: {
    height: "h-9",
    px: "px-3.5",
    cell: "w-9 h-full",
    text: "text-[11px]",
  },
  md: {
    height: "h-11",
    px: "px-5",
    cell: "w-11 h-full",
    text: "text-[11px]",
  },
  lg: {
    height: "h-12",
    px: "px-6",
    cell: "w-12 h-full",
    text: "text-[12px]",
  },
};

export const CinemaButton = forwardRef<HTMLElement, CinemaButtonProps>(
  function CinemaButton(props, forwardedRef) {
    const {
      variant = "red",
      size = "md",
      magnetic = false,
      icon = "play",
      className,
      children,
      ...rest
    } = props;

    const innerRef = useRef<HTMLElement | null>(null);
    useMagnetic(innerRef, { enabled: magnetic, maxOffset: 8 });

    const setRef = (node: HTMLElement | null) => {
      innerRef.current = node;
      if (typeof forwardedRef === "function") forwardedRef(node);
      else if (forwardedRef) forwardedRef.current = node;
    };

    const styles = VARIANT_STYLES[variant];
    const sz = SIZE_STYLES[size];

    const sharedClass = cn(
      "group/cbtn relative inline-flex shrink-0 select-none items-stretch overflow-hidden rounded-[2px] border font-mono uppercase tracking-[0.12em]",
      "transition-transform duration-150 ease-[cubic-bezier(0.22,1,0.36,1)] active:scale-[0.97]",
      "focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-signal cursor-pointer",
      sz.height,
      sz.text,
      styles.root,
      className,
    );

    const content = (
      <>
        {/* Label half with left-to-right wipe */}
        <span
          className={cn(
            "relative flex items-center justify-center overflow-hidden whitespace-nowrap",
            sz.px,
          )}
        >
          <span
            aria-hidden="true"
            className={cn(
              "pointer-events-none absolute inset-0 origin-left scale-x-0 transition-transform duration-[400ms] ease-[cubic-bezier(0.22,1,0.36,1)] group-hover/cbtn:scale-x-100 group-focus-visible/cbtn:scale-x-100",
              styles.wipe,
            )}
          />
          <span
            className={cn(
              "relative z-10 inline-flex items-center gap-2 font-medium transition-transform duration-[350ms] ease-[cubic-bezier(0.22,1,0.36,1)] group-hover/cbtn:translate-x-1 group-focus-visible/cbtn:translate-x-1",
              styles.label,
            )}
          >
            {children}
          </span>
        </span>

        {/* Attached right square icon cell with clean pass-through arrow */}
        <span
          aria-hidden="true"
          className={cn(
            "relative flex shrink-0 items-center justify-center overflow-hidden transition-colors duration-[350ms] ease-[cubic-bezier(0.22,1,0.36,1)]",
            sz.cell,
            styles.iconCell,
          )}
        >
          <span className="transition-transform duration-[350ms] ease-[cubic-bezier(0.22,1,0.36,1)] group-hover/cbtn:translate-x-12 group-focus-visible/cbtn:translate-x-12">
            <IconGlyph kind={icon} />
          </span>
          <span className="absolute -translate-x-12 transition-transform duration-[350ms] ease-[cubic-bezier(0.22,1,0.36,1)] group-hover/cbtn:translate-x-0 group-focus-visible/cbtn:translate-x-0">
            <IconGlyph kind={icon} />
          </span>
        </span>
      </>
    );

    if ("to" in rest && rest.to) {
      const { to, ...linkProps } = rest;
      return (
        <Link
          ref={setRef as React.Ref<HTMLAnchorElement>}
          to={to}
          className={sharedClass}
          {...linkProps}
        >
          {content}
        </Link>
      );
    }

    if ("href" in rest && rest.href) {
      const { href, ...anchorProps } = rest;
      return (
        <a
          ref={setRef as React.Ref<HTMLAnchorElement>}
          href={href}
          className={sharedClass}
          {...anchorProps}
        >
          {content}
        </a>
      );
    }

    const buttonProps = rest as ButtonHTMLAttributes<HTMLButtonElement>;
    return (
      <button
        ref={setRef as React.Ref<HTMLButtonElement>}
        type={buttonProps.type ?? "button"}
        className={sharedClass}
        {...buttonProps}
      >
        {content}
      </button>
    );
  },
);
