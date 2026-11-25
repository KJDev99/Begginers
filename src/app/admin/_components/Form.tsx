"use client";

import { cn } from "@/lib/utils";
import type { FieldDef } from "../_lib/resource";

/** Barcha kiritish maydonlariga umumiy ko'rinish. */
export const control =
  "w-full rounded-xl border border-line bg-panel2 px-3.5 py-2.5 text-[14.5px] " +
  "outline-none transition-colors placeholder:text-muted/60 focus:border-cyan/60";

export function Field({
  label,
  htmlFor,
  hint,
  children,
  className,
}: {
  label: string;
  htmlFor?: string;
  hint?: string;
  children: React.ReactNode;
  className?: string;
}) {
  return (
    <div className={cn("mb-4", className)}>
      <label
        htmlFor={htmlFor}
        className="mb-1.5 block text-[12.5px] font-bold text-muted"
      >
        {label}
      </label>
      {children}
      {hint && <p className="mt-1.5 text-[11.5px] text-muted/80">{hint}</p>}
    </div>
  );
}

/** Bitta `FieldDef` ga mos kiritish elementi. */
export function FieldInput({
  field,
  value,
  onChange,
  idPrefix = "f",
}: {
  field: FieldDef;
  value: string | boolean;
  onChange: (next: string | boolean) => void;
  idPrefix?: string;
}) {
  const id = `${idPrefix}-${field.name}`;
  const ko = field.ko ? "ko" : "";

  if (field.kind === "switch") {
    return (
      <label
        htmlFor={id}
        className="mb-4 flex cursor-pointer items-center gap-2.5 text-[13.5px] font-bold"
      >
        <input
          id={id}
          type="checkbox"
          checked={value !== false}
          onChange={(e) => onChange(e.target.checked)}
          className="size-4 accent-[var(--color-cyan)]"
        />
        {field.label}
      </label>
    );
  }

  const inner = (() => {
    if (field.kind === "select") {
      return (
        <select
          id={id}
          value={String(value)}
          onChange={(e) => onChange(e.target.value)}
          className={control}
        >
          {(field.options ?? []).map((o) => (
            <option key={o} value={o}>
              {o}
            </option>
          ))}
        </select>
      );
    }

    const multiline =
      field.kind === "textarea" ||
      field.kind === "pairs" ||
      field.kind === "rules" ||
      field.kind === "dialogs";

    if (multiline) {
      return (
        <textarea
          id={id}
          rows={field.rows ?? 3}
          required={field.required}
          placeholder={field.placeholder}
          value={String(value)}
          onChange={(e) => onChange(e.target.value)}
          className={cn(control, ko, "resize-y leading-relaxed")}
        />
      );
    }

    return (
      <input
        id={id}
        type="text"
        required={field.required}
        placeholder={field.placeholder}
        value={String(value)}
        onChange={(e) => onChange(e.target.value)}
        className={cn(control, ko)}
      />
    );
  })();

  return (
    <Field
      label={field.required ? `${field.label} *` : field.label}
      htmlFor={id}
      hint={field.hint}
      className={field.half ? "sm:col-span-1" : "sm:col-span-2"}
    >
      {inner}
    </Field>
  );
}
