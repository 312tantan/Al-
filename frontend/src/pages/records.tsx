import { useEffect, useMemo, useState } from 'react';
import { useRouter } from 'next/router';
import Link from 'next/link';
import Layout from '@/components/Layout';
import { useAuth } from '@/contexts/AuthContext';
import { apiFetch } from '@/lib/auth';
import TeacherAnalyticsPanel from '@/components/teacher/TeacherAnalyticsPanel';
import type { AnalyticsPayload } from '@/components/teacher/TeacherAnalyticsCharts';
import { TEACHER_ANALYTICS_MOCK } from '@/data/teacherAnalyticsMock';
import { Loader2, ClipboardList, ChevronDown, ChevronUp } from 'lucide-react';

interface RecordItem {
  id: string;
  timestamp: string;
  filename?: string;
  result?: {
    top1?: { name_cn: string; confidence: number };
  };
  student?: { username: string; display_name: string };
  chat_summary?: string;
  notes?: string;
  report_status?: string;
  report_submitted_at?: string | null;
}

function ReportStatusBadge({ status }: { status?: string }) {
  if (status === 'submitted') {
    return (
      <span className="text-xs font-medium text-green-700 bg-green-100 px-2 py-0.5 rounded">
        已提交
      </span>
    );
  }
  if (status === 'draft') {
    return (
      <span className="text-xs font-medium text-amber-700 bg-amber-100 px-2 py-0.5 rounded">
        草稿
      </span>
    );
  }
  return null;
}

function RecordCard({
  rec,
  isTeacher,
  expanded,
  onToggle,
}: {
  rec: RecordItem;
  isTeacher: boolean;
  expanded: boolean;
  onToggle: () => void;
}) {
  const hasLongNotes = (rec.notes?.length ?? 0) > 120;

  return (
    <div className="card">
      <div className="flex flex-wrap justify-between gap-2 mb-2">
        <div>
          {isTeacher && rec.student && (
            <p className="text-sm font-medium text-violet-700">
              {rec.student.display_name}（{rec.student.username}）
            </p>
          )}
          <div className="flex flex-wrap items-center gap-2">
            <p className="text-lg font-semibold text-aqua-800">
              {rec.result?.top1?.name_cn ?? '—'}
              {rec.result?.top1 && (
                <span className="text-sm font-normal text-gray-500 ml-2">
                  置信度 {(rec.result.top1.confidence * 100).toFixed(1)}%
                </span>
              )}
            </p>
            <ReportStatusBadge status={rec.report_status} />
          </div>
        </div>
        <p className="text-xs text-gray-400">{rec.timestamp}</p>
      </div>
      {rec.filename && <p className="text-sm text-gray-600">文件：{rec.filename}</p>}
      {rec.report_submitted_at && (
        <p className="text-xs text-gray-500 mt-1">报告提交：{rec.report_submitted_at}</p>
      )}
      {rec.notes && (
        <div className="text-sm text-violet-700 mt-2 border-t pt-2">
          <span className="font-medium">实验报告：</span>
          {expanded || !hasLongNotes ? rec.notes : `${rec.notes.slice(0, 120)}…`}
          {hasLongNotes && (
            <button
              type="button"
              onClick={onToggle}
              className="ml-2 text-aqua-600 hover:underline inline-flex items-center"
            >
              {expanded ? (
                <>
                  收起 <ChevronUp className="w-3 h-3 ml-0.5" />
                </>
              ) : (
                <>
                  展开全文 <ChevronDown className="w-3 h-3 ml-0.5" />
                </>
              )}
            </button>
          )}
        </div>
      )}
      {rec.chat_summary && (
        <p className="text-sm text-gray-500 mt-2 border-t pt-2">
          <span className="font-medium text-gray-600">对话摘要：</span>
          {rec.chat_summary}
        </p>
      )}
    </div>
  );
}

export default function RecordsPage() {
  const router = useRouter();
  const { user, loading: authLoading } = useAuth();
  const [records, setRecords] = useState<RecordItem[]>([]);
  const [analytics, setAnalytics] = useState<AnalyticsPayload | null>(null);
  const [analyticsFromMock, setAnalyticsFromMock] = useState(false);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [expandedId, setExpandedId] = useState<string | null>(null);

  const isTeacher = user?.role === 'teacher';

  useEffect(() => {
    if (authLoading) return;
    if (!user) {
      router.replace('/login?redirect=/records');
      return;
    }
    (async () => {
      try {
        const res = await apiFetch('/api/records');
        const data = await res.json();
        if (!res.ok) throw new Error(data.detail || '加载失败');
        const list: RecordItem[] = data.data || [];
        setRecords(list);

        if (user.role === 'teacher') {
          const applyMockAnalytics = (recordList: RecordItem[]) => {
            const mock: AnalyticsPayload = JSON.parse(
              JSON.stringify(TEACHER_ANALYTICS_MOCK)
            );
            const submitted = recordList.filter((r) => r.report_status === 'submitted').length;
            const draft = recordList.filter((r) => r.report_status === 'draft').length;
            mock.summary.experiment_total = recordList.length;
            mock.summary.report_submitted = submitted;
            mock.summary.report_draft = draft;
            mock.summary.submit_rate_percent =
              recordList.length > 0
                ? Math.round((submitted / Math.max(recordList.length, 1)) * 100)
                : 0;

            const fishCounts: Record<string, number> = {};
            for (const r of recordList) {
              const name = r.result?.top1?.name_cn;
              if (name) fishCounts[name] = (fishCounts[name] || 0) + 1;
            }
            const fishData = Object.entries(fishCounts).map(([name, value]) => ({
              name,
              value,
            }));
            if (fishData.length > 0) {
              mock.charts.fish_species_pie = {
                title: '识别鱼种分布',
                is_mock: false,
                data: fishData,
              };
            }
            mock.charts.report_status_pie = {
              title: '报告提交状态',
              is_mock: true,
              data: [
                ...(submitted ? [{ name: '已提交', value: submitted }] : []),
                ...(draft ? [{ name: '草稿', value: draft }] : []),
                {
                  name: '未提交',
                  value: Math.max(recordList.length - submitted - draft, 0) || 1,
                },
              ],
            };
            setAnalytics(mock);
            setAnalyticsFromMock(true);
          };

          try {
            const aRes = await apiFetch('/api/teacher/analytics');
            const aData = await aRes.json();
            if (aRes.ok && aData.charts) {
              setAnalytics(aData as AnalyticsPayload);
              setAnalyticsFromMock(false);
            } else {
              applyMockAnalytics(list);
            }
          } catch {
            applyMockAnalytics(list);
          }
        }
      } catch (e) {
        setError(e instanceof Error ? e.message : '加载失败');
      } finally {
        setLoading(false);
      }
    })();
  }, [user, authLoading, router]);

  const submittedCount = useMemo(
    () => records.filter((r) => r.report_status === 'submitted').length,
    [records]
  );

  return (
    <Layout>
      <div className="mb-6">
        <h1 className="text-2xl font-bold text-gray-900 flex items-center gap-2">
          <ClipboardList className="w-7 h-7 text-aqua-600" />
          {isTeacher ? '学生实验' : '我的实验记录'}
        </h1>
        <p className="text-gray-600 mt-1">
          {isTeacher
            ? '学情数据图表与学生提交的识别记录、实验报告一览'
            : '查看本人上传识别、报告提交状态与对话摘要'}
        </p>
      </div>

      {loading ? (
        <div className="flex justify-center py-16">
          <Loader2 className="w-8 h-8 animate-spin text-aqua-600" />
        </div>
      ) : error ? (
        <p className="text-red-600 bg-red-50 rounded-lg p-4">{error}</p>
      ) : (
        <>
          {isTeacher && analytics && (
            <>
              {analyticsFromMock && (
                <p className="text-sm text-amber-800 bg-amber-50 border border-amber-100 rounded-lg px-4 py-2 mb-4">
                  图表服务暂不可用，已展示演示数据（含当前识别记录统计）。请重启后端以加载最新 API。
                </p>
              )}
              <TeacherAnalyticsPanel analytics={analytics} />
            </>
          )}

          {isTeacher && (
            <h2 className="text-lg font-semibold text-gray-900 mb-3 mt-2">
              学生提交明细
              <span className="text-sm font-normal text-gray-500 ml-2">
                共 {records.length} 条识别 · {submittedCount} 份已提交报告
              </span>
            </h2>
          )}

          {records.length === 0 ? (
            <div className="text-center py-12 px-4">
              <p className="text-gray-500 mb-2">
                {isTeacher ? '暂无学生实验数据。' : '暂无实验记录。'}
              </p>
              <p className="text-sm text-gray-400 max-w-md mx-auto">
                {isTeacher
                  ? '请让学生在「AI 实训」中完成识别并提交实验报告。'
                  : '请先到 AI 实训页完成识别并提交报告。'}
              </p>
              {!isTeacher && (
                <Link href="/lab" className="btn-primary inline-flex mt-4 text-sm">
                  前往 AI 实训
                </Link>
              )}
            </div>
          ) : (
            <div className="space-y-3">
              {records.map((rec) => (
                <RecordCard
                  key={rec.id}
                  rec={rec}
                  isTeacher={!!isTeacher}
                  expanded={expandedId === rec.id}
                  onToggle={() =>
                    setExpandedId((id) => (id === rec.id ? null : rec.id))
                  }
                />
              ))}
            </div>
          )}
        </>
      )}
    </Layout>
  );
}
