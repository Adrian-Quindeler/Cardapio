import Link from "next/link";
import { Filter, Plus, X } from "lucide-react";
import styles from "@/app/admin/admin-list.module.css";

type AdminListToolbarProps = {
  summary: string;
  newHref: string;
  newLabel: string;
  activeFilters?: number;
  onOpenFilters?: () => void;
  onClearFilters?: () => void;
};

export function AdminListToolbar({
  summary,
  newHref,
  newLabel,
  activeFilters = 0,
  onOpenFilters,
  onClearFilters,
}: AdminListToolbarProps) {
  return (
    <div className={styles.toolbar}>
      <p className={styles.summary} role="status">
        {summary}
      </p>
      {activeFilters > 0 ? (
        <button type="button" className={styles.clearButton} onClick={onClearFilters}>
          <X size={16} aria-hidden="true" />
          Limpar filtros
        </button>
      ) : null}
      {onOpenFilters ? (
        <button
          type="button"
          className={styles.filterButton}
          data-active={activeFilters > 0}
          onClick={onOpenFilters}
        >
          <Filter size={18} aria-hidden="true" />
          Filtrar{activeFilters > 0 ? ` (${activeFilters})` : ""}
        </button>
      ) : null}
      <Link href={newHref} className={styles.newButton}>
        <Plus size={18} strokeWidth={2.5} aria-hidden="true" />
        {newLabel}
      </Link>
    </div>
  );
}
