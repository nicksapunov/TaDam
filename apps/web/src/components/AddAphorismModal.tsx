"use client";

import { useState } from "react";
import { useTranslations } from "next-intl";
import { Modal } from "./Modal";
import { createAphorism, ApiRequestError } from "../api/aphorisms";
import { useToast } from "./Toast";

type AddAphorismModalProps = {
  isOpen: boolean;
  onClose: () => void;
  onSuccess: () => void;
};

export function AddAphorismModal({ isOpen, onClose, onSuccess }: AddAphorismModalProps) {
  const t = useTranslations();
  const { showToast } = useToast();
  const [text, setText] = useState("");
  const [error, setError] = useState("");
  const [submitting, setSubmitting] = useState(false);

  const handleClose = () => {
    setText("");
    setError("");
    onClose();
  };

  const validate = (value: string): string | null => {
    const trimmed = value.trim();
    if (!trimmed) return t("validation.required");
    if (trimmed.length > 1000) return t("validation.maxLength");
    return null;
  };

  const handleSubmit = async () => {
    const validationError = validate(text);
    if (validationError) {
      setError(validationError);
      return;
    }

    setSubmitting(true);
    setError("");
    try {
      await createAphorism(text.trim());
      showToast(t("toast.saved"));
      handleClose();
      onSuccess();
    } catch (err) {
      if (err instanceof ApiRequestError && err.status === 400) {
        setError(err.details?.text ?? err.message);
      } else {
        showToast(t("toast.networkError"), "error");
      }
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <Modal isOpen={isOpen} onClose={handleClose} title={t("modal.addTitle")}>
      <div>
        <label htmlFor="add-text" className="block text-sm font-medium text-gray-700">
          {t("modal.textLabel")}
        </label>
        <textarea
          id="add-text"
          value={text}
          onChange={(e) => {
            setText(e.target.value);
            if (error) setError("");
          }}
          placeholder={t("modal.textPlaceholder")}
          rows={4}
          maxLength={1000}
          className="mt-1 block w-full rounded-md border border-gray-300 px-3 py-2 text-sm shadow-sm focus:border-gray-500 focus:outline-none focus:ring-1 focus:ring-gray-500"
        />
        <div className="mt-1 flex justify-between text-xs text-gray-400">
          <span>{error && <span className="text-red-600">{error}</span>}</span>
          <span>{text.length}/1000</span>
        </div>
      </div>
      <div className="mt-6 flex justify-end gap-3">
        <button
          onClick={handleClose}
          className="rounded-md border border-gray-300 px-4 py-2 text-sm font-medium text-gray-700 hover:bg-gray-50"
        >
          {t("actions.cancel")}
        </button>
        <button
          onClick={handleSubmit}
          disabled={submitting}
          className="rounded-md bg-gray-900 px-4 py-2 text-sm font-medium text-white hover:bg-gray-800 disabled:opacity-50"
        >
          {submitting ? "..." : t("actions.save")}
        </button>
      </div>
    </Modal>
  );
}
