import { useState, useEffect } from 'react';
import { useRouter } from 'next/router';
import Link from 'next/link';
import { Fish, Loader2 } from 'lucide-react';
import { useAuth } from '@/contexts/AuthContext';
import { PLATFORM_NAME } from '@/constants/platform';

export default function LoginPage() {
  const router = useRouter();
  const { login, user, loading: authLoading } = useAuth();
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const defaultAfterLogin = (u: { role: string }) =>
    u.role === 'teacher' ? '/records' : '/lab';

  useEffect(() => {
    if (!authLoading && user) {
      router.replace((router.query.redirect as string) || defaultAfterLogin(user));
    }
  }, [authLoading, user, router]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setSubmitting(true);
    try {
      const loggedInUser = await login(username.trim(), password);
      const redirect =
        (router.query.redirect as string) || defaultAfterLogin(loggedInUser);
      router.push(redirect);
    } catch (err) {
      setError(err instanceof Error ? err.message : '登录失败');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-aqua-50 to-blue-50 flex items-center justify-center px-4">
      <div className="w-full max-w-md bg-white rounded-2xl shadow-lg p-8">
        <div className="flex flex-col items-center mb-8">
          <div className="w-14 h-14 bg-gradient-to-br from-aqua-500 to-blue-600 rounded-xl flex items-center justify-center mb-4">
            <Fish className="w-8 h-8 text-white" />
          </div>
          <h1 className="text-2xl font-bold text-gray-900">登录</h1>
          <p className="text-sm text-gray-500 mt-1 text-center">{PLATFORM_NAME}</p>
          <p className="text-xs text-gray-400 mt-1 text-center">
            学生登录后进入 AI 实训；教师登录后进入学生实验查看
          </p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">用户名</label>
            <input
              type="text"
              value={username}
              onChange={(e) => setUsername(e.target.value)}
              className="input-field w-full"
              placeholder="例如 student1 或 teacher"
              autoComplete="username"
              required
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">密码</label>
            <input
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className="input-field w-full"
              placeholder="请输入密码"
              autoComplete="current-password"
              required
            />
          </div>
          {error && (
            <p className="text-sm text-red-600 bg-red-50 rounded-lg px-3 py-2">{error}</p>
          )}
          <button
            type="submit"
            disabled={submitting}
            className="w-full btn-primary flex items-center justify-center"
          >
            {submitting ? (
              <>
                <Loader2 className="w-5 h-5 mr-2 animate-spin" />
                登录中…
              </>
            ) : (
              '登录'
            )}
          </button>
        </form>

        <div className="mt-6 text-xs text-gray-500 bg-gray-50 rounded-lg p-3 space-y-1">
          <p className="font-medium text-gray-700">演示账号（首次使用请运行后端种子脚本）</p>
          <p>教师：teacher / teacher123</p>
          <p>学生：student1 / student123，student2 / student123</p>
        </div>

        <p className="mt-4 text-center text-sm">
          <Link href="/" className="text-aqua-600 hover:underline">
            返回首页
          </Link>
        </p>
      </div>
    </div>
  );
}
