"use client";

import React, { useEffect, useRef, useState } from "react";
import { cn } from "@/lib/utils";

export interface ScrollRevealProps extends React.HTMLAttributes<HTMLDivElement> {
  children: React.ReactNode;
  animation?: "fade-up" | "fade-down" | "fade-left" | "fade-right" | "zoom-in" | "fade";
  delay?: number; // delay in milliseconds
  duration?: number; // duration in milliseconds
  threshold?: number;
  once?: boolean;
  className?: string;
  as?: keyof React.JSX.IntrinsicElements;
}

export function ScrollReveal({
  children,
  animation = "fade-up",
  delay = 0,
  duration = 600,
  threshold = 0.15,
  once = true,
  className,
  as: Component = "div",
  ...props
}: ScrollRevealProps) {
  const [isVisible, setIsVisible] = useState(false);
  const elementRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setIsVisible(true);
          if (once && elementRef.current) {
            observer.unobserve(elementRef.current);
          }
        } else if (!once) {
          setIsVisible(false);
        }
      },
      {
        threshold,
        rootMargin: "0px 0px -40px 0px",
      }
    );

    const currentEl = elementRef.current;
    if (currentEl) {
      observer.observe(currentEl);
    }

    return () => {
      if (currentEl) {
        observer.unobserve(currentEl);
      }
    };
  }, [threshold, once]);

  const getAnimationStyles = () => {
    const baseTransitions = `transition-all cubic-bezier(0.16, 1, 0.3, 1)`;

    if (!isVisible) {
      switch (animation) {
        case "fade-up":
          return "opacity-0 translate-y-8";
        case "fade-down":
          return "opacity-0 -translate-y-8";
        case "fade-left":
          return "opacity-0 translate-x-8";
        case "fade-right":
          return "opacity-0 -translate-x-8";
        case "zoom-in":
          return "opacity-0 scale-95";
        case "fade":
        default:
          return "opacity-0";
      }
    }

    return "opacity-100 translate-y-0 translate-x-0 scale-100";
  };

  const Tag = Component as any;

  return (
    <Tag
      ref={elementRef}
      style={{
        transitionDuration: `${duration}ms`,
        transitionDelay: `${delay}ms`,
      }}
      className={cn(
        "transition-all will-change-[opacity,transform]",
        getAnimationStyles(),
        className
      )}
      {...props}
    >
      {children}
    </Tag>
  );
}

export function ScrollStagger({
  children,
  stagger = 100,
  animation = "fade-up",
  className,
}: {
  children: React.ReactNode;
  stagger?: number;
  animation?: ScrollRevealProps["animation"];
  className?: string;
}) {
  return (
    <div className={className}>
      {React.Children.map(children, (child, index) => {
        if (!React.isValidElement(child)) return child;
        return (
          <ScrollReveal animation={animation} delay={index * stagger}>
            {child}
          </ScrollReveal>
        );
      })}
    </div>
  );
}
