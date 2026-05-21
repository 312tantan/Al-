import Link from 'next/link';
import Layout from '@/components/Layout';
import Breadcrumb from '@/components/Breadcrumb';
import { ExternalLink } from 'lucide-react';
import { references } from '@/data/teachingResources';

export default function ReferencesIndex() {
  return (
    <Layout>
      <Breadcrumb
        items={[{ label: '首页', href: '/' }, { label: '教学资源', href: '/resources' }, { label: '参考资料' }]}
      />
      <div className="mb-6">
        <h1 className="text-2xl font-bold text-gray-900">参考资料</h1>
        <p className="text-gray-600 mt-1">二级摘要 → 三级精读要点与关联实验</p>
      </div>
      <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-4">
        {references.map((ref) => (
          <Link
            key={ref.slug}
            href={`/resources/references/${ref.slug}`}
            className="card hover:shadow-lg transition-shadow group flex flex-col"
          >
            <div className="flex items-start justify-between gap-2">
              <h2 className="font-semibold text-gray-900 group-hover:text-aqua-600">{ref.title}</h2>
              <ExternalLink className="w-4 h-4 text-gray-400 flex-shrink-0" />
            </div>
            <p className="text-sm text-gray-500 mt-2 flex-1">{ref.description}</p>
            <span className="text-xs text-aqua-600 font-medium mt-4">精读摘要 →</span>
          </Link>
        ))}
      </div>
    </Layout>
  );
}
