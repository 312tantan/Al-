import Link from 'next/link';
import Layout from '@/components/Layout';
import Breadcrumb from '@/components/Breadcrumb';
import { BarChart3, AlertTriangle, Cpu, Briefcase, ChevronRight } from 'lucide-react';
import { industryData } from '@/data/casesContent';

const topics = [
  {
    href: '/cases/industry/market',
    title: '产业规模',
    desc: '宏观数据与产业结构要点',
    icon: BarChart3,
    accent: 'text-white bg-gradient-to-br from-aqua-600 to-blue-600',
  },
  {
    href: '/cases/industry/pain-points',
    title: '行业痛点',
    desc: '痛点卡片与深层结构性问题',
    icon: AlertTriangle,
    accent: 'text-red-700 bg-red-50 border border-red-100',
  },
  {
    href: '/cases/industry/opportunities',
    title: 'AI 赋能机遇',
    desc: '场景图标与扩展机遇列表',
    icon: Cpu,
    accent: 'text-aqua-800 bg-aqua-50 border border-aqua-100',
  },
  {
    href: '/cases/industry/careers',
    title: '职业前景',
    desc: '岗位、薪资与能力备注',
    icon: Briefcase,
    accent: 'text-gray-800 bg-gray-50 border border-gray-200',
  },
];

export default function IndustryHub() {
  return (
    <Layout>
      <Breadcrumb items={[{ label: '首页', href: '/' }, { label: '案例视野', href: '/cases' }, { label: '产业意义' }]} />
      <div className="mb-8">
        <h1 className="text-2xl font-bold text-gray-900">产业意义</h1>
        <p className="text-gray-600 mt-1">二级专题导航 → 每个专题内含三级展开内容</p>
      </div>
      <div className="grid sm:grid-cols-2 gap-5">
        {topics.map((t) => {
          const Icon = t.icon;
          return (
            <Link
              key={t.href}
              href={t.href}
              className="card hover:shadow-lg transition-all flex items-start gap-4 group border border-transparent hover:border-aqua-100"
            >
              <div className={`w-12 h-12 rounded-xl flex items-center justify-center flex-shrink-0 ${t.accent}`}>
                <Icon className="w-6 h-6" />
              </div>
              <div className="flex-1 min-w-0">
                <h2 className="font-semibold text-gray-900 flex items-center gap-1 group-hover:text-aqua-700">
                  {t.title}
                  <ChevronRight className="w-4 h-4 opacity-0 group-hover:opacity-100" />
                </h2>
                <p className="text-sm text-gray-600 mt-2">{t.desc}</p>
              </div>
            </Link>
          );
        })}
      </div>
      <div className="mt-8 card bg-purple-50 border border-purple-100">
        <h3 className="font-semibold text-purple-900 mb-3">能力培养建议（贯穿各专题）</h3>
        <ul className="text-sm text-purple-900 space-y-2">
          {industryData.capabilityTips.map((line) => (
            <li key={line}>· {line}</li>
          ))}
        </ul>
      </div>
    </Layout>
  );
}
