import Link from 'next/link';
import Layout from '@/components/Layout';
import Breadcrumb from '@/components/Breadcrumb';
import { FileText } from 'lucide-react';
import { experiments } from '@/data/teachingResources';

export default function ExperimentsIndex() {
  return (
    <Layout>
      <Breadcrumb
        items={[{ label: '首页', href: '/' }, { label: '教学资源', href: '/resources' }, { label: '实验指导书' }]}
      />
      <div className="mb-6">
        <h1 className="text-2xl font-bold text-gray-900">实验指导书</h1>
        <p className="text-gray-600 mt-1">点击卡片进入三级详情：大纲、步骤、思考题与材料</p>
      </div>
      <div className="grid md:grid-cols-3 gap-4">
        {experiments.map((doc) => (
          <Link key={doc.id} href={`/resources/experiments/${doc.id}`} className="card hover:shadow-lg transition-shadow group">
            <div className="flex items-center justify-between mb-3">
              <span className="bg-aqua-100 text-aqua-700 text-xs px-2 py-1 rounded font-medium">{doc.duration}</span>
              <FileText className="w-5 h-5 text-gray-400 group-hover:text-aqua-500 transition-colors" />
            </div>
            <h2 className="text-lg font-semibold text-gray-900 mb-2 group-hover:text-aqua-700">{doc.title}</h2>
            <p className="text-sm text-gray-600 mb-3">{doc.description}</p>
            <ul className="text-xs text-gray-500 space-y-1 border-t pt-3">
              {doc.objectives.slice(0, 2).map((o) => (
                <li key={o}>· {o}</li>
              ))}
              {doc.objectives.length > 2 && <li className="text-aqua-600">… 更多信息见详情页</li>}
            </ul>
          </Link>
        ))}
      </div>
    </Layout>
  );
}
