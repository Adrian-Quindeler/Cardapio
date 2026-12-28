import type { ChangeEvent } from "react";
import Image from "next/image";
import { ImagePlus, Trash2 } from "lucide-react";
import styles from "./ImageField.module.css";

type ImageFieldProps = {
  id: string;
  label: string;
  previewUrl: string | null;
  previewAlt: string;
  shape?: "square" | "wide";
  disabled: boolean;
  onChange: (event: ChangeEvent<HTMLInputElement>) => void;
  onRemove: () => void;
};

export function ImageField({
  id,
  label,
  previewUrl,
  previewAlt,
  shape = "square",
  disabled,
  onChange,
  onRemove,
}: ImageFieldProps) {
  return (
    <div className={styles.field}>
      <span id={`${id}-label`} className={styles.label}>
        {label}
      </span>
      <div className={styles.content} data-shape={shape}>
        <div className={styles.preview}>
          {previewUrl ? (
            <Image src={previewUrl} alt={previewAlt} fill unoptimized />
          ) : (
            <ImagePlus size={28} strokeWidth={1.75} aria-hidden="true" />
          )}
        </div>
        <div className={styles.controls}>
          <div className={styles.buttons}>
            <input
              id={id}
              name={id}
              type="file"
              accept="image/jpeg,image/png,image/webp"
              className={styles.input}
              aria-labelledby={`${id}-label ${id}-action`}
              aria-describedby={`${id}-hint`}
              onChange={onChange}
              // Permite escolher o mesmo arquivo de novo depois de remover.
              onClick={(event) => {
                event.currentTarget.value = "";
              }}
              disabled={disabled}
            />
            <label id={`${id}-action`} htmlFor={id} className={styles.choose}>
              {previewUrl ? "Trocar imagem" : "Escolher imagem"}
            </label>
            {previewUrl ? (
              <button
                type="button"
                className={styles.remove}
                onClick={onRemove}
                disabled={disabled}
              >
                <Trash2 size={16} aria-hidden="true" />
                Remover
              </button>
            ) : null}
          </div>
          <span id={`${id}-hint`} className={styles.hint}>
            JPG, PNG ou WebP, até 5 MB
          </span>
        </div>
      </div>
    </div>
  );
}
