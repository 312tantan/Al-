import { useRouter } from 'next/router';
import Link from 'next/link';
import Layout from '@/components/Layout';
import Breadcrumb from '@/components/Breadcrumb';
import { GraduationCap, ChevronRight } from 'lucide-react';
import { academicAchievements } from '@/data/casesContent';

export default function AcademicCaseDetail() {
  const router = useRouter();
  const { id } = router.query;
  const item = typeof id === 'string' ? academicAchievements.find((x) => x.id === id) : undefined;

  if (!router.isReady) {
    return (
      <Layout>
        <div className="text-gray-500 text-sm">加载中…</div>
      </Layout>
    );
  }

  if (!item) {
    return (
      <Layout>
        <p className="text-gray-600 mb-4">未找到该条目。</p>
        <Link href="/cases/academic" className="text-aqua-600 hover:underline">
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
          { label: '学术成果', href: '/cases/academic' },
          { label: item.title },
        ]}
      />
      <div className="flex items-start justify-between gap-4 mb-6">
        <div>
          <div className="flex flex-wrap gap-2 mb-2">
            <span className="bg-purple-100 text-purple-700 text-xs px-2 py-1 rounded">{item.institution}</span>
            <span className="text-xs text-gray-500">{item.publication}</span>
          </div>
          <h1 className="text-2xl font-bold text-gray-900">{item.title}</h1>
          <p className="text-sm text-gray-500 mt-2">作者：{item.authors}</p>
        </div>
        <GraduationCap className="w-10 h-10 text-gray-300 hidden sm:block" />
      </div>

      <p className="text-gray-700 mb-8">{item.description}</p>

      <div className="grid lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2 space-y-6">
          <div className="card">
            <h2 className="font-semibold text-gray-900 mb-3">方法路线（三级）</h2>
            <ul className="text-sm text-gray-700 space-y-2 list-disc list-inside">
              {item.methodology.map((m) => (
                <li key={m}>{m}</li>
              ))}
            </ul>
          </div>
          <div className="card">
            <h2 className="font-semibold text-gray-900 mb-3">主要结果</h2>
            <ul className="text-sm text-gray-700 space-y-2">
              {item.results.map((r) => (
                <li key={r}>· {r}</li>
              ))}
            </ul>
          </div>
          <div className="flex flex-wrap gap-2">
            {item.ai_technologies.map((tech) => (
              <span key={tech} className="text-xs bg-blue-100 text-blue-700 px-2 py-1 rounded">
                {tech}
              </span>
            ))}
          </div>
          <div className="bg-amber-50 rounded-xl p-4 border border-amber-100">
            <p className="text-sm text-amber-900">
              <strong>研究贡献：</strong>
              {item.contribution}
            </p>
          </div>
          <div className="flex gap-2 text-sm text-aqua-800">
            <ChevronRight className="w-4 h-4 mt-0.5 flex-shrink-0" />
            <p>
              <strong>学习思考：</strong>
              {item.learning_point}
            </p>
          </div>
        </div>
        <aside className="space-y-4">
          <div className="card bg-orange-50 border border-orange-100">
            <h3 className="font-semibold text-orange-900 mb-3">局限与争议</h3>
            <ul className="text-sm text-orange-900 space-y-2">
              {item.limitations.map((l) => (
                <li key={l}>· {l}</li>
              ))}
            </ul>
          </div>
          <div className="card">
            <h3 className="font-semibold text-gray-900 mb-3">延伸阅读</h3>
            <ul className="text-sm text-gray-600 space-y-2">
              {item.furtherReading.map((f) => (
                <li key={f}>· {f}</li>
              ))}
            </ul>
          </div>
          <Link href="/cases/academic" className="block text-center text-sm text-aqua-600 hover:underline py-2">
            ← 返回学术列表
          </Link>
        </aside>
      </div>
    </Layout>
  );
}
