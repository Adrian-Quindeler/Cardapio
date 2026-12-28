"use client";

import { FormEvent, useState } from "react";
import { useRouter } from "next/navigation";
import styles from "../admin-form.module.css";

const DAY_LABELS = [
  "Domingo",
  "Segunda-feira",
  "Terça-feira",
  "Quarta-feira",
  "Quinta-feira",
  "Sexta-feira",
  "Sábado",
];

type DayHours = {
  dayOfWeek: number;
  openTime: string | null;
  closeTime: string | null;
  isClosed: boolean;
};

type StoreHoursFormProps = {
  hours: DayHours[];
};

function buildInitialState(hours: DayHours[]): DayHours[] {
  return DAY_LABELS.map((_, i) => {
    const existing = hours.find((h) => h.dayOfWeek === i);
    return existing ?? { dayOfWeek: i, openTime: "08:00", closeTime: "18:00", isClosed: false };
  });
}

export function StoreHoursForm({ hours }: StoreHoursFormProps) {
  const router = useRouter();
  const [days, setDays] = useState<DayHours[]>(() => buildInitialState(hours));
  const [error, setError] = useState<string | null>(null);
  const [saved, setSaved] = useState(false);
  const [submitting, setSubmitting] = useState(false);

  function updateDay(index: number, patch: Partial<DayHours>) {
    setDays((prev) =>
      prev.map((d, i) => (i === index ? { ...d, ...patch } : d)),
    );
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError(null);
    setSaved(false);
    setSubmitting(true);

    try {
      const response = await fetch("/api/store-hours", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(days),
      });

      const data = (await response.json().catch(() => null)) as {
        message?: string;
      } | null;

      if (!response.ok) {
        setError(data?.message ?? "Não foi possível salvar os horários.");
        return;
      }

      setSaved(true);
      router.refresh();
    } catch {
      setError("Algo deu errado. Tente novamente em instantes.");
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <form
      className={styles.form}
      onSubmit={handleSubmit}
      onChange={() => setSaved(false)}
      noValidate
    >
      <div className={styles.days}>
        {days.map((day, index) => {
          const dayLabel = DAY_LABELS[day.dayOfWeek];

          return (
            <div
              key={day.dayOfWeek}
              className={styles.day}
              role="group"
              aria-label={dayLabel}
            >
              <span className={styles.dayName}>{dayLabel}</span>

              <label className={styles.label}>
                Abre às
                <input
                  type="time"
                  className={styles.input}
                  value={day.openTime ?? ""}
                  onChange={(e) => updateDay(index, { openTime: e.target.value || null })}
                  disabled={submitting || day.isClosed}
                />
              </label>

              <label className={styles.label}>
                Fecha às
                <input
                  type="time"
                  className={styles.input}
                  value={day.closeTime ?? ""}
                  onChange={(e) => updateDay(index, { closeTime: e.target.value || null })}
                  disabled={submitting || day.isClosed}
                />
              </label>

              <label className={styles.check}>
                <input
                  type="checkbox"
                  checked={day.isClosed}
                  onChange={(e) => updateDay(index, { isClosed: e.target.checked })}
                  disabled={submitting}
                />
                Fechado
              </label>
            </div>
          );
        })}
      </div>

      {error ? <p className={styles.error} role="alert">{error}</p> : null}

      {saved ? <p className={styles.success} role="status">Horários salvos.</p> : null}

      <div className={styles.actions}>
        <button
          type="button"
          className={styles.cancel}
          onClick={() => router.push("/admin")}
          disabled={submitting}
        >
          Cancelar
        </button>
        <button type="submit" className={styles.submit} disabled={submitting}>
          {submitting ? "Salvando…" : "Salvar"}
        </button>
      </div>
    </form>
  );
}
