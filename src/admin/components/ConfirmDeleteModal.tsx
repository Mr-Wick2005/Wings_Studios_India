import {
  Button,
  Modal,
  ModalBody,
  ModalClose,
  ModalContent,
  ModalDescription,
  ModalFooter,
  ModalHeader,
  ModalTitle,
} from "@/components/ui";

interface ConfirmDeleteModalProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  title: string;
  itemName: string;
  isDeleting?: boolean;
  onConfirm: () => void;
}

export function ConfirmDeleteModal({
  open,
  onOpenChange,
  title,
  itemName,
  isDeleting = false,
  onConfirm,
}: ConfirmDeleteModalProps) {
  return (
    <Modal open={open} onOpenChange={onOpenChange}>
      <ModalContent size="sm">
        <ModalHeader>
          <ModalTitle>{title}</ModalTitle>
          <ModalDescription>
            This permanently deletes <strong className="text-foreground">{itemName}</strong>.
            This action cannot be undone.
          </ModalDescription>
        </ModalHeader>
        <ModalBody>
          If you only want to hide this item from the public website temporarily,
          switch its status to <strong>Draft</strong> instead of deleting it.
        </ModalBody>
        <ModalFooter>
          <ModalClose asChild>
            <Button type="button" variant="ghost" disabled={isDeleting}>
              Cancel
            </Button>
          </ModalClose>
          <Button
            type="button"
            variant="destructive"
            isLoading={isDeleting}
            onClick={onConfirm}
          >
            Delete Permanently
          </Button>
        </ModalFooter>
      </ModalContent>
    </Modal>
  );
}
