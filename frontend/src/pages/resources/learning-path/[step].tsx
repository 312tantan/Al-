import { useRouter } from 'next/router';
import Link from 'next/link';
import Layout from '@/components/Layout';
import Breadcrumb from '@/components/Breadcrumb';
import { learningSteps } from '@/data/teachingResources';

export default function LearningPathStep() {
  const router = useRouter();
  const { step } = router.query;
  const item = typeof step === 'string' ? learningSteps.find((s) => s.id === step) : undefined;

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
        <p className="text-gray-600 mb-4">未找到该阶段。</p>
        <Link href="/resources/learning-path" className="text-aqua-600 hover:underline">
          返回路径总览
        </Link>
      </Layout>
    );
  }

  return (
    <Layout>
      <Breadcrumb
        items={[
          { label: '首页', href: '/' },
          { label: '教学资源', href: '/resources' },
          { label: '推荐学习路径', href: '/resources/learning-path' },
          { label: `${item.step}. ${item.title}` },
        ]}
      />
      <div className="flex items-center gap-4 mb-6">
        <div className="w-14 h-14 rounded-full bg-gradient-to-br from-purple-500 to-blue-500 flex items-center justify-center text-white text-xl font-bold">
          {item.step}
        </div>
        <div>
          <h1 className="text-2xl font-bold text-gray-900">{item.title}</h1>
          <p className="text-gray-500 text-sm">{item.desc}</p>
        </div>
      </div>
      <p className="text-gray-700 mb-8 leading-relaxed">{item.detail}</p>

      <div className="grid md:grid-cols-3 gap-6">
        <div className="card">
          <h2 className="font-semibold text-gray-900 mb-3">里程碑</h2>
          <ul className="text-sm text-gray-700 space-y-2">
            {item.milestones.map((m) => (
              <li key={m}>✓ {m}</li>
            ))}
          </ul>
        </div>
        <div className="card">
          <h2 className="font-semibold text-gray-900 mb-3">课堂实践</h2>
          <ul className="text-sm text-gray-700 space-y-2 list-disc list-inside">
            {item.practice.map((p) => (
              <li key={p}>{p}</li>
            ))}
          </ul>
        </div>
        <div className="card bg-purple-50 border border-purple-100">
          <h2 className="font-semibold text-purple-900 mb-3">延伸阅读</h2>
          <ul className="text-sm text-purple-900 space-y-2">
            {item.resources.map((r) => (
              <li key={r}>· {r}</li>
            ))}
          </ul>
        </div>
      </div>

      <div className="flex justify-between mt-10">
        <Link href="/resources/learning-path" className="text-aqua-600 hover:underline text-sm">
          ← 返回路径总览
        </Link>
      </div>
    </Layout>
  );
}
