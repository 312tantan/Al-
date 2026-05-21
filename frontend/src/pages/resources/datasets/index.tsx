import Link from 'next/link';
import Layout from '@/components/Layout';
import Breadcrumb from '@/components/Breadcrumb';
import { Database } from 'lucide-react';
import { datasets } from '@/data/teachingResources';

export default function DatasetsIndex() {
  return (
    <Layout>
      <Breadcrumb
        items={[{ label: '首页', href: '/' }, { label: '教学资源', href: '/resources' }, { label: '数据集说明' }]}
      />
      <div className="mb-6">
        <h1 className="text-2xl font-bold text-gray-900">数据集说明</h1>
        <p className="text-gray-600 mt-1">二级列表 → 三级字段、格式与使用备注</p>
      </div>
      <div className="space-y-4">
        {datasets.map((ds) => (
          <Link
            key={ds.id}
            href={`/resources/datasets/${ds.id}`}
            className="card block hover:shadow-lg transition-all hover:border-blue-200 border border-transparent"
          >
            <div className="flex items-start justify-between gap-4">
              <div>
                <h2 className="text-lg font-semibold text-gray-900">{ds.name}</h2>
                <p className="text-sm text-gray-600 mt-2">{ds.description}</p>
                <div className="flex flex-wrap gap-4 mt-3 text-sm text-gray-500">
                  <span>
                    <strong className="text-gray-700">规模：</strong>
                    {ds.size}
                  </span>
                  <span>
                    <strong className="text-gray-700">来源：</strong>
                    {ds.source}
                  </span>
                </div>
              </div>
              <Database className="w-10 h-10 text-blue-200 flex-shrink-0" />
            </div>
            <p className="text-xs text-blue-600 font-medium mt-4">查看字段与格式细则 →</p>
          </Link>
        ))}
      </div>
    </Layout>
  );
}
