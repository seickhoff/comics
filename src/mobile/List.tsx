import { ReactNode } from "react";
import { CaretRight } from "@phosphor-icons/react";
import { Link } from "react-router-dom";
import { ICON_SIZE } from "./sizes.constants";
import { SplitLine } from "./SplitLine";

/** A titled group of rows on one card, as in the iPhone's Settings. */
export function Group({ title, note, children }: { title?: string; note?: string; children: ReactNode }) {
  return (
    <section className="group">
      {title && <h2 className="group__title">{title}</h2>}
      <div className="card group__rows">{children}</div>
      {note && <p className="group__note">{note}</p>}
    </section>
  );
}

interface RowProps {
  icon?: ReactNode;
  label: ReactNode;
  /** Always shown in full. The label is then cut short to keep both on one line. */
  labelEnd?: ReactNode;
  detail?: ReactNode;
  value?: ReactNode;
  tone?: "danger" | "accent";
}

function RowFace({ icon, label, labelEnd, detail, value }: RowProps) {
  return (
    <>
      {icon && (
        <span className="row__icon" aria-hidden="true">
          {icon}
        </span>
      )}
      <span className="row__text">
        <span className="row__label">{labelEnd ? <SplitLine start={label} end={labelEnd} /> : label}</span>
        {detail && <span className="row__detail">{detail}</span>}
      </span>
      {value !== undefined && <span className="row__value">{value}</span>}
    </>
  );
}

export function Row(props: RowProps) {
  return (
    <div className="row-item">
      <RowFace {...props} />
    </div>
  );
}

export function LinkRow({ to, ...face }: RowProps & { to: string }) {
  return (
    <Link to={to} className="row-item">
      <RowFace {...face} />
      <CaretRight className="row__chevron" size={ICON_SIZE.chevron} weight="bold" aria-hidden="true" />
    </Link>
  );
}

export function ButtonRow({
  onClick,
  disabled,
  tone,
  ...face
}: RowProps & { onClick: () => void; disabled?: boolean }) {
  return (
    <button type="button" className="row-item" data-tone={tone} onClick={onClick} disabled={disabled}>
      <RowFace {...face} />
    </button>
  );
}

interface SwitchRowProps {
  label: string;
  detail?: string;
  checked: boolean;
  onChange: (checked: boolean) => void;
  disabled?: boolean;
}

export function SwitchRow({ label, detail, checked, onChange, disabled }: SwitchRowProps) {
  return (
    <label className="row-item">
      <RowFace label={label} detail={detail} />
      <input
        type="checkbox"
        role="switch"
        className="switch"
        checked={checked}
        disabled={disabled}
        onChange={(event) => onChange(event.target.checked)}
      />
    </label>
  );
}
