import Link from 'next/link';
import Layout from '@/components/Layout';
import Breadcrumb from '@/components/Breadcrumb';
import { BookOpen } from 'lucide-react';
import { learningSteps } from '@/data/teachingResources';

export default function LearningPathIndex() {
  return (
    <Layout>
      <Breadcrumb
        items={[{ label: '首页', href: '/' }, { label: '教学资源', href: '/resources' }, { label: '推荐学习路径' }]}
      />
      <div className="mb-6">
        <h1 className="text-2xl font-bold text-gray-900">推荐学习路径</h1>
        <p className="text-gray-600 mt-1">选择阶段进入三级页面：里程碑、实践练习与延伸阅读</p>
      </div>
      <div className="card">
        <div className="grid md:grid-cols-5 gap-4">
          {learningSteps.map((item) => (
            <Link
              key={item.id}
              href={`/resources/learning-path/${item.id}`}
              className="text-center rounded-xl p-4 hover:bg-purple-50 transition-colors border border-transparent hover:border-purple-100"
            >
              <div className="w-10 h-10 rounded-full bg-gradient-to-br from-purple-500 to-blue-500 flex items-center justify-center mx-auto mb-2">
                <span className="text-white font-bold text-sm">{item.step}</span>
              </div>
              <p className="font-medium text-gray-900 text-sm">{item.title}</p>
              <p className="text-xs text-gray-500 mt-1">{item.desc}</p>
              <p className="text-xs text-purple-600 mt-2 font-medium">详情 →</p>
            </Link>
          ))}
        </div>
      </div>
      <div className="mt-6 flex items-start gap-3 text-sm text-gray-600">
        <BookOpen className="w-5 h-5 text-purple-500 flex-shrink-0 mt-0.5" />
        <p>路径可与「AI实训」「鱼类知识」穿插进行；第5阶段建议完成全部实验报告闭环。</p>
      </div>
    </Layout>
  );
}
