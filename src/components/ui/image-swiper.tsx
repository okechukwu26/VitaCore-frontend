"use client";

import { useRef, useState } from "react";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { cn } from "@/lib/utils";

interface ImageSwiperProps {
  images: { id: string; url: string; alt?: string }[];
  className?: string;

  dragThreshold?: number;
}

export function ImageSwiper({
  images,
  className,
  dragThreshold = 0.2,
}: ImageSwiperProps) {
  const [activeIndex, setActiveIndex] = useState(0);
  const [dragOffset, setDragOffset] = useState(0);
  const [isDragging, setIsDragging] = useState(false);

  const containerRef = useRef<HTMLDivElement>(null);
  const pointerStartX = useRef(0);
  const widthAtDragStart = useRef(0);

  const goTo = (index: number) => {
    const clamped = Math.max(0, Math.min(index, images.length - 1));
    setActiveIndex(clamped);
  };

  const handlePointerDown = (e: React.PointerEvent) => {
    if (images.length <= 1) return;
    setIsDragging(true);
    pointerStartX.current = e.clientX;
    widthAtDragStart.current = containerRef.current?.offsetWidth ?? 1;
    (e.target as HTMLElement).setPointerCapture(e.pointerId);
  };

  const handlePointerMove = (e: React.PointerEvent) => {
    if (!isDragging) return;
    const delta = e.clientX - pointerStartX.current;

    // Resist dragging past the first/last image instead of a hard stop.
    const atStart = activeIndex === 0 && delta > 0;
    const atEnd = activeIndex === images.length - 1 && delta < 0;
    setDragOffset(atStart || atEnd ? delta / 3 : delta);
  };

  const handlePointerUp = () => {
    if (!isDragging) return;
    setIsDragging(false);

    const threshold = widthAtDragStart.current * dragThreshold;
    if (dragOffset > threshold) {
      goTo(activeIndex - 1);
    } else if (dragOffset < -threshold) {
      goTo(activeIndex + 1);
    }
    setDragOffset(0);
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === "ArrowLeft") goTo(activeIndex - 1);
    if (e.key === "ArrowRight") goTo(activeIndex + 1);
  };

  if (images.length === 0) return null;

  return (
    <div
      className={cn(
        "group relative select-none overflow-hidden rounded-xl",
        className,
      )}
      tabIndex={0}
      role="region"
      aria-roledescription="carousel"
      onKeyDown={handleKeyDown}
    >
      <div
        ref={containerRef}
        className="flex h-full w-full touch-pan-y"
        style={{
          transform: `translateX(calc(${-activeIndex * 100}% + ${dragOffset}px))`,
          transition: isDragging ? "none" : "transform 300ms ease-out",
        }}
        onPointerDown={handlePointerDown}
        onPointerMove={handlePointerMove}
        onPointerUp={handlePointerUp}
        onPointerCancel={handlePointerUp}
      >
        {images.map((image, index) => (
          <div key={image.id} className="h-full w-full shrink-0">
            <img
              src={image.url}
              alt={image.alt ?? ""}
              draggable={false}
              className="h-full w-full object-contain"
            />
          </div>
        ))}
      </div>

      {images.length > 1 && (
        <>
          <button
            type="button"
            onClick={() => goTo(activeIndex - 1)}
            disabled={activeIndex === 0}
            aria-label="Previous image"
            className="absolute left-2 top-1/2 flex h-8 w-8 -translate-y-1/2 items-center justify-center rounded-full bg-black/50 text-white opacity-0 transition-opacity group-hover:opacity-100 disabled:pointer-events-none disabled:opacity-0"
          >
            <ChevronLeft className="h-4 w-4" />
          </button>
          <button
            type="button"
            onClick={() => goTo(activeIndex + 1)}
            disabled={activeIndex === images.length - 1}
            aria-label="Next image"
            className="absolute right-2 top-1/2 flex h-8 w-8 -translate-y-1/2 items-center justify-center rounded-full bg-black/50 text-white opacity-0 transition-opacity group-hover:opacity-100 disabled:pointer-events-none disabled:opacity-0"
          >
            <ChevronRight className="h-4 w-4" />
          </button>

          <div className="absolute bottom-2 left-1/2 flex -translate-x-1/2 gap-1.5">
            {images.map((image, index) => (
              <button
                key={image.id}
                type="button"
                onClick={() => goTo(index)}
                aria-label={`Go to image ${index + 1}`}
                aria-current={index === activeIndex}
                className={cn(
                  "h-1.5 rounded-full transition-all",
                  index === activeIndex ? "w-4 bg-white" : "w-1.5 bg-white/50",
                )}
              />
            ))}
          </div>
        </>
      )}
    </div>
  );
}
