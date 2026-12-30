"use client";

import { useRef, useState, type ReactNode, type MouseEvent } from "react";
import { cn } from "@/lib/utils";

interface TiltCardProps {
  children: ReactNode;
  className?: string;
  maxTilt?: number;
  glare?: boolean;
}

export function TiltCard({
  children,
  className,
  maxTilt = 7,
  glare = true,
}: TiltCardProps) {
  const ref = useRef<HTMLDivElement>(null);
  const [style, setStyle] = useState({
    rx: 0,
    ry: 0,
    gx: 50,
    gy: 50,
    hovering: false,
  });

  const handleMove = (e: MouseEvent<HTMLDivElement>) => {
    const el = ref.current;
    if (!el) return;
    const rect = el.getBoundingClientRect();
    const x = (e.clientX - rect.left) / rect.width;
    const y = (e.clientY - rect.top) / rect.height;
    setStyle({
      rx: (0.5 - y) * maxTilt * 2,
      ry: (x - 0.5) * maxTilt * 2,
      gx: x * 100,
      gy: y * 100,
      hovering: true,
    });
  };

  const handleLeave = () => {
    setStyle({ rx: 0, ry: 0, gx: 50, gy: 50, hovering: false });
  };

  return (
    <div
      ref={ref}
      onMouseMove={handleMove}
      onMouseLeave={handleLeave}
      className={cn("relative transition-transform duration-300 ease-out will-change-transform", className)}
      style={{
        transform: `perspective(1100px) rotateX(${style.rx}deg) rotateY(${style.ry}deg) translateY(${style.hovering ? -4 : 0}px)`,
        transformStyle: "preserve-3d",
      }}
    >
      {children}
      {glare && (
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 rounded-[inherit] transition-opacity duration-300"
          style={{
            opacity: style.hovering ? 1 : 0,
            background: `radial-gradient(420px circle at ${style.gx}% ${style.gy}%, rgba(234, 217, 181, 0.14), transparent 55%)`,
          }}
        />
      )}
    </div>
  );
}
