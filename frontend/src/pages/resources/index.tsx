import Link from 'next/link';
import Layout from '@/components/Layout';
import Breadcrumb from '@/components/Breadcrumb';
import {
  BookOpen,
  ClipboardList,
  Database,
  ExternalLink,
  FileText,
  ChevronRight,
} from 'lucide-react';
import {
  experiments,
  datasets,
  learningSteps,
  references,
  assessmentDimensions,
} from '@/data/teachingResources';

const sections = [
  {
    href: '/resources/experiments',
    title: '实验指导书',
    desc: `${experiments.length} 个实验讲义，含步骤、思考题与材料清单`,
    icon: ClipboardList,
    color: 'text-aqua-600',
    bg: 'bg-aqua-50',
  },
  {
    href: '/resources/datasets',
    title: '数据集说明',
    desc: `${datasets.length} 份数据集字段、格式与使用说明`,
    icon: Database,
    color: 'text-blue-600',
    bg: 'bg-blue-50',
  },
  {
    href: '/resources/learning-path',
    title: '推荐学习路径',
    desc: `${learningSteps.length} 个阶段：里程碑、练习与延伸阅读`,
    icon: BookOpen,
    color: 'text-purple-600',
    bg: 'bg-purple-50',
  },
  {
    href: '/resources/references',
    title: '参考资料',
    desc: `${references.length} 条外链与精读摘要`,
    icon: ExternalLink,
    color: 'text-green-600',
    bg: 'bg-green-50',
  },
  {
    href: '/resources/assessment',
    title: '考核评分标准',
    desc: `${assessmentDimensions.length} 个维度总览，可进入分级细则`,
    icon: FileText,
    color: 'text-orange-600',
    bg: 'bg-orange-50',
  },
];

export default function ResourcesHub() {
  return (
    <Layout>
      <Breadcrumb items={[{ label: '首页', href: '/' }, { label: '教学资源' }]} />
      <div className="mb-8">
        <h1 className="text-2xl font-bold text-gray-900">教学资源</h1>
        <p className="text-gray-600 mt-1">按模块进入二级、三级详情页：实验步骤、数据集字段、学习路径阶段与评分量规</p>
      </div>

      <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-5">
        {sections.map((s) => {
          const Icon = s.icon;
          return (
            <Link
              key={s.href}
              href={s.href}
              className="card hover:shadow-lg transition-all group flex flex-col h-full border border-transparent hover:border-aqua-100"
            >
              <div className={`w-12 h-12 rounded-xl ${s.bg} flex items-center justify-center mb-4`}>
                <Icon className={`w-6 h-6 ${s.color}`} />
              </div>
              <h2 className="text-lg font-semibold text-gray-900 group-hover:text-aqua-700 transition-colors flex items-center gap-1">
                {s.title}
                <ChevronRight className="w-4 h-4 opacity-0 group-hover:opacity-100 transition-opacity" />
              </h2>
              <p className="text-sm text-gray-600 mt-2 flex-1">{s.desc}</p>
              <span className="text-xs text-aqua-600 font-medium mt-4">进入浏览</span>
            </Link>
          );
        })}
      </div>
    </Layout>
  );
}
