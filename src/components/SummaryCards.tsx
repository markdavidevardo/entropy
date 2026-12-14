import { ArrowRightLeft, CheckCircle2, TrendingDown, TrendingUp, UserMinus, UserPlus } from 'lucide-react';
import { Button } from './ui/Button';
import type { ReconciliationSummary } from '../utils/matcher';
import { useDatasetNames, useNumberFormat } from '../utils/useSettings';

interface SummaryCardsProps {
  summary: ReconciliationSummary;
  activeFilter: string;
  onFilterChange: (filter: string) => void;
}

export function SummaryCards({ summary, activeFilter, onFilterChange }: SummaryCardsProps) {
  const { value } = useNumberFormat();
  const net = summary.netAmountDifference;
  const names = useDatasetNames();
  const categories = [
    { key: 'IDENTICAL', label: 'Same', hint: 'Same name and value', count: summary.identicalCount, Icon: CheckCircle2 },
    { key: 'VALUES_CHANGED', label: 'Changed', hint: 'Same name, new value', count: summary.changedContributionCount, Icon: ArrowRightLeft },
    { key: 'DATASET_A_ONLY', label: `Only in ${names.a}`, hint: `Missing in ${names.b}`, count: summary.row1OnlyCount, Icon: UserMinus },
    { key: 'DATASET_B_ONLY', label: `Only in ${names.b}`, hint: `Missing in ${names.a}`, count: summary.row2OnlyCount, Icon: UserPlus },
  ];

  return (
    <section className="summary-section">
      <div className="totals-grid">
        <div className="total-item">
          <p><span className="dataset-dot" aria-hidden="true" />{names.a} total</p>
          <div><strong>{value(summary.row1TotalAmount)}</strong><span>{summary.row1TotalCount} entries</span></div>
        </div>
        <div className="total-item">
          <p><span className="dataset-dot" aria-hidden="true" />{names.b} total</p>
          <div><strong>{value(summary.row2TotalAmount)}</strong><span>{summary.row2TotalCount} entries</span></div>
        </div>
        <div className="total-item net-total">
          <p>{net > 0 ? <TrendingUp size={17} /> : <TrendingDown size={17} />}Difference ({names.b} − {names.a})</p>
          <div>
            <strong>{net > 0 ? '+' : ''}{value(net)}</strong>
            <span>{net === 0 ? 'No net change' : net > 0 ? 'Net increase' : 'Net decrease'}</span>
          </div>
        </div>
      </div>
      <div className="category-grid">
        {categories.map(({ key, label, hint, count, Icon }) => (
          <Button
            key={key}
            data-status={key}
            className={`category-item ${activeFilter === key ? 'selected' : ''}`}
            aria-pressed={activeFilter === key}
            onClick={() => onFilterChange(activeFilter === key ? 'ALL' : key)}
          >
            <span className="category-icon"><Icon size={21} /></span>
            <span><strong>{count}</strong><span className="category-label">{label}</span><small>{hint}</small></span>
          </Button>
        ))}
      </div>
    </section>
  );
}
