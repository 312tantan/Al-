import { useRouter } from 'next/router';
import Link from 'next/link';
import Layout from '@/components/Layout';
import Breadcrumb from '@/components/Breadcrumb';
import { assessmentDimensions } from '@/data/teachingResources';

export default function AssessmentDimensionDetail() {
  const router = useRouter();
  const { dimension } = router.query;
  const row =
    typeof dimension === 'string' ? assessmentDimensions.find((d) => d.id === dimension) : undefined;

  if (!router.isReady) {
    return (
      <Layout>
        <div className="text-gray-500 text-sm">加载中…</div>
      </Layout>
    );
  }

  if (!row) {
    return (
      <Layout>
        <p className="text-gray-600 mb-4">未找到该维度。</p>
        <Link href="/resources/assessment" className="text-aqua-600 hover:underline">
          返回总览
        </Link>
      </Layout>
    );
  }

  return (
    <Layout>
      <Breadcrumb
        items={[
          { label: '首页', href: '/' },
          { label: '教学资源', href: '/resources' },
          { label: '考核评分标准', href: '/resources/assessment' },
          { label: row.name },
        ]}
      />
      <h1 className="text-2xl font-bold text-gray-900 mb-2">{row.name}</h1>
      <p className="text-gray-600 mb-1">
        权重 <strong>{row.weight}</strong>
      </p>
      <p className="text-gray-700 mb-6">{row.content}</p>

      <div className="card mb-6">
        <h2 className="font-semibold text-gray-900 mb-2">总体期望</h2>
        <p className="text-sm text-gray-700">{row.rubric}</p>
      </div>

      <div className="card mb-6">
        <h2 className="font-semibold text-gray-900 mb-4">分级标准（三级）</h2>
        <div className="space-y-4">
          {row.levels.map((lv) => (
            <div key={lv.grade} className="border-l-4 border-orange-400 pl-4 py-1">
              <p className="font-medium text-gray-900">{lv.grade}</p>
              <p className="text-sm text-gray-600 mt-1">{lv.criteria}</p>
            </div>
          ))}
        </div>
      </div>

      <div className="card bg-orange-50 border border-orange-100">
        <h2 className="font-semibold text-orange-900 mb-3">给学生与同伴互评的提示</h2>
        <ul className="text-sm text-orange-900 space-y-2">
          {row.suggestions.map((s) => (
            <li key={s}>· {s}</li>
          ))}
        </ul>
      </div>

      <Link href="/resources/assessment" className="inline-block mt-8 text-aqua-600 hover:underline text-sm">
        ← 返回评分总览
      </Link>
    </Layout>
  );
}
