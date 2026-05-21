import Link from 'next/link';
import Layout from '@/components/Layout';
import Breadcrumb from '@/components/Breadcrumb';
import { Building2, GraduationCap, TrendingUp, ChevronRight } from 'lucide-react';

const hubs = [
  {
    href: '/cases/enterprise',
    title: '企业案例',
    desc: '智慧渔业、视觉分拣、无人机巡检等产业化实践',
    icon: Building2,
    color: 'from-orange-500 to-amber-500',
  },
  {
    href: '/cases/academic',
    title: '学术成果',
    desc: '高校论文级方法、数据集与系统原型',
    icon: GraduationCap,
    color: 'from-purple-500 to-indigo-600',
  },
  {
    href: '/cases/industry',
    title: '产业意义',
    desc: '规模与痛点、AI 机遇、职业前景（含多级专题）',
    icon: TrendingUp,
    color: 'from-aqua-500 to-blue-600',
  },
];

export default function CasesHub() {
  return (
    <Layout>
      <Breadcrumb items={[{ label: '首页', href: '/' }, { label: '案例视野' }]} />
      <div className="mb-8">
        <h1 className="text-2xl font-bold text-gray-900">水产+AI案例视野</h1>
        <p className="text-gray-600 mt-1">先选择大类（二级），再在列表中进入案例详情（三级）</p>
      </div>
      <div className="grid md:grid-cols-3 gap-6">
        {hubs.map((h) => {
          const Icon = h.icon;
          return (
            <Link
              key={h.href}
              href={h.href}
              className="card hover:shadow-xl transition-all group overflow-hidden relative border-0"
            >
              <div className={`absolute inset-0 opacity-10 bg-gradient-to-br ${h.color}`} />
              <div className="relative">
                <div
                  className={`w-14 h-14 rounded-2xl bg-gradient-to-br ${h.color} flex items-center justify-center mb-4 shadow-lg`}
                >
                  <Icon className="w-7 h-7 text-white" />
                </div>
                <h2 className="text-xl font-bold text-gray-900 flex items-center gap-2 group-hover:text-aqua-700">
                  {h.title}
                  <ChevronRight className="w-5 h-5 opacity-0 group-hover:opacity-100 transition-opacity" />
                </h2>
                <p className="text-sm text-gray-600 mt-3 leading-relaxed">{h.desc}</p>
                <span className="inline-block mt-5 text-sm font-medium text-aqua-600">进入浏览 →</span>
              </div>
            </Link>
          );
        })}
      </div>
    </Layout>
  );
}
