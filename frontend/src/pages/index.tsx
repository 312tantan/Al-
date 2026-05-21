import Layout from '@/components/Layout';
import Link from 'next/link';
import { ArrowRight, Fish, Brain, BookOpen, Target, Users } from 'lucide-react';
import { PLATFORM_BRAND, PLATFORM_DESCRIPTION, PLATFORM_TAGLINE } from '@/constants/platform';

export default function Home() {
  return (
    <Layout>
      {/* Hero Section */}
      <section className="text-center py-12">
        <h1 className="text-4xl md:text-5xl font-bold text-gray-900 mb-4">
          {PLATFORM_BRAND}
          <span className="text-aqua-600 block sm:inline sm:ml-2">{PLATFORM_TAGLINE}</span>
        </h1>
        <p className="text-xl text-gray-600 max-w-2xl mx-auto mb-8">{PLATFORM_DESCRIPTION}</p>
        <div className="flex flex-col sm:flex-row gap-4 justify-center">
          <Link href="/lab" className="btn-primary inline-flex items-center justify-center text-lg px-8 py-3">
            开始实训
            <ArrowRight className="w-5 h-5 ml-2" />
          </Link>
          <Link href="/cases" className="btn-secondary inline-flex items-center justify-center text-lg px-8 py-3">
            了解更多
          </Link>
        </div>
      </section>

      {/* Features */}
      <section className="py-12">
        <h2 className="text-2xl font-bold text-center text-gray-900 mb-8">平台核心功能</h2>
        <div className="grid md:grid-cols-3 gap-6">
          <div className="card hover:shadow-lg transition-shadow">
            <div className="w-12 h-12 bg-blue-100 rounded-lg flex items-center justify-center mb-4">
              <Fish className="w-6 h-6 text-blue-600" />
            </div>
            <h3 className="text-lg font-semibold text-gray-900 mb-2">智能鱼类识别</h3>
            <p className="text-gray-600">
              上传鱼类图片，AI自动识别鱼种，输出置信度与Top3候选结果，
              支持草鱼、鲢鱼、鳙鱼、青鱼、鲫鱼等常见淡水鱼识别。
            </p>
          </div>
          
          <div className="card hover:shadow-lg transition-shadow">
            <div className="w-12 h-12 bg-purple-100 rounded-lg flex items-center justify-center mb-4">
              <Brain className="w-6 h-6 text-purple-600" />
            </div>
            <h3 className="text-lg font-semibold text-gray-900 mb-2">AI智能问答</h3>
            <p className="text-gray-600">
              基于DeepSeek大模型，提供专业的水产养殖知识问答，
              结合识别结果自动生成养殖建议、疾病防治等教学内容。
            </p>
          </div>
          
          <div className="card hover:shadow-lg transition-shadow">
            <div className="w-12 h-12 bg-green-100 rounded-lg flex items-center justify-center mb-4">
              <BookOpen className="w-6 h-6 text-green-600" />
            </div>
            <h3 className="text-lg font-semibold text-gray-900 mb-2">教学闭环设计</h3>
            <p className="text-gray-600">
              从任务发布、实训操作、结果反馈到学习反思，
              构建完整的教学闭环，支持实验记录与报告生成。
            </p>
          </div>
        </div>
      </section>

      {/* Learning Objectives */}
      <section className="py-12 bg-white rounded-2xl">
        <div className="px-6">
          <h2 className="text-2xl font-bold text-center text-gray-900 mb-8">课程学习目标</h2>
          <div className="grid md:grid-cols-2 gap-8">
            <div>
              <h3 className="text-lg font-semibold text-aqua-700 mb-4 flex items-center">
                <Target className="w-5 h-5 mr-2" />
                知识目标
              </h3>
              <ul className="space-y-3 text-gray-600">
                <li className="flex items-start">
                  <span className="w-6 h-6 bg-aqua-100 rounded-full flex items-center justify-center text-aqua-700 text-sm mr-3 mt-0.5">1</span>
                  了解计算机视觉在水产养殖中的应用场景
                </li>
                <li className="flex items-start">
                  <span className="w-6 h-6 bg-aqua-100 rounded-full flex items-center justify-center text-aqua-700 text-sm mr-3 mt-0.5">2</span>
                  掌握常见淡水鱼类的形态特征与养殖要点
                </li>
                <li className="flex items-start">
                  <span className="w-6 h-6 bg-aqua-100 rounded-full flex items-center justify-center text-aqua-700 text-sm mr-3 mt-0.5">3</span>
                  理解大语言模型在专业领域的应用方法
                </li>
              </ul>
            </div>
            <div>
              <h3 className="text-lg font-semibold text-blue-700 mb-4 flex items-center">
                <Users className="w-5 h-5 mr-2" />
                能力目标
              </h3>
              <ul className="space-y-3 text-gray-600">
                <li className="flex items-start">
                  <span className="w-6 h-6 bg-blue-100 rounded-full flex items-center justify-center text-blue-700 text-sm mr-3 mt-0.5">1</span>
                  能够使用AI工具辅助水产养殖决策
                </li>
                <li className="flex items-start">
                  <span className="w-6 h-6 bg-blue-100 rounded-full flex items-center justify-center text-blue-700 text-sm mr-3 mt-0.5">2</span>
                  具备评估AI识别结果可靠性的能力
                </li>
                <li className="flex items-start">
                  <span className="w-6 h-6 bg-blue-100 rounded-full flex items-center justify-center text-blue-700 text-sm mr-3 mt-0.5">3</span>
                  培养跨学科思维与创新意识
                </li>
              </ul>
            </div>
          </div>
        </div>
      </section>

      {/* Industry Background */}
      <section className="py-12">
        <h2 className="text-2xl font-bold text-center text-gray-900 mb-8">行业背景</h2>
        <div className="grid md:grid-cols-4 gap-4">
          <div className="bg-gradient-to-br from-aqua-500 to-aqua-600 rounded-xl p-6 text-white">
            <div className="text-3xl font-bold mb-2">5000万+</div>
            <div className="text-aqua-100">年产量(吨)</div>
            <div className="text-sm mt-2 text-aqua-100">中国水产养殖产量世界第一</div>
          </div>
          <div className="bg-gradient-to-br from-blue-500 to-blue-600 rounded-xl p-6 text-white">
            <div className="text-3xl font-bold mb-2">30年</div>
            <div className="text-blue-100">连续领先</div>
            <div className="text-sm mt-2 text-blue-100">全球水产养殖领导地位</div>
          </div>
          <div className="bg-gradient-to-br from-purple-500 to-purple-600 rounded-xl p-6 text-white">
            <div className="text-3xl font-bold mb-2">智慧化</div>
            <div className="text-purple-100">发展趋势</div>
            <div className="text-sm mt-2 text-purple-100">AI赋能传统养殖转型升级</div>
          </div>
          <div className="bg-gradient-to-br from-green-500 to-green-600 rounded-xl p-6 text-white">
            <div className="text-3xl font-bold mb-2">人才需求</div>
            <div className="text-green-100">缺口巨大</div>
            <div className="text-sm mt-2 text-green-100">复合型智慧农业人才紧缺</div>
          </div>
        </div>
      </section>

      {/* CTA */}
      <section className="py-12 text-center">
        <div className="bg-gradient-to-r from-aqua-600 to-blue-600 rounded-2xl p-8 text-white">
          <h2 className="text-2xl font-bold mb-4">准备好开始学习了吗？</h2>
          <p className="text-aqua-100 mb-6">上传一张鱼类图片，体验AI识别与智能问答的魅力</p>
          <Link href="/lab" className="inline-flex items-center bg-white text-aqua-700 font-semibold px-8 py-3 rounded-lg hover:bg-aqua-50 transition-colors">
            进入AI实训
            <ArrowRight className="w-5 h-5 ml-2" />
          </Link>
        </div>
      </section>
    </Layout>
  );
}
