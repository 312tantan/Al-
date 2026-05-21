import Link from 'next/link';
import Layout from '@/components/Layout';
import Breadcrumb from '@/components/Breadcrumb';
import { industryData } from '@/data/casesContent';

export default function IndustryOpportunities() {
  return (
    <Layout>
      <Breadcrumb
        items={[
          { label: '首页', href: '/' },
          { label: '案例视野', href: '/cases' },
          { label: '产业意义', href: '/cases/industry' },
          { label: 'AI 赋能机遇' },
        ]}
      />
      <h1 className="text-2xl font-bold text-gray-900 mb-6">AI 赋能机遇</h1>
      <div className="grid md:grid-cols-4 gap-4 mb-8">
        {industryData.ai_opportunities.map((item) => {
          const Icon = item.icon;
          return (
            <div key={item.title} className="text-center p-4 bg-aqua-50 rounded-xl border border-aqua-100">
              <div className="w-12 h-12 bg-aqua-100 rounded-full flex items-center justify-center mx-auto mb-3">
                <Icon className="w-6 h-6 text-aqua-600" />
              </div>
              <h2 className="font-medium text-aqua-800 mb-2">{item.title}</h2>
              <p className="text-xs text-aqua-700 leading-relaxed">{item.desc}</p>
            </div>
          );
        })}
      </div>
      <div className="card">
        <h2 className="font-semibold text-gray-900 mb-3">扩展机遇（三级）</h2>
        <ul className="text-sm text-gray-700 space-y-2">
          {industryData.ai_extended.map((a) => (
            <li key={a}>· {a}</li>
          ))}
        </ul>
      </div>
      <Link href="/cases/industry" className="inline-block mt-6 text-aqua-600 hover:underline text-sm">
        ← 返回产业意义导航
      </Link>
    </Layout>
  );
}
