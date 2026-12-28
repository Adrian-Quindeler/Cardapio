import styles from "./StatusBadge.module.css";

const STATUS_LABEL: Record<string, string> = {
  active: "Ativo",
  inactive: "Inativo",
};

export function StatusBadge({ status }: { status: string }) {
  return (
    <span className={styles.badge} data-status={status}>
      {STATUS_LABEL[status] ?? status}
    </span>
  );
}
