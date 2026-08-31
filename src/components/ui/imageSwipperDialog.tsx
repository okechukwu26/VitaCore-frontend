"use client";

import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { ImageSwiper } from "./image-swiper";

interface ImageSwiperDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  images: { id: string; url: string; alt?: string }[];
  title?: string;
}

export function ImageSwiperDialog({
  open,
  onOpenChange,
  images,
  title,
}: ImageSwiperDialogProps) {
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="p-0 gap-0 overflow-hidden w-[95vw] sm:max-w-3xl lg:max-w-5xl">
        {title && (
          <DialogHeader className="p-4 pb-0">
            <DialogTitle className="text-sm">{title}</DialogTitle>
          </DialogHeader>
        )}
        <ImageSwiper
          images={images}
          className="w-full h-[60vh] sm:h-[65vh] lg:h-[70vh]"
        />
      </DialogContent>
    </Dialog>
  );
}
