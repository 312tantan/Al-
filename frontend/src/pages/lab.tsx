import { useState, useRef, useEffect } from 'react';
import { useRouter } from 'next/router';
import Link from 'next/link';
import Layout from '@/components/Layout';
import {
  Upload,
  Send,
  Fish,
  Loader2,
  ImageIcon,
  X,
  RefreshCw,
  FileText,
  Save,
  Download,
  Copy,
  ClipboardList,
  SendHorizontal,
  CheckCircle2,
} from 'lucide-react';
import clsx from 'clsx';
import { useAuth } from '@/contexts/AuthContext';
import { apiFetch } from '@/lib/auth';

interface DetectionResult {
  success: boolean;
  record_id?: string;
  top1: {
    fish_id: string;
    name_cn: string;
    name_en: string;
    confidence: number;
  };
  top3: Array<{
    fish_id: string;
    name_cn: string;
    name_en: string;
    confidence: number;
  }>;
  fish_details: {
    name_cn: string;
    name_en: string;
    scientific_name: string;
    description: string;
    habitat: string;
    diet: string;
    temperature: string;
    diseases: string[];
    farming_tips: string;
  };
}

interface ChatMessage {
  role: 'user' | 'assistant';
  content: string;
}

export default function Lab() {
  const router = useRouter();
  const { user, loading: authLoading } = useAuth();
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);
  const [isDetecting, setIsDetecting] = useState(false);
  const [detectionResult, setDetectionResult] = useState<DetectionResult | null>(null);
  const [currentRecordId, setCurrentRecordId] = useState<string | null>(null);
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [inputMessage, setInputMessage] = useState('');
  const [isChatting, setIsChatting] = useState(false);
  const [isDragOver, setIsDragOver] = useState(false);
  const [reportContent, setReportContent] = useState('');
  const [isReportLoading, setIsReportLoading] = useState(false);
  const [isReportSaving, setIsReportSaving] = useState(false);
  const [isReportSubmitting, setIsReportSubmitting] = useState(false);
  const [reportStatus, setReportStatus] = useState('');
  const [reportSubmitState, setReportSubmitState] = useState<
    'none' | 'draft' | 'submitted'
  >('none');
  
  const fileInputRef = useRef<HTMLInputElement>(null);
  const chatEndRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (authLoading) return;
    if (!user) {
      router.replace('/login?redirect=/lab');
    }
  }, [user, authLoading, router]);

  useEffect(() => {
    chatEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  useEffect(() => {
    if (!currentRecordId) {
      setReportContent('');
      setReportStatus('');
      setReportSubmitState('none');
      return;
    }
    let cancelled = false;
    (async () => {
      try {
        const res = await apiFetch(`/api/records/${currentRecordId}/report`);
        if (!res.ok || cancelled) return;
        const data = await res.json();
        if (data.content) setReportContent(data.content);
        if (data.report_status) {
          setReportSubmitState(data.report_status as 'none' | 'draft' | 'submitted');
        }
      } catch {
        /* ignore */
      }
    })();
    return () => {
      cancelled = true;
    };
  }, [currentRecordId]);

  if (authLoading || !user) {
    return (
      <Layout>
        <div className="flex justify-center py-24">
          <Loader2 className="w-8 h-8 animate-spin text-aqua-600" />
        </div>
      </Layout>
    );
  }

  const handleFileSelect = (file: File) => {
    if (!file.type.startsWith('image/')) {
      alert('请选择图片文件');
      return;
    }
    setSelectedFile(file);
    setPreviewUrl(URL.createObjectURL(file));
    setDetectionResult(null);
    setCurrentRecordId(null);
    setMessages([]);
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragOver(false);
    const file = e.dataTransfer.files[0];
    if (file) handleFileSelect(file);
  };

  const handleDetect = async () => {
    if (!selectedFile) return;
    
    setIsDetecting(true);
    try {
      const formData = new FormData();
      formData.append('file', selectedFile);
      
      const response = await apiFetch('/api/detect', {
        method: 'POST',
        body: formData,
      });
      
      const result = await response.json();
      if (response.status === 401) {
        router.replace('/login?redirect=/lab');
        return;
      }
      setDetectionResult(result);
      
      if (result.success) {
        if (result.record_id) setCurrentRecordId(result.record_id);
        const welcomeMessage: ChatMessage = {
          role: 'assistant',
          content: `识别完成！这是一条**${result.top1.name_cn}**（${result.top1.name_en}），置信度${(result.top1.confidence * 100).toFixed(1)}%。\n\n${result.fish_details.description}\n\n你可以问我：\n**养殖与水产生物：**例如适宜环境、投喂与水质、常见疾病与防控等。\n**计算机视觉 / AI：**例如图像分类流程、CNN 与卷积、迁移学习与微调、数据增强、准确率与 Top-K、置信度含义、训练与推理区别等（可与本识别 Demo 结合讨论）。`
        };
        setMessages([welcomeMessage]);
      }
    } catch (error) {
      console.error('Detection failed:', error);
      alert('识别失败，请重试');
    } finally {
      setIsDetecting(false);
    }
  };

  const handleSendMessage = async () => {
    if (!inputMessage.trim() || isChatting) return;
    
    const userMessage: ChatMessage = { role: 'user', content: inputMessage };
    setMessages(prev => [...prev, userMessage]);
    setInputMessage('');
    setIsChatting(true);
    
    try {
      const response = await apiFetch('/api/chat', {
        method: 'POST',
        body: JSON.stringify({
          messages: [...messages, userMessage].map(m => ({
            role: m.role,
            content: m.content
          })),
          fish_info: detectionResult?.fish_details || null,
          provider: 'deepseek',
          assistant_mode: 'lab',
          record_id: currentRecordId,
        }),
      });
      
      if (response.status === 401) {
        router.replace('/login?redirect=/lab');
        return;
      }
      
      const result = await response.json();
      
      if (result.success) {
        setMessages(prev => [...prev, {
          role: 'assistant',
          content: result.content
        }]);
      } else {
        const detail = typeof result.error === 'string' && result.error.trim()
          ? result.error.trim()
          : '';
        setMessages(prev => [...prev, {
          role: 'assistant',
          content: detail
            ? `暂时无法获取模型回复。\n\n${detail}`
            : '暂时无法获取模型回复，请稍后重试或检查后端日志。'
        }]);
      }
    } catch (error) {
      console.error('Chat failed:', error);
      setMessages(prev => [...prev, {
        role: 'assistant',
        content: '网络连接失败，请检查后端服务是否启动。'
      }]);
    } finally {
      setIsChatting(false);
    }
  };

  const handleGenerateReportTemplate = async () => {
    setIsReportLoading(true);
    setReportStatus('');
    try {
      const res = await apiFetch('/api/report', {
        method: 'POST',
        body: JSON.stringify({ record_id: currentRecordId }),
      });
      const data = await res.json();
      if (data.success && data.report) {
        setReportContent(data.report);
        setReportStatus('已根据识别结果生成报告模板，请补充「学习收获」等内容后保存。');
      }
    } catch {
      setReportStatus('生成模板失败，请稍后重试。');
    } finally {
      setIsReportLoading(false);
    }
  };

  const handleSaveReport = async () => {
    if (!currentRecordId) {
      alert('请先完成一次图片识别，再保存实验报告。');
      return;
    }
    setIsReportSaving(true);
    setReportStatus('');
    try {
      const res = await apiFetch(`/api/records/${currentRecordId}/report`, {
        method: 'PUT',
        body: JSON.stringify({ content: reportContent }),
      });
      const data = await res.json();
      if (res.ok && data.success) {
        setReportStatus('实验报告已保存，可在「我的记录」中查看。');
      } else {
        setReportStatus(typeof data.detail === 'string' ? data.detail : '保存失败');
      }
    } catch {
      setReportStatus('保存失败，请检查网络与后端服务。');
    } finally {
      setIsReportSaving(false);
    }
  };

  const handleDownloadReport = () => {
    const blob = new Blob([reportContent || ''], { type: 'text/markdown;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `渔科智教实训报告_${currentRecordId || 'draft'}.md`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const handleCopyReport = async () => {
    try {
      await navigator.clipboard.writeText(reportContent);
      setReportStatus('已复制到剪贴板');
    } catch {
      setReportStatus('复制失败，请手动选择文本复制');
    }
  };

  const handleClear = () => {
    setSelectedFile(null);
    setPreviewUrl(null);
    setDetectionResult(null);
    setCurrentRecordId(null);
    setMessages([]);
    setReportContent('');
    setReportStatus('');
  };

  return (
    <Layout>
      <div className="mb-6">
        <h1 className="text-2xl font-bold text-gray-900">AI实训中心</h1>
        <p className="text-gray-600 mt-1">
          上传鱼类图片进行识别；可与助手讨论<strong className="font-medium text-gray-800">养殖实务</strong>
          ，也可提问<strong className="font-medium text-gray-800">计算机视觉与人工智能</strong>相关内容。
        </p>
      </div>

      {user.role === 'teacher' && (
        <div className="mb-6 flex flex-wrap items-center justify-between gap-3 rounded-xl border border-violet-200 bg-violet-50 px-4 py-3">
          <p className="text-sm text-violet-900">
            <span className="font-semibold">教师模式：</span>
            查看全班学生的识别与实验报告，请进入「学生实验」页面。
          </p>
          <Link
            href="/records"
            className="inline-flex items-center text-sm font-medium text-white bg-violet-600 hover:bg-violet-700 px-4 py-2 rounded-lg"
          >
            <ClipboardList className="w-4 h-4 mr-1.5" />
            学生实验查看
          </Link>
        </div>
      )}

      <div className="grid lg:grid-cols-3 gap-6">
        {/* Left: Upload Area */}
        <div className="lg:col-span-1 space-y-4">
          <div className="card">
            <h2 className="text-lg font-semibold text-gray-900 mb-4 flex items-center">
              <Upload className="w-5 h-5 mr-2 text-aqua-600" />
              图片上传
            </h2>
            
            {!previewUrl ? (
              <div
                className={clsx(
                  'upload-zone cursor-pointer',
                  isDragOver && 'drag-over'
                )}
                onClick={() => fileInputRef.current?.click()}
                onDragOver={(e) => { e.preventDefault(); setIsDragOver(true); }}
                onDragLeave={() => setIsDragOver(false)}
                onDrop={handleDrop}
              >
                <ImageIcon className="w-12 h-12 text-gray-400 mx-auto mb-4" />
                <p className="text-gray-600 mb-2">点击或拖拽上传图片</p>
                <p className="text-sm text-gray-400">支持 JPG、PNG、WEBP 格式</p>
                <input
                  ref={fileInputRef}
                  type="file"
                  accept="image/*"
                  className="hidden"
                  onChange={(e) => e.target.files?.[0] && handleFileSelect(e.target.files[0])}
                />
              </div>
            ) : (
              <div className="relative">
                <img
                  src={previewUrl}
                  alt="Preview"
                  className="w-full h-48 object-cover rounded-lg"
                />
                <button
                  onClick={handleClear}
                  className="absolute top-2 right-2 p-1 bg-red-500 text-white rounded-full hover:bg-red-600"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>
            )}
            
            {previewUrl && (
              <button
                onClick={handleDetect}
                disabled={isDetecting}
                className="w-full btn-primary mt-4 flex items-center justify-center"
              >
                {isDetecting ? (
                  <>
                    <Loader2 className="w-5 h-5 mr-2 animate-spin" />
                    识别中...
                  </>
                ) : (
                  <>
                    <Fish className="w-5 h-5 mr-2" />
                    开始识别
                  </>
                )}
              </button>
            )}
          </div>

          {/* Detection Result */}
          {detectionResult?.success && (
            <div className="card">
              <h2 className="text-lg font-semibold text-gray-900 mb-4">识别结果</h2>
              
              <div className="bg-aqua-50 rounded-lg p-4 mb-4">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-2xl font-bold text-aqua-700">
                      {detectionResult.top1.name_cn}
                    </p>
                    <p className="text-sm text-aqua-600">
                      {detectionResult.top1.name_en}
                    </p>
                  </div>
                  <div className="text-right">
                    <p className="text-3xl font-bold text-aqua-700">
                      {(detectionResult.top1.confidence * 100).toFixed(1)}%
                    </p>
                    <p className="text-xs text-aqua-600">置信度</p>
                  </div>
                </div>
              </div>

              <div className="space-y-2">
                <p className="text-sm font-medium text-gray-700">Top 3 候选：</p>
                {detectionResult.top3.map((item, index) => (
                  <div
                    key={item.fish_id}
                    className="flex items-center justify-between text-sm p-2 bg-gray-50 rounded"
                  >
                    <span className="flex items-center">
                      <span className="w-5 h-5 bg-gray-200 rounded-full flex items-center justify-center text-xs mr-2">
                        {index + 1}
                      </span>
                      {item.name_cn}
                    </span>
                    <span className="text-gray-500">
                      {(item.confidence * 100).toFixed(1)}%
                    </span>
                  </div>
                ))}
              </div>

              <div className="mt-4 pt-4 border-t">
                <p className="text-sm text-gray-600">
                  <strong>学名：</strong>{detectionResult.fish_details.scientific_name}
                </p>
                <p className="text-sm text-gray-600 mt-1">
                  <strong>适宜水温：</strong>{detectionResult.fish_details.temperature}
                </p>
              </div>
            </div>
          )}
        </div>

        {/* Right: Chat Window */}
        <div className="lg:col-span-2">
          <div className="card h-[600px] flex flex-col">
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-lg font-semibold text-gray-900 flex items-center">
                <span className="w-3 h-3 bg-green-500 rounded-full mr-2 animate-pulse"></span>
                AI实训助手
              </h2>
              <div className="flex items-center space-x-2">
                <span className="text-xs text-gray-500 bg-gray-100 px-2 py-1 rounded">
                  DeepSeek
                </span>
                {messages.length > 0 && (
                  <button
                    onClick={() => setMessages([])}
                    className="p-1 hover:bg-gray-100 rounded"
                    title="清空对话"
                  >
                    <RefreshCw className="w-4 h-4 text-gray-500" />
                  </button>
                )}
              </div>
            </div>

            {/* Chat Messages */}
            <div className="flex-1 overflow-y-auto space-y-4 mb-4">
              {messages.length === 0 ? (
                <div className="h-full flex items-center justify-center text-center">
                  <div>
                    <Fish className="w-16 h-16 text-gray-300 mx-auto mb-4" />
                    <p className="text-gray-500 mb-2">上传图片并识别后，助手将结合结果讲解</p>
                    <p className="text-sm text-gray-400">
                      未识别时也可直接提问：水产养殖，或 CV / AI（如 CNN、迁移学习、评测指标等）
                    </p>
                  </div>
                </div>
              ) : (
                messages.map((msg, index) => (
                  <div
                    key={index}
                    className={clsx(
                      'chat-message flex',
                      msg.role === 'user' ? 'justify-end' : 'justify-start'
                    )}
                  >
                    <div
                      className={clsx(
                        'max-w-[80%] rounded-2xl px-4 py-3',
                        msg.role === 'user'
                          ? 'bg-aqua-600 text-white rounded-br-md'
                          : 'bg-gray-100 text-gray-800 rounded-bl-md'
                      )}
                    >
                      <div className="text-sm whitespace-pre-wrap">
                        {msg.content.split('**').map((part, i) => 
                          i % 2 === 1 ? <strong key={i}>{part}</strong> : part
                        )}
                      </div>
                    </div>
                  </div>
                ))
              )}
              {isChatting && (
                <div className="flex justify-start">
                  <div className="bg-gray-100 rounded-2xl rounded-bl-md px-4 py-3">
                    <Loader2 className="w-5 h-5 animate-spin text-aqua-600" />
                  </div>
                </div>
              )}
              <div ref={chatEndRef} />
            </div>

            {/* Chat Input */}
            <div className="border-t pt-4">
              <div className="flex space-x-2">
                <input
                  type="text"
                  value={inputMessage}
                  onChange={(e) => setInputMessage(e.target.value)}
                  onKeyPress={(e) => e.key === 'Enter' && handleSendMessage()}
                  placeholder="养殖或 CV/AI 问题，例如：适宜水温 / 什么是迁移学习与微调？"
                  className="input-field flex-1"
                  disabled={isChatting}
                />
                <button
                  onClick={handleSendMessage}
                  disabled={!inputMessage.trim() || isChatting}
                  className="btn-primary px-4 disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  <Send className="w-5 h-5" />
                </button>
              </div>
              <div className="flex flex-wrap gap-2 mt-3">
                {[
                  '这种鱼的养殖要点？',
                  '常见疾病有哪些？',
                  '图像分类的基本流程？',
                  'CNN 里卷积层在做什么？',
                  '什么是迁移学习和微调？',
                  'Top-K 和置信度怎么理解？',
                ].map((suggestion) => (
                  <button
                    key={suggestion}
                    onClick={() => setInputMessage(suggestion)}
                    className="text-xs bg-gray-100 hover:bg-gray-200 text-gray-600 px-3 py-1 rounded-full transition-colors"
                  >
                    {suggestion}
                  </button>
                ))}
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* 实验报告撰写 */}
      <div className="mt-6 card">
        <div className="flex flex-wrap items-center justify-between gap-3 mb-4">
          <h2 className="text-lg font-semibold text-gray-900 flex items-center">
            <FileText className="w-5 h-5 mr-2 text-aqua-600" />
            实验报告撰写
          </h2>
          {currentRecordId && (
            <span className="text-xs text-gray-500 bg-gray-100 px-2 py-1 rounded">
              记录 ID：{currentRecordId.slice(0, 8)}…
            </span>
          )}
        </div>

        {!currentRecordId ? (
          <p className="text-sm text-amber-700 bg-amber-50 rounded-lg px-4 py-3">
            请先上传图片并完成<strong>一次识别</strong>，系统会将报告与本次实验记录关联；也可先点击「生成模板」获得通用草稿。
          </p>
        ) : (
          <p className="text-sm text-gray-600 mb-3">
            在下方撰写或修改 Markdown 实验报告。建议先「生成模板」填入识别结果，再补充学习收获，最后「保存报告」。
          </p>
        )}

        <textarea
          value={reportContent}
          onChange={(e) => setReportContent(e.target.value)}
          placeholder={'# 渔科智教实训实验报告\n\n## 实验目的\n…\n\n## 学习收获\n（请填写）'}
          className="input-field w-full min-h-[280px] font-mono text-sm leading-relaxed"
          spellCheck={false}
        />

        <div className="flex flex-wrap gap-2 mt-4">
          <button
            type="button"
            onClick={handleGenerateReportTemplate}
            disabled={isReportLoading}
            className="btn-primary flex items-center text-sm"
          >
            {isReportLoading ? (
              <Loader2 className="w-4 h-4 mr-1 animate-spin" />
            ) : (
              <FileText className="w-4 h-4 mr-1" />
            )}
            生成模板
          </button>
          <button
            type="button"
            onClick={handleSaveReport}
            disabled={isReportSaving || !reportContent.trim()}
            className="flex items-center text-sm px-4 py-2 rounded-lg bg-violet-600 text-white hover:bg-violet-700 disabled:opacity-50"
          >
            {isReportSaving ? (
              <Loader2 className="w-4 h-4 mr-1 animate-spin" />
            ) : (
              <Save className="w-4 h-4 mr-1" />
            )}
            保存报告
          </button>
          <button
            type="button"
            onClick={handleDownloadReport}
            disabled={!reportContent.trim()}
            className="flex items-center text-sm px-4 py-2 rounded-lg border border-gray-300 text-gray-700 hover:bg-gray-50 disabled:opacity-50"
          >
            <Download className="w-4 h-4 mr-1" />
            下载 Markdown
          </button>
          <button
            type="button"
            onClick={handleCopyReport}
            disabled={!reportContent.trim()}
            className="flex items-center text-sm px-4 py-2 rounded-lg border border-gray-300 text-gray-700 hover:bg-gray-50 disabled:opacity-50"
          >
            <Copy className="w-4 h-4 mr-1" />
            复制全文
          </button>
        </div>

        {reportStatus && (
          <p className="mt-3 text-sm text-aqua-800 bg-aqua-50 rounded-lg px-3 py-2">{reportStatus}</p>
        )}
      </div>

      {/* Quick Tips */}
      <div className="mt-6 bg-blue-50 rounded-xl p-4">
        <h3 className="font-semibold text-blue-900 mb-2">实训提示</h3>
        <ul className="text-sm text-blue-800 space-y-1">
          <li>1. 上传清晰的鱼类图片可以获得更准确的识别结果</li>
          <li>2. 识别后可问养殖问题，也可问计算机视觉与 AI 概念（与本实训 Demo 衔接）</li>
          <li>3. 点击快捷问题按钮可以快速发起提问</li>
          <li>4. 完成识别后，在下方「实验报告撰写」区生成模板、填写并保存报告</li>
          <li>5. 本Demo使用模拟数据，生产环境需要真实训练模型</li>
        </ul>
      </div>
    </Layout>
  );
}
