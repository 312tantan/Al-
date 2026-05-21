import Link from 'next/link';
import Layout from '@/components/Layout';
import Breadcrumb from '@/components/Breadcrumb';
import { assessmentDimensions } from '@/data/teachingResources';

export default function AssessmentIndex() {
  return (
    <Layout>
      <Breadcrumb
        items={[{ label: '首页', href: '/' }, { label: '教学资源', href: '/resources' }, { label: '考核评分标准' }]}
      />
      <div className="mb-6">
        <h1 className="text-2xl font-bold text-gray-900">考核评分标准</h1>
        <p className="text-gray-600 mt-1">二级总览 → 点击维度查看三级分级描述与建议</p>
      </div>
      <div className="card overflow-x-auto">
        <table className="w-full text-sm">
          <thead>
            <tr className="bg-gray-50 text-left">
              <th className="px-4 py-3 font-medium text-gray-700 rounded-tl-lg">评价维度</th>
              <th className="px-4 py-3 font-medium text-gray-700">权重</th>
              <th className="px-4 py-3 font-medium text-gray-700">评价内容</th>
              <th className="px-4 py-3 font-medium text-gray-700 rounded-tr-lg">操作</th>
            </tr>
          </thead>
          <tbody className="divide-y">
            {assessmentDimensions.map((row) => (
              <tr key={row.id} className="hover:bg-orange-50/50">
                <td className="px-4 py-3 font-medium text-gray-900">{row.name}</td>
                <td className="px-4 py-3 text-gray-600">{row.weight}</td>
                <td className="px-4 py-3 text-gray-600">{row.content}</td>
                <td className="px-4 py-3">
                  <Link href={`/resources/assessment/${row.id}`} className="text-aqua-600 hover:underline font-medium">
                    分级细则
                  </Link>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <p className="text-sm text-gray-500 mt-4">
        总原则：鼓励「可操作证据」——截图、对话摘录、推理链条比空话更重要。
      </p>
    </Layout>
  );
}
