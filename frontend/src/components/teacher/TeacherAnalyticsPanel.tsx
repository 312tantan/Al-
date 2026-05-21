import dynamic from 'next/dynamic';
import type { AnalyticsPayload } from '@/components/teacher/TeacherAnalyticsCharts';

const TeacherAnalyticsCharts = dynamic(
  () => import('@/components/teacher/TeacherAnalyticsCharts'),
  { ssr: false, loading: () => <p className="text-sm text-gray-500 py-8 text-center">图表加载中…</p> }
);

export default function TeacherAnalyticsPanel({
  analytics,
}: {
  analytics: AnalyticsPayload;
}) {
  return <TeacherAnalyticsCharts analytics={analytics} />;
}
