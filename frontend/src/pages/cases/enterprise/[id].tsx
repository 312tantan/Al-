import { useRouter } from 'next/router';
import Link from 'next/link';
import Layout from '@/components/Layout';
import Breadcrumb from '@/components/Breadcrumb';
import { Building2, ChevronRight } from 'lucide-react';
import clsx from 'clsx';
import { enterpriseCases } from '@/data/casesContent';

const colorMap: Record<string, string> = {
  orange: 'bg-orange-100 text-orange-700 border-orange-200',
  blue: 'bg-blue-100 text-blue-700 border-blue-200',
  green: 'bg-green-100 text-green-700 border-green-200',
  purple: 'bg-purple-100 text-purple-700 border-purple-200',
};

export default function EnterpriseCaseDetail() {
  const router = useRouter();
  const { id } = router.query;
  const c = typeof id === 'string' ? enterpriseCases.find((x) => x.id === id) : undefined;

  if (!router.isReady) {
    return (
      <Layout>
        <div className="text-gray-500 text-sm">加载中…</div>
      </Layout>
    );
  }

  if (!c) {
    return (
      <Layout>
        <p className="text-gray-600 mb-4">未找到该企业案例。</p>
        <Link href="/cases/enterprise" className="text-aqua-600 hover:underline">
          返回列表
        </Link>
      </Layout>
    );
  }

  return (
    <Layout>
      <Breadcrumb
        items={[
          { label: '首页', href: '/' },
          { label: '案例视野', href: '/cases' },
          { label: '企业案例', href: '/cases/enterprise' },
          { label: c.title },
        ]}
      />
      <div className="flex items-start justify-between gap-4 mb-6">
        <div>
          <span className={clsx('inline-block px-2 py-1 rounded text-xs font-medium border', colorMap[c.color])}>
            {c.company}
          </span>
          <h1 className="text-2xl font-bold text-gray-900 mt-3">{c.title}</h1>
        </div>
        <Building2 className="w-10 h-10 text-gray-300 hidden sm:block" />
      </div>
      <p className="text-gray-700 mb-6">{c.description}</p>

      <div className="grid lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2 space-y-6">
          <div className="card">
            <h2 className="font-semibold text-gray-900 mb-2">业务场景（三级）</h2>
            <p className="text-sm text-gray-700">{c.scenario}</p>
          </div>
          <div className="card">
            <h2 className="font-semibold text-gray-900 mb-3">典型技术架构</h2>
            <ol className="list-decimal list-inside text-sm text-gray-700 space-y-2">
              {c.architecture.map((a) => (
                <li key={a}>{a}</li>
              ))}
            </ol>
          </div>
          <div className="card">
            <h2 className="font-semibold text-gray-900 mb-3">AI 技术栈</h2>
            <div className="flex flex-wrap gap-2">
              {c.ai_technologies.map((tech) => (
                <span key={tech} className="text-xs bg-gray-100 text-gray-700 px-2 py-1 rounded">
                  {tech}
                </span>
              ))}
            </div>
          </div>
          <div className="bg-green-50 rounded-xl p-4 border border-green-100">
            <p className="text-sm text-green-900">
              <strong>应用价值：</strong>
              {c.value}
            </p>
          </div>
          <div className="border-t pt-4 flex gap-2 text-sm text-aqua-800">
            <ChevronRight className="w-4 h-4 mt-0.5 flex-shrink-0" />
            <p>
              <strong>学习思考：</strong>
              {c.learning_point}
            </p>
          </div>
        </div>
        <aside className="space-y-4">
          <div className="card">
            <h3 className="font-semibold text-gray-900 mb-3">利益相关方</h3>
            <ul className="text-sm text-gray-600 space-y-2">
              {c.stakeholders.map((s) => (
                <li key={s}>· {s}</li>
              ))}
            </ul>
          </div>
          <div className="card bg-red-50 border border-red-100">
            <h3 className="font-semibold text-red-900 mb-3">风险与边界</h3>
            <ul className="text-sm text-red-800 space-y-2">
              {c.risks.map((r) => (
                <li key={r}>· {r}</li>
              ))}
            </ul>
          </div>
          <div className="card">
            <h3 className="font-semibold text-gray-900 mb-3">课堂任务</h3>
            <ul className="text-sm text-gray-700 space-y-2">
              {c.classroomTasks.map((t) => (
                <li key={t}>□ {t}</li>
              ))}
            </ul>
          </div>
          <Link href="/cases/enterprise" className="block text-center text-sm text-aqua-600 hover:underline py-2">
            ← 返回企业案例列表
          </Link>
        </aside>
      </div>
    </Layout>
  );
}
