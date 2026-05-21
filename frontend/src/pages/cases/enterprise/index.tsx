import Link from 'next/link';
import Layout from '@/components/Layout';
import Breadcrumb from '@/components/Breadcrumb';
import { Building2 } from 'lucide-react';
import clsx from 'clsx';
import { enterpriseCases } from '@/data/casesContent';

const colorMap: Record<string, string> = {
  orange: 'bg-orange-100 text-orange-700 border-orange-200',
  blue: 'bg-blue-100 text-blue-700 border-blue-200',
  green: 'bg-green-100 text-green-700 border-green-200',
  purple: 'bg-purple-100 text-purple-700 border-purple-200',
};

export default function EnterpriseCaseList() {
  return (
    <Layout>
      <Breadcrumb items={[{ label: '首页', href: '/' }, { label: '案例视野', href: '/cases' }, { label: '企业案例' }]} />
      <div className="mb-6">
        <h1 className="text-2xl font-bold text-gray-900">企业案例</h1>
        <p className="text-gray-600 mt-1">点击卡片进入三级：场景、架构、利益相关方与课堂任务</p>
      </div>
      <div className="grid md:grid-cols-2 gap-6">
        {enterpriseCases.map((caseItem) => (
          <Link
            key={caseItem.id}
            href={`/cases/enterprise/${caseItem.id}`}
            className="card hover:shadow-lg transition-shadow group"
          >
            <div className="flex items-start justify-between mb-4">
              <div>
                <span
                  className={clsx(
                    'inline-block px-2 py-1 rounded text-xs font-medium mb-2 border',
                    colorMap[caseItem.color]
                  )}
                >
                  {caseItem.company}
                </span>
                <h2 className="text-lg font-semibold text-gray-900 group-hover:text-aqua-700">{caseItem.title}</h2>
              </div>
              <Building2 className="w-8 h-8 text-gray-300" />
            </div>
            <p className="text-gray-600 text-sm mb-4 line-clamp-3">{caseItem.description}</p>
            <div className="flex flex-wrap gap-1 mb-4">
              {caseItem.ai_technologies.slice(0, 4).map((tech) => (
                <span key={tech} className="text-xs bg-gray-100 text-gray-600 px-2 py-1 rounded">
                  {tech}
                </span>
              ))}
            </div>
            <p className="text-xs text-aqua-600 font-medium">查看完整案例 →</p>
          </Link>
        ))}
      </div>
    </Layout>
  );
}
