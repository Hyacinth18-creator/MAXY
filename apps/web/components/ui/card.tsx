import type { HTMLAttributes, ReactNode } from "react";
import { twMerge } from "tailwind-merge";

export function Card({
  className,
  children,
  ...props
}: HTMLAttributes<HTMLDivElement> & { children: ReactNode }) {
  return (
    <div
      className={twMerge("rounded-card border border-border bg-white shadow-card", className)}
      {...props}
    >
      {children}
    </div>
  );
}
