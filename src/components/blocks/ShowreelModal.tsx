import { useState } from "react";
import type { Showreel } from "@/types/content";
import {
  MediaPlaceholder,
  Modal,
  ModalContent,
  ModalDescription,
  ModalHeader,
  ModalTitle,
} from "@/components/ui";

interface ShowreelModalProps {
  showreel: Showreel | null;
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

export function ShowreelModal({
  showreel,
  open,
  onOpenChange,
}: ShowreelModalProps) {
  const [videoError, setVideoError] = useState(false);

  if (!showreel) return null;

  const hasVideo = Boolean(showreel.videoUrl?.trim()) && !videoError;

  return (
    <Modal open={open} onOpenChange={onOpenChange}>
      <ModalContent size="cinema">
        <ModalHeader className="px-2 pt-1">
          <ModalTitle>{showreel.title}</ModalTitle>
          <ModalDescription>
            {showreel.caption} · {showreel.duration} · {showreel.year}
          </ModalDescription>
        </ModalHeader>

        <div className="overflow-hidden rounded-sm border border-border bg-obsidian">
          {hasVideo ? (
            <video
              key={showreel.videoUrl}
              src={showreel.videoUrl}
              poster={showreel.posterUrl || undefined}
              controls
              autoPlay
              playsInline
              onError={() => setVideoError(true)}
              className="aspect-video w-full bg-obsidian object-cover"
            />
          ) : (
            <MediaPlaceholder
              aspectRatio={showreel.aspectRatio}
              label="Showreel stream coming soon"
            />
          )}
        </div>
      </ModalContent>
    </Modal>
  );
}
