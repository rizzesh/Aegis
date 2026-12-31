import { useMemo } from 'react';
import {
  ArcElement,
  BarElement,
  CategoryScale,
  Chart as ChartJS,
  Legend,
  LinearScale,
  Tooltip,
  type ChartData,
  type ChartOptions,
} from 'chart.js';
import { BarChart3 } from 'lucide-react';
import { Bar, Doughnut } from 'react-chartjs-2';
import type { DashboardStats } from '../types';
import { EmptyState } from './EmptyState';

ChartJS.register(
  CategoryScale,
  LinearScale,
  BarElement,
  ArcElement,
  Tooltip,
  Legend,
);

type ViolationChartDatum = DashboardStats['topViolations'][number];

interface ViolationChartProps {
  data: ViolationChartDatum[];
  variant?: 'bar' | 'doughnut';
  title?: string;
  height?: number;
  className?: string;
}

const CHART_COLORS = [
  '#6366F1',
  '#22D3EE',
  '#F43F5E',
  '#F59E0B',
  '#10B981',
  '#8B5CF6',
  '#EC4899',
  '#38BDF8',
];

const LABEL_MAP = new Map<string, string>([
  ['pii', 'PII'],
  ['gdpr', 'GDPR'],
  ['fisma', 'FISMA'],
  ['eu_ai_act', 'EU AI Act'],
  ['dsa', 'DSA'],
  ['nis2', 'NIS2'],
  ['iso_42001', 'ISO 42001'],
  ['ieee_ethics', 'IEEE Ethics'],
  ['hate_speech', 'Hate Speech'],
]);

const TOOLTIP_CONFIG = {
  backgroundColor: '#0F1623',
  borderColor: '#1E293B',
  borderWidth: 1,
  titleColor: '#F1F5F9',
  bodyColor: '#CBD5E1',
  padding: 10,
  cornerRadius: 8,
};

const BAR_OPTIONS: ChartOptions<'bar'> = {
  responsive: true,
  maintainAspectRatio: false,
  plugins: {
    legend: { display: false },
    tooltip: TOOLTIP_CONFIG,
  },
  scales: {
    x: {
      grid: { display: false },
      border: { color: '#1E293B' },
      ticks: { color: '#94A3B8', font: { size: 11 } },
    },
    y: {
      beginAtZero: true,
      grid: { color: 'rgba(148, 163, 184, 0.1)' },
      border: { display: false },
      ticks: {
        color: '#94A3B8',
        precision: 0,
        font: { size: 11 },
      },
    },
  },
};

const DOUGHNUT_OPTIONS: ChartOptions<'doughnut'> = {
  responsive: true,
  maintainAspectRatio: false,
  cutout: '62%',
  plugins: {
    legend: {
      position: 'bottom',
      labels: {
        color: '#CBD5E1',
        boxWidth: 10,
        boxHeight: 10,
        padding: 14,
        font: { size: 11 },
      },
    },
    tooltip: TOOLTIP_CONFIG,
  },
};

function formatLabel(raw: string): string {
  const mapped = LABEL_MAP.get(raw.toLowerCase());
  if (mapped) return mapped;
  return raw
    .replace(/[_-]+/g, ' ')
    .replace(/\b\w/g, (char) => char.toUpperCase());
}

export function ViolationChart({
  data,
  variant = 'bar',
  title,
  height = 260,
  className = '',
}: ViolationChartProps) {
  const chartModel = useMemo(() => {
    const nonZero = data.filter((item) => item.count > 0);
    const labels = nonZero.map((item) => formatLabel(item.type));
    const values = nonZero.map((item) => item.count);
    const colors = nonZero.map(
      (_, index) => CHART_COLORS[index % CHART_COLORS.length],
    );
    const totalCount = values.reduce((sum, count) => sum + count, 0);
    const summary = `${title ?? 'Violation breakdown'}: ${totalCount} total across ${nonZero
      .map((item, index) => `${labels[index]} (${item.count})`)
      .join(', ')}`;

    const barData: ChartData<'bar'> = {
      labels,
      datasets: [
        {
          label: 'Violations',
          data: values,
          backgroundColor: colors,
          hoverBackgroundColor: colors,
          borderColor: colors,
          borderWidth: 1,
          borderRadius: 6,
          maxBarThickness: 42,
        },
      ],
    };

    const doughnutData: ChartData<'doughnut'> = {
      labels,
      datasets: [
        {
          data: values,
          backgroundColor: colors,
          hoverBackgroundColor: colors,
          borderColor: '#0F1623',
          borderWidth: 2,
        },
      ],
    };

    return { nonZero, labels, values, summary, barData, doughnutData };
  }, [data, title]);

  if (chartModel.nonZero.length === 0) {
    return (
      <div
        className={`min-w-0 overflow-hidden rounded-2xl border border-aegis-border bg-aegis-surface p-5 ${className}`}
      >
        {title && (
          <h3 className="mb-4 text-balance text-sm font-semibold text-slate-100">
            {title}
          </h3>
        )}
        <EmptyState
          icon={BarChart3}
          title="No violations recorded"
          description="Submit a prompt in Live Monitor to populate violation analytics."
          headingLevel={title ? 'p' : 'h3'}
          className="border-0 bg-transparent py-10"
        />
      </div>
    );
  }

  return (
    <div
      className={`min-w-0 overflow-hidden rounded-2xl border border-aegis-border bg-aegis-surface p-5 ${className}`}
    >
      {title && (
        <h3 className="mb-4 text-balance text-sm font-semibold text-slate-100">
          {title}
        </h3>
      )}
      <div
        style={{ height }}
        role="img"
        aria-label={chartModel.summary}
        className="relative w-full min-w-0 overflow-hidden"
      >
        {variant === 'doughnut' ? (
          <Doughnut data={chartModel.doughnutData} options={DOUGHNUT_OPTIONS} />
        ) : (
          <Bar data={chartModel.barData} options={BAR_OPTIONS} />
        )}
      </div>
      <table className="sr-only">
        <caption>{title ?? 'Violation breakdown'}</caption>
        <thead>
          <tr>
            <th scope="col">Category</th>
            <th scope="col">Count</th>
          </tr>
        </thead>
        <tbody>
          {chartModel.labels.map((label, index) => (
            <tr key={chartModel.nonZero[index].type}>
              <td>{label}</td>
              <td>{chartModel.values[index]}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
