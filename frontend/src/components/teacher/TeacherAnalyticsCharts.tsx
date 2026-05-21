import {
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  Legend,
  Line,
  LineChart,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';

export interface ChartBlock {
  title: string;
  data: Record<string, string | number>[];
  is_mock?: boolean;
}

export interface AnalyticsPayload {
  summary: {
    student_total: number;
    experiment_total: number;
    report_submitted: number;
    report_draft: number;
    submit_rate_percent: number;
    note?: string;
  };
  charts: {
    submission_histogram: ChartBlock;
    weekly_activity_line: ChartBlock;
    fish_species_pie: ChartBlock;
    report_status_pie: ChartBlock;
  };
}

const PIE_COLORS = ['#0d9488', '#6366f1', '#f59e0b', '#ef4444', '#3b82f6', '#8b5cf6'];

function MockBadge({ show }: { show?: boolean }) {
  if (!show) return null;
  return (
    <span className="text-[10px] uppercase tracking-wide bg-amber-100 text-amber-800 px-1.5 py-0.5 rounded ml-2">
      演示数据
    </span>
  );
}

export default function TeacherAnalyticsCharts({ analytics }: { analytics: AnalyticsPayload }) {
  const { summary, charts } = analytics;
  const hist = charts.submission_histogram.data as { date: string; count: number }[];
  const weekly = charts.weekly_activity_line.data as {
    week: string;
    detections: number;
    chats: number;
  }[];
  const fishPie = charts.fish_species_pie.data as { name: string; value: number }[];
  const statusPie = charts.report_status_pie.data as { name: string; value: number }[];

  return (
    <div className="space-y-6 mb-8">
      {summary.note && (
        <p className="text-sm text-amber-800 bg-amber-50 border border-amber-100 rounded-lg px-4 py-2">
          {summary.note}
        </p>
      )}

      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
        <div className="rounded-xl border border-violet-100 bg-violet-50 px-4 py-3">
          <p className="text-xs text-violet-600">注册学生</p>
          <p className="text-2xl font-bold text-violet-900">{summary.student_total}</p>
        </div>
        <div className="rounded-xl border border-aqua-100 bg-aqua-50 px-4 py-3">
          <p className="text-xs text-aqua-700">识别实验次数</p>
          <p className="text-2xl font-bold text-aqua-900">{summary.experiment_total}</p>
        </div>
        <div className="rounded-xl border border-green-100 bg-green-50 px-4 py-3">
          <p className="text-xs text-green-700">已提交报告</p>
          <p className="text-2xl font-bold text-green-900">{summary.report_submitted}</p>
        </div>
        <div className="rounded-xl border border-gray-200 bg-gray-50 px-4 py-3">
          <p className="text-xs text-gray-600">提交率</p>
          <p className="text-2xl font-bold text-gray-900">{summary.submit_rate_percent}%</p>
        </div>
      </div>

      <div className="grid lg:grid-cols-2 gap-6">
        <div className="card">
          <h3 className="text-sm font-semibold text-gray-900 mb-4 flex items-center">
            {charts.submission_histogram.title}
            <MockBadge show={charts.submission_histogram.is_mock} />
          </h3>
          <div className="h-64">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={hist}>
                <CartesianGrid strokeDasharray="3 3" stroke="#e5e7eb" />
                <XAxis dataKey="date" tick={{ fontSize: 12 }} />
                <YAxis allowDecimals={false} tick={{ fontSize: 12 }} />
                <Tooltip />
                <Bar dataKey="count" name="提交份数" fill="#7c3aed" radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="card">
          <h3 className="text-sm font-semibold text-gray-900 mb-4 flex items-center">
            {charts.weekly_activity_line.title}
            <MockBadge show={charts.weekly_activity_line.is_mock} />
          </h3>
          <div className="h-64">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={weekly}>
                <CartesianGrid strokeDasharray="3 3" stroke="#e5e7eb" />
                <XAxis dataKey="week" tick={{ fontSize: 12 }} />
                <YAxis allowDecimals={false} tick={{ fontSize: 12 }} />
                <Tooltip />
                <Legend />
                <Line
                  type="monotone"
                  dataKey="detections"
                  name="识别次数"
                  stroke="#0d9488"
                  strokeWidth={2}
                  dot={{ r: 3 }}
                />
                <Line
                  type="monotone"
                  dataKey="chats"
                  name="对话轮次"
                  stroke="#6366f1"
                  strokeWidth={2}
                  dot={{ r: 3 }}
                />
              </LineChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="card">
          <h3 className="text-sm font-semibold text-gray-900 mb-4 flex items-center">
            {charts.fish_species_pie.title}
            <MockBadge show={charts.fish_species_pie.is_mock} />
          </h3>
          <div className="h-64">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={fishPie}
                  dataKey="value"
                  nameKey="name"
                  cx="50%"
                  cy="50%"
                  outerRadius={88}
                  label={({ name, percent }) =>
                    `${name} ${(percent * 100).toFixed(0)}%`
                  }
                >
                  {fishPie.map((_, i) => (
                    <Cell key={i} fill={PIE_COLORS[i % PIE_COLORS.length]} />
                  ))}
                </Pie>
                <Tooltip />
              </PieChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="card">
          <h3 className="text-sm font-semibold text-gray-900 mb-4 flex items-center">
            {charts.report_status_pie.title}
            <MockBadge show={charts.report_status_pie.is_mock} />
          </h3>
          <div className="h-64">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={statusPie}
                  dataKey="value"
                  nameKey="name"
                  cx="50%"
                  cy="50%"
                  innerRadius={48}
                  outerRadius={88}
                  label
                >
                  {statusPie.map((_, i) => (
                    <Cell key={i} fill={PIE_COLORS[i % PIE_COLORS.length]} />
                  ))}
                </Pie>
                <Tooltip />
                <Legend />
              </PieChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>
    </div>
  );
}
