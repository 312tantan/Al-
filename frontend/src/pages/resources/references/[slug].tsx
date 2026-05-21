import { useRouter } from 'next/router';
import Link from 'next/link';
import Layout from '@/components/Layout';
import Breadcrumb from '@/components/Breadcrumb';
import { ExternalLink } from 'lucide-react';
import { references } from '@/data/teachingResources';

export default function ReferenceDetail() {
  const router = useRouter();
  const { slug } = router.query;
  const ref = typeof slug === 'string' ? references.find((r) => r.slug === slug) : undefined;

  if (!router.isReady) {
    return (
      <Layout>
        <div className="text-gray-500 text-sm">加载中…</div>
      </Layout>
    );
  }

  if (!ref) {
    return (
      <Layout>
        <p className="text-gray-600 mb-4">未找到该资料。</p>
        <Link href="/resources/references" className="text-aqua-600 hover:underline">
          返回列表
        </Link>
      </Layout>
    );
  }

  const external = ref.url !== '#';

  return (
    <Layout>
      <Breadcrumb
        items={[
          { label: '首页', href: '/' },
          { label: '教学资源', href: '/resources' },
          { label: '参考资料', href: '/resources/references' },
          { label: ref.title },
        ]}
      />
      <div className="flex flex-wrap items-start justify-between gap-4 mb-6">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">{ref.title}</h1>
          <p className="text-gray-500 text-sm mt-1">{ref.description}</p>
        </div>
        {external ? (
          <a
            href={ref.url}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-aqua-600 text-white text-sm font-medium hover:bg-aqua-700"
          >
            打开原链接
            <ExternalLink className="w-4 h-4" />
          </a>
        ) : (
          <span className="text-xs bg-gray-200 text-gray-600 px-3 py-2 rounded-lg">教材链接即将上线</span>
        )}
      </div>

      <div className="card mb-6">
        <h2 className="font-semibold text-gray-900 mb-3">摘要（三级）</h2>
        <p className="text-gray-700 text-sm leading-relaxed">{ref.summary}</p>
      </div>

      <div className="grid md:grid-cols-2 gap-6">
        <div className="card">
          <h2 className="font-semibold text-gray-900 mb-3">精读要点</h2>
          <ul className="text-sm text-gray-700 space-y-2">
            {ref.keyPoints.map((k) => (
              <li key={k}>· {k}</li>
            ))}
          </ul>
        </div>
        <div className="card bg-green-50 border border-green-100">
          <h2 className="font-semibold text-green-900 mb-3">关联教学环节</h2>
          <ul className="text-sm text-green-900 space-y-2">
            {ref.relatedTopics.map((t) => (
              <li key={t}>· {t}</li>
            ))}
          </ul>
        </div>
      </div>

      <Link href="/resources/references" className="inline-block mt-8 text-aqua-600 hover:underline text-sm">
        ← 返回参考资料列表
      </Link>
    </Layout>
  );
}
