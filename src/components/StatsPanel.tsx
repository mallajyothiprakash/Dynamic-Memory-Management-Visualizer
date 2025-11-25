import { SimulationStats } from '../types/memory';
import { Activity, TrendingUp, TrendingDown, Target } from 'lucide-react';

interface StatsPanelProps {
  stats: SimulationStats;
}

export function StatsPanel({ stats }: StatsPanelProps) {
  return (
    <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
      <StatCard
        icon={<Activity className="w-5 h-5" />}
        label="Total References"
        value={stats.totalReferences}
        color="blue"
      />
      <StatCard
        icon={<TrendingDown className="w-5 h-5" />}
        label="Page Faults"
        value={stats.pageFaults}
        color="red"
      />
      <StatCard
        icon={<TrendingUp className="w-5 h-5" />}
        label="Page Hits"
        value={stats.pageHits}
        color="green"
      />
      <StatCard
        icon={<Target className="w-5 h-5" />}
        label="Hit Rate"
        value={`${stats.hitRate.toFixed(1)}%`}
        color="indigo"
      />
    </div>
  );
}

interface StatCardProps {
  icon: React.ReactNode;
  label: string;
  value: number | string;
  color: 'blue' | 'red' | 'green' | 'indigo';
}

function StatCard({ icon, label, value, color }: StatCardProps) {
  const colorClasses = {
    blue: 'bg-blue-50 border-blue-200 text-blue-700',
    red: 'bg-red-50 border-red-200 text-red-700',
    green: 'bg-green-50 border-green-200 text-green-700',
    indigo: 'bg-slate-50 border-slate-200 text-slate-700',
  };

  return (
    <div className={`border-2 rounded-lg p-4 ${colorClasses[color]}`}>
      <div className="flex items-center gap-2 mb-2">
        {icon}
        <span className="text-sm font-medium">{label}</span>
      </div>
      <div className="text-2xl font-bold">{value}</div>
    </div>
  );
}
