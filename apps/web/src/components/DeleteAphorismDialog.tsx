"use client";

import { useState } from "react";
import { useTranslations } from "next-intl";
import { Modal } from "./Modal";
import { deleteAphorism, type Aphorism } from "../api/aphorisms";
import { useToast } from "./Toast";

type DeleteAphorismDialogProps = {
  aphorism: Aphorism | null;
  onClose: () => void;
  onSuccess: () => void;
};

export function DeleteAphorismDialog({ aphorism, onClose, onSuccess }: DeleteAphorismDialogProps) {
  const t = useTranslations();
  const { showToast } = useToast();
  const [submitting, setSubmitting] = useState(false);

  const handleConfirm = async () => {
    if (!aphorism) return;

    setSubmitting(true);
    try {
      await deleteAphorism(aphorism.id);
      showToast(t("toast.deleted"));
      onClose();
      onSuccess();
    } catch {
      showToast(t("toast.networkError"), "error");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <Modal isOpen={!!aphorism} onClose={onClose} title={t("modal.deleteTitle")}>
      <p className="text-sm text-gray-600">{t("modal.deleteConfirm")}</p>
      {aphorism && (
        <div className="mt-3 rounded-md bg-gray-50 p-3 text-sm text-gray-800 italic">
          &ldquo;{aphorism.text.length > 150 ? aphorism.text.slice(0, 150) + "..." : aphorism.text}&rdquo;
        </div>
      )}
      <div className="mt-6 flex justify-end gap-3">
        <button
          onClick={onClose}
          className="rounded-md border border-gray-300 px-4 py-2 text-sm font-medium text-gray-700 hover:bg-gray-50"
        >
          {t("actions.cancel")}
        </button>
        <button
          onClick={handleConfirm}
          disabled={submitting}
          className="rounded-md bg-red-600 px-4 py-2 text-sm font-medium text-white hover:bg-red-700 disabled:opacity-50"
        >
          {submitting ? "..." : t("actions.confirm")}
        </button>
      </div>
    </Modal>
  );
}
