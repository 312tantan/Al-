import Link from 'next/link';
import Layout from '@/components/Layout';
import Breadcrumb from '@/components/Breadcrumb';
import { GraduationCap } from 'lucide-react';
import { academicAchievements } from '@/data/casesContent';

export default function AcademicCaseList() {
  return (
    <Layout>
      <Breadcrumb items={[{ label: '首页', href: '/' }, { label: '案例视野', href: '/cases' }, { label: '学术成果' }]} />
      <div className="mb-6">
        <h1 className="text-2xl font-bold text-gray-900">学术成果</h1>
        <p className="text-gray-600 mt-1">进入三级页面查看方法路线、结果局限与延伸阅读</p>
      </div>
      <div className="space-y-4">
        {academicAchievements.map((item) => (
          <Link
            key={item.id}
            href={`/cases/academic/${item.id}`}
            className="card block hover:shadow-lg transition-shadow group"
          >
            <div className="flex items-start justify-between gap-4">
              <div className="flex-1">
                <div className="flex flex-wrap items-center gap-2 mb-2">
                  <span className="bg-purple-100 text-purple-700 text-xs px-2 py-1 rounded">{item.institution}</span>
                  <span className="text-xs text-gray-500">{item.publication}</span>
                </div>
                <h2 className="text-lg font-semibold text-gray-900 group-hover:text-aqua-700">{item.title}</h2>
                <p className="text-sm text-gray-500 mt-1">作者：{item.authors}</p>
                <p className="text-gray-600 text-sm mt-3 line-clamp-2">{item.description}</p>
              </div>
              <GraduationCap className="w-8 h-8 text-gray-300 flex-shrink-0" />
            </div>
            <p className="text-xs text-aqua-600 font-medium mt-4">阅读精读扩展 →</p>
          </Link>
        ))}
      </div>
    </Layout>
  );
}
