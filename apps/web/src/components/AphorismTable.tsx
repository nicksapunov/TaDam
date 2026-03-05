"use client";

import { useState, useEffect, useCallback } from "react";
import { useTranslations } from "next-intl";
import { fetchAphorisms, type Aphorism } from "../api/aphorisms";
import { Pagination } from "./Pagination";
import { AphorismRow } from "./AphorismRow";
import { AddAphorismModal } from "./AddAphorismModal";
import { EditAphorismModal } from "./EditAphorismModal";
import { DeleteAphorismDialog } from "./DeleteAphorismDialog";

const PAGE_SIZE = 20;

export function AphorismTable() {
  const t = useTranslations();
  const [aphorisms, setAphorisms] = useState<Aphorism[]>([]);
  const [total, setTotal] = useState(0);
  const [page, setPage] = useState(1);
  const [loading, setLoading] = useState(true);
  const [editingAphorism, setEditingAphorism] = useState<Aphorism | null>(null);
  const [deletingAphorism, setDeletingAphorism] = useState<Aphorism | null>(null);
  const [showAddModal, setShowAddModal] = useState(false);

  const totalPages = Math.ceil(total / PAGE_SIZE);

  const loadAphorisms = useCallback(async (p: number) => {
    setLoading(true);
    try {
      const data = await fetchAphorisms(p, PAGE_SIZE);
      setAphorisms(data.items);
      setTotal(data.total);
    } catch (err) {
      console.error("Failed to fetch aphorisms:", err);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadAphorisms(page);
  }, [page, loadAphorisms]);

  const handlePageChange = (newPage: number) => {
    setPage(newPage);
  };

  const refresh = () => {
    loadAphorisms(page);
  };

  if (loading) {
    return (
      <div className="flex justify-center py-12">
        <div className="h-8 w-8 animate-spin rounded-full border-4 border-gray-300 border-t-gray-900" />
      </div>
    );
  }

  if (aphorisms.length === 0 && total === 0) {
    return (
      <>
        <div className="py-12 text-center">
          <p className="text-lg text-gray-500">{t("table.empty")}</p>
          <button
            className="mt-4 rounded-md bg-gray-900 px-4 py-2 text-sm font-medium text-white hover:bg-gray-800"
            onClick={() => setShowAddModal(true)}
          >
            {t("table.addFirst")}
          </button>
        </div>
        <AddAphorismModal
          isOpen={showAddModal}
          onClose={() => setShowAddModal(false)}
          onSuccess={refresh}
        />
        <EditAphorismModal
          aphorism={editingAphorism}
          onClose={() => setEditingAphorism(null)}
          onSuccess={refresh}
        />
        <DeleteAphorismDialog
          aphorism={deletingAphorism}
          onClose={() => setDeletingAphorism(null)}
          onSuccess={refresh}
        />
      </>
    );
  }

  return (
    <div>
      <div className="mb-4 flex justify-end">
        <button
          onClick={() => setShowAddModal(true)}
          className="rounded-md bg-gray-900 px-4 py-2 text-sm font-medium text-white hover:bg-gray-800"
        >
          {t("actions.add")}
        </button>
      </div>
      <div className="overflow-x-auto rounded-lg border border-gray-200">
        <table className="min-w-full divide-y divide-gray-200">
          <thead className="bg-gray-50">
            <tr>
              <th className="px-6 py-3 text-left text-xs font-medium uppercase tracking-wider text-gray-500">
                {t("table.headerText")}
              </th>
              <th className="px-6 py-3 text-right text-xs font-medium uppercase tracking-wider text-gray-500">
                {t("table.headerActions")}
              </th>
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-200 bg-white">
            {aphorisms.map((aphorism) => (
              <AphorismRow
                key={aphorism.id}
                aphorism={aphorism}
                onEdit={setEditingAphorism}
                onDelete={setDeletingAphorism}
              />
            ))}
          </tbody>
        </table>
      </div>
      <Pagination
        currentPage={page}
        totalPages={totalPages}
        onPageChange={handlePageChange}
      />
      <AddAphorismModal
        isOpen={showAddModal}
        onClose={() => setShowAddModal(false)}
        onSuccess={refresh}
      />
      <EditAphorismModal
        aphorism={editingAphorism}
        onClose={() => setEditingAphorism(null)}
        onSuccess={refresh}
      />
      <DeleteAphorismDialog
        aphorism={deletingAphorism}
        onClose={() => setDeletingAphorism(null)}
        onSuccess={refresh}
      />
    </div>
  );
}
