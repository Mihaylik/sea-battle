import { LEGEND } from '../lib/ui';

export function Legend({ placing }: { placing: boolean }) {
  return (
    <div className="legend">
      {LEGEND.filter((item) => placing || !item.placingOnly).map((item) => (
        <span key={item.label}>
          <span className="swatch" style={{ background: item.color }} />
          {item.label}
        </span>
      ))}
    </div>
  );
}