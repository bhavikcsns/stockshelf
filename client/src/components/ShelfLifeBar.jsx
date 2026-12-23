import { describeExpiry } from '../utils/format';

// Shows how much shelf life is left on a 30-day scale.
const SCALE_DAYS = 30;

export default function ShelfLifeBar({ days, status }) {
  const pct = status === 'expired' ? 100 : Math.max(4, Math.min(100, ((SCALE_DAYS - days) / SCALE_DAYS) * 100));
  return (
    <div className={`shelf-life shelf-life-${status}`}>
      <div className="shelf-life-track" aria-hidden="true">
        <div className="shelf-life-used" style={{ width: `${pct}%` }} />
      </div>
      <span className="shelf-life-text">{describeExpiry(days, status)}</span>
    </div>
  );
}
