import Link from 'next/link';
import Layout from '@/components/Layout';
import Breadcrumb from '@/components/Breadcrumb';
import { industryData } from '@/data/casesContent';

export default function IndustryMarket() {
  return (
    <Layout>
      <Breadcrumb
        items={[
          { label: '首页', href: '/' },
          { label: '案例视野', href: '/cases' },
          { label: '产业意义', href: '/cases/industry' },
          { label: '产业规模' },
        ]}
      />
      <div className="card bg-gradient-to-r from-aqua-600 to-blue-600 text-white mb-6">
        <h1 className="text-xl font-semibold mb-3">产业规模</h1>
        <p className="text-aqua-100 leading-relaxed">{industryData.market_scale}</p>
      </div>
      <div className="card">
        <h2 className="font-semibold text-gray-900 mb-4">三级解读要点</h2>
        <ul className="space-y-3 text-sm text-gray-700">
          {industryData.market_detail.map((line) => (
            <li key={line} className="flex gap-2">
              <span className="text-aqua-600 font-bold">·</span>
              <span>{line}</span>
            </li>
          ))}
        </ul>
      </div>
      <Link href="/cases/industry" className="inline-block mt-6 text-aqua-600 hover:underline text-sm">
        ← 返回产业意义导航
      </Link>
    </Layout>
  );
}
