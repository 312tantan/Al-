import Link from 'next/link';
import Layout from '@/components/Layout';
import Breadcrumb from '@/components/Breadcrumb';
import { industryData } from '@/data/casesContent';

export default function IndustryPainPoints() {
  return (
    <Layout>
      <Breadcrumb
        items={[
          { label: '首页', href: '/' },
          { label: '案例视野', href: '/cases' },
          { label: '产业意义', href: '/cases/industry' },
          { label: '行业痛点' },
        ]}
      />
      <h1 className="text-2xl font-bold text-gray-900 mb-6">行业痛点</h1>
      <div className="grid md:grid-cols-2 gap-4 mb-8">
        {industryData.pain_points.map((point) => (
          <div key={point.title} className="bg-red-50 rounded-xl p-4 border border-red-100">
            <h2 className="font-medium text-red-800 mb-2">{point.title}</h2>
            <p className="text-sm text-red-700">{point.desc}</p>
          </div>
        ))}
      </div>
      <div className="card">
        <h2 className="font-semibold text-gray-900 mb-3">深层结构性问题（三级）</h2>
        <ul className="text-sm text-gray-700 space-y-2">
          {industryData.pain_points_extended.map((p) => (
            <li key={p}>· {p}</li>
          ))}
        </ul>
      </div>
      <Link href="/cases/industry" className="inline-block mt-6 text-aqua-600 hover:underline text-sm">
        ← 返回产业意义导航
      </Link>
    </Layout>
  );
}
