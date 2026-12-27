interface TileProps {
  label: string;
  value: string | number;
  detail?: string;
}

/** One figure on its own card, for use in a `<dl className="tiles">`. */
export function Tile({ label, value, detail }: TileProps) {
  return (
    <div className="card tile">
      <dt>{label}</dt>
      <dd>{value}</dd>
      {detail && <dd className="tile__detail">{detail}</dd>}
    </div>
  );
}
