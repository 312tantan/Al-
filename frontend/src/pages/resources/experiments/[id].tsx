import { useRouter } from 'next/router';
import Link from 'next/link';
import Layout from '@/components/Layout';
import Breadcrumb from '@/components/Breadcrumb';
import { FileText, Clock, ClipboardCheck, AlertTriangle, BookMarked } from 'lucide-react';
import { experiments } from '@/data/teachingResources';

export default function ExperimentDetail() {
  const router = useRouter();
  const { id } = router.query;
  const doc = typeof id === 'string' ? experiments.find((e) => e.id === id) : undefined;

  if (!router.isReady) {
    return (
      <Layout>
        <div className="text-gray-500 text-sm">加载中…</div>
      </Layout>
    );
  }

  if (!doc) {
    return (
      <Layout>
        <Breadcrumb
          items={[
            { label: '首页', href: '/' },
            { label: '教学资源', href: '/resources' },
            { label: '实验指导书', href: '/resources/experiments' },
            { label: '未找到' },
          ]}
        />
        <p className="text-gray-600 mb-4">未找到该实验。</p>
        <Link href="/resources/experiments" className="text-aqua-600 hover:underline">
          返回实验列表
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
          { label: '实验指导书', href: '/resources/experiments' },
          { label: doc.title },
        ]}
      />
      <div className="flex items-start justify-between gap-4 mb-6">
        <div>
          <span className="bg-aqua-100 text-aqua-700 text-xs px-2 py-1 rounded font-medium">{doc.duration}</span>
          <h1 className="text-2xl font-bold text-gray-900 mt-3">{doc.title}</h1>
          <p className="text-gray-600 mt-2">{doc.description}</p>
        </div>
        <FileText className="w-10 h-10 text-gray-300 flex-shrink-0 hidden sm:block" />
      </div>

      <div className="grid lg:grid-cols-3 gap-6">
        <section className="lg:col-span-2 space-y-6">
          <div className="card">
            <h2 className="font-semibold text-gray-900 mb-3">学习目标</h2>
            <ul className="list-disc list-inside text-sm text-gray-700 space-y-1">
              {doc.objectives.map((o) => (
                <li key={o}>{o}</li>
              ))}
            </ul>
          </div>

          {doc.prerequisites && doc.prerequisites.length > 0 && (
            <div className="card border border-blue-100 bg-blue-50/60">
              <h2 className="font-semibold text-blue-900 mb-3 flex items-center gap-2">
                <BookMarked className="w-4 h-4" />
                课前准备
              </h2>
              <ul className="text-sm text-blue-950 space-y-2">
                {doc.prerequisites.map((p) => (
                  <li key={p}>· {p}</li>
                ))}
              </ul>
            </div>
          )}

          {doc.safetyNotes && doc.safetyNotes.length > 0 && (
            <div className="card border border-red-100 bg-red-50/70">
              <h2 className="font-semibold text-red-900 mb-3 flex items-center gap-2">
                <AlertTriangle className="w-4 h-4 flex-shrink-0" />
                安全、伦理与课堂纪律
              </h2>
              <ul className="text-sm text-red-900 space-y-2">
                {doc.safetyNotes.map((s) => (
                  <li key={s}>· {s}</li>
                ))}
              </ul>
            </div>
          )}

          <div className="card">
            <h2 className="font-semibold text-gray-900 mb-3">教学大纲（段落脉络）</h2>
            <ol className="list-decimal list-inside text-sm text-gray-700 space-y-2">
              {doc.outline.map((line) => (
                <li key={line}>{line}</li>
              ))}
            </ol>
          </div>

          <div className="card bg-gray-50 border border-gray-100">
            <h2 className="font-semibold text-gray-900 mb-3">实验主线（摘要）</h2>
            <div className="space-y-3">
              {doc.procedure.map((p) => (
                <div key={p.step}>
                  <p className="text-xs font-bold text-gray-600 uppercase tracking-wide">{p.step}</p>
                  <p className="text-sm text-gray-700 mt-0.5">{p.content}</p>
                </div>
              ))}
            </div>
          </div>

          <div>
            <h2 className="text-xl font-semibold text-gray-900 mb-4 flex items-center gap-2">
              <Clock className="w-5 h-5 text-aqua-600" />
              可操作实验步骤（按课时拆分）
            </h2>
            <p className="text-sm text-gray-500 mb-4">
              下列内容为可直接布置给学生的「动手顺序」，含建议耗时、课堂记录与教师抽检口令。
            </p>
            <div className="space-y-5">
              {doc.labPhases.map((phase, idx) => (
                <div key={phase.title} className="card border-l-4 border-l-aqua-500 shadow-sm">
                  <div className="flex flex-wrap items-center gap-2 mb-3">
                    <span className="text-xs font-bold bg-aqua-100 text-aqua-800 px-2 py-0.5 rounded">
                      阶段 {idx + 1}
                    </span>
                    <span className="text-xs bg-gray-100 text-gray-700 px-2 py-0.5 rounded flex items-center gap-1">
                      <Clock className="w-3 h-3" />
                      约 {phase.minutes} 分钟
                    </span>
                    <h3 className="font-semibold text-gray-900 text-lg">{phase.title}</h3>
                  </div>
                  <ol className="list-decimal list-outside ml-5 text-sm text-gray-800 space-y-2 mb-4">
                    {phase.steps.map((st, si) => (
                      <li key={si} className="pl-1 leading-relaxed">
                        {st}
                      </li>
                    ))}
                  </ol>
                  <div className="grid md:grid-cols-2 gap-3 text-sm">
                    {phase.record && (
                      <div className="rounded-lg bg-amber-50 border border-amber-100 px-3 py-2">
                        <p className="text-xs font-semibold text-amber-900 mb-1">学生记录（必填/抽查）</p>
                        <p className="text-amber-900/95">{phase.record}</p>
                      </div>
                    )}
                    {phase.checkpoint && (
                      <div className="rounded-lg bg-purple-50 border border-purple-100 px-3 py-2">
                        <p className="text-xs font-semibold text-purple-900 mb-1">教师验收</p>
                        <p className="text-purple-900/95">{phase.checkpoint}</p>
                      </div>
                    )}
                  </div>
                </div>
              ))}
            </div>
          </div>

          <div className="card bg-amber-50 border border-amber-100">
            <h2 className="font-semibold text-amber-900 mb-3">课堂讨论 / 思考题</h2>
            <ul className="space-y-2 text-sm text-amber-950">
              {doc.discussion.map((q, i) => (
                <li key={q}>
                  <span className="font-medium text-amber-800">{i + 1}. </span>
                  {q}
                </li>
              ))}
            </ul>
          </div>

          {doc.optionalStretch && doc.optionalStretch.length > 0 && (
            <div className="card border border-dashed border-gray-300 bg-white">
              <h2 className="font-semibold text-gray-900 mb-2">拓展任务（选做）</h2>
              <ul className="text-sm text-gray-600 space-y-1">
                {doc.optionalStretch.map((x) => (
                  <li key={x}>· {x}</li>
                ))}
              </ul>
            </div>
          )}
        </section>

        <aside className="space-y-4">
          <div className="card">
            <h3 className="font-semibold text-gray-900 mb-2 flex items-center gap-2">
              <ClipboardCheck className="w-4 h-4 text-aqua-600" />
              材料与工具
            </h3>
            <ul className="text-sm text-gray-600 space-y-2">
              {doc.materials.map((m) => (
                <li key={m}>· {m}</li>
              ))}
            </ul>
          </div>

          {doc.deliverables && doc.deliverables.length > 0 && (
            <div className="card bg-green-50 border border-green-100">
              <h3 className="font-semibold text-green-900 mb-2">本实验交付物</h3>
              <ul className="text-sm text-green-900 space-y-2">
                {doc.deliverables.map((d) => (
                  <li key={d}>□ {d}</li>
                ))}
              </ul>
            </div>
          )}

          {doc.submissionChecklist && doc.submissionChecklist.length > 0 && (
            <div className="card border border-orange-200 bg-orange-50/80">
              <h3 className="font-semibold text-orange-900 mb-2 text-sm" id="submission-checklist">
                提交核对（组长）
              </h3>
              <ul className="text-xs text-orange-950 space-y-2">
                {doc.submissionChecklist.map((c) => (
                  <li key={c}>☑ {c}</li>
                ))}
              </ul>
            </div>
          )}

          <Link href="/resources/experiments" className="block text-center text-sm text-aqua-600 hover:underline py-2">
            ← 返回实验列表
          </Link>
          <Link
            href="/lab"
            className="block card text-center text-sm font-medium text-white bg-gradient-to-r from-aqua-600 to-blue-600 hover:opacity-95 py-3 rounded-xl"
          >
            前往 AI 实训
          </Link>
        </aside>
      </div>
    </Layout>
  );
}
