import type { Showreel } from "@/types/content";
import {
  Modal,
  ModalContent,
  ModalDescription,
  ModalHeader,
  ModalTitle,
} from "@/components/ui";
import { CinemaVideoPlayer } from "./CinemaVideoPlayer";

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
  if (!showreel) return null;

  return (
    <Modal open={open} onOpenChange={onOpenChange}>
      <ModalContent size="cinema">
        <ModalHeader className="px-1 pt-1">
          <ModalTitle className="font-display tracking-[-0.02em]">
            {showreel.title}
          </ModalTitle>
          <ModalDescription className="font-mono text-xs tracking-[0.06em] text-ink-muted">
            {showreel.caption} · {showreel.duration} · {showreel.year}
          </ModalDescription>
        </ModalHeader>

        <div className="overflow-hidden border border-border bg-obsidian-deep">
          {open && (
            <CinemaVideoPlayer
              key={showreel.videoUrl}
              src={showreel.videoUrl}
              poster={showreel.posterUrl}
              title={showreel.title}
              aspectRatio={showreel.aspectRatio}
              startPlayingWithSound
            />
          )}
        </div>
      </ModalContent>
    </Modal>
  );
}
