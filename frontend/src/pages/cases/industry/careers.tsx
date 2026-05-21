import Link from 'next/link';
import Layout from '@/components/Layout';
import Breadcrumb from '@/components/Breadcrumb';
import { industryData } from '@/data/casesContent';

export default function IndustryCareers() {
  return (
    <Layout>
      <Breadcrumb
        items={[
          { label: '首页', href: '/' },
          { label: '案例视野', href: '/cases' },
          { label: '产业意义', href: '/cases/industry' },
          { label: '职业前景' },
        ]}
      />
      <h1 className="text-2xl font-bold text-gray-900 mb-6">职业前景</h1>
      <div className="grid md:grid-cols-2 gap-4 mb-8">
        {industryData.career_prospects.map((career) => (
          <div key={career.title} className="flex items-center justify-between p-4 bg-gray-50 rounded-xl border border-gray-100">
            <div>
              <h2 className="font-medium text-gray-900">{career.title}</h2>
              <p className="text-sm text-gray-500">薪资范围：{career.salary}</p>
            </div>
            <span className="text-xs bg-green-100 text-green-700 px-2 py-1 rounded">{career.demand}</span>
          </div>
        ))}
      </div>
      <div className="card bg-blue-50 border border-blue-100">
        <h2 className="font-semibold text-blue-900 mb-3">能力备注（三级）</h2>
        <ul className="text-sm text-blue-900 space-y-2">
          {industryData.career_notes.map((n) => (
            <li key={n}>· {n}</li>
          ))}
        </ul>
      </div>
      <Link href="/cases/industry" className="inline-block mt-6 text-aqua-600 hover:underline text-sm">
        ← 返回产业意义导航
      </Link>
    </Layout>
  );
}
