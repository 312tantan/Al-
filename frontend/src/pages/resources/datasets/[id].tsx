import { useRouter } from 'next/router';
import Link from 'next/link';
import Layout from '@/components/Layout';
import Breadcrumb from '@/components/Breadcrumb';
import { datasets } from '@/data/teachingResources';

export default function DatasetDetail() {
  const router = useRouter();
  const { id } = router.query;
  const ds = typeof id === 'string' ? datasets.find((d) => d.id === id) : undefined;

  if (!router.isReady) {
    return (
      <Layout>
        <div className="text-gray-500 text-sm">加载中…</div>
      </Layout>
    );
  }

  if (!ds) {
    return (
      <Layout>
        <p className="text-gray-600 mb-4">未找到该数据集。</p>
        <Link href="/resources/datasets" className="text-aqua-600 hover:underline">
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
          { label: '教学资源', href: '/resources' },
          { label: '数据集说明', href: '/resources/datasets' },
          { label: ds.name },
        ]}
      />
      <h1 className="text-2xl font-bold text-gray-900 mb-2">{ds.name}</h1>
      <p className="text-gray-600 mb-6">{ds.description}</p>

      <div className="grid md:grid-cols-2 gap-6">
        <div className="card">
          <h2 className="font-semibold text-gray-900 mb-3">元信息</h2>
          <dl className="text-sm space-y-2 text-gray-700">
            <div>
              <dt className="font-medium text-gray-500">规模</dt>
              <dd>{ds.size}</dd>
            </div>
            <div>
              <dt className="font-medium text-gray-500">来源</dt>
              <dd>{ds.source}</dd>
            </div>
            <div>
              <dt className="font-medium text-gray-500">推荐用途</dt>
              <dd>{ds.usage}</dd>
            </div>
          </dl>
        </div>
        <div className="card">
          <h2 className="font-semibold text-gray-900 mb-3">存储与格式</h2>
          <ul className="text-sm text-gray-700 list-disc list-inside space-y-1">
            {ds.format.map((f) => (
              <li key={f}>{f}</li>
            ))}
          </ul>
        </div>
      </div>

      <div className="card mt-6">
        <h2 className="font-semibold text-gray-900 mb-3">字段说明（三级）</h2>
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="bg-gray-50 text-left">
                <th className="px-4 py-2 rounded-tl-lg">字段</th>
                <th className="px-4 py-2 rounded-tr-lg">说明</th>
              </tr>
            </thead>
            <tbody className="divide-y">
              {ds.fields.map((f) => (
                <tr key={f.name}>
                  <td className="px-4 py-3 font-mono text-gray-900">{f.name}</td>
                  <td className="px-4 py-3 text-gray-600">{f.desc}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      <div className="card mt-6 bg-blue-50 border border-blue-100">
        <h2 className="font-semibold text-blue-900 mb-2">教学备注</h2>
        <ul className="text-sm text-blue-900 space-y-1">
          {ds.notes.map((n) => (
            <li key={n}>· {n}</li>
          ))}
        </ul>
      </div>

      <Link href="/resources/datasets" className="inline-block mt-6 text-aqua-600 hover:underline text-sm">
        ← 返回数据集列表
      </Link>
    </Layout>
  );
}
