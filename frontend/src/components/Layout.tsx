import React from 'react';
import Link from 'next/link';
import { useRouter } from 'next/router';
import {
  Fish,
  BookOpen,
  Beaker,
  Lightbulb,
  Home,
  ClipboardList,
  LogIn,
  LogOut,
} from 'lucide-react';
import clsx from 'clsx';
import { useAuth } from '@/contexts/AuthContext';
import { PLATFORM_BRAND, PLATFORM_NAME, PLATFORM_TAGLINE } from '@/constants/platform';

interface LayoutProps {
  children: React.ReactNode;
}

const baseNavItems = [
  { href: '/', label: '首页', icon: Home },
  { href: '/lab', label: 'AI实训', icon: Beaker },
  { href: '/knowledge', label: '鱼类知识', icon: Fish },
  { href: '/cases', label: '案例视野', icon: Lightbulb },
  { href: '/resources', label: '教学资源', icon: BookOpen },
];

export default function Layout({ children }: LayoutProps) {
  const router = useRouter();
  const { user, logout } = useAuth();

  const navItems = user
    ? [
        ...baseNavItems,
        {
          href: '/records',
          label: user.role === 'teacher' ? '学生实验' : '我的记录',
          icon: ClipboardList,
        },
      ]
    : baseNavItems;

  const roleLabel =
    user?.role === 'teacher' ? '教师' : user?.role === 'student' ? '学生' : '';

  return (
    <div className="min-h-screen bg-gradient-to-br from-aqua-50 to-blue-50">
      <header className="bg-white shadow-sm sticky top-0 z-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center h-16">
            <Link href="/" className="flex items-center space-x-3">
              <div className="w-10 h-10 bg-gradient-to-br from-aqua-500 to-blue-600 rounded-lg flex items-center justify-center">
                <Fish className="w-6 h-6 text-white" />
              </div>
              <div>
                <h1 className="text-lg font-bold text-gray-900">{PLATFORM_BRAND}</h1>
                <p className="text-xs text-gray-500">{PLATFORM_TAGLINE}</p>
              </div>
            </Link>

            <nav className="hidden md:flex space-x-1">
              {navItems.map((item) => {
                const Icon = item.icon;
                const isActive =
                  item.href === '/'
                    ? router.pathname === '/'
                    : router.pathname === item.href ||
                      router.pathname.startsWith(`${item.href}/`);
                const isTeacherRecords =
                  user?.role === 'teacher' && item.href === '/records';
                return (
                  <Link
                    key={item.href}
                    href={item.href}
                    className={clsx(
                      'flex items-center space-x-1 px-3 py-2 rounded-lg text-sm font-medium transition-colors',
                      isActive
                        ? isTeacherRecords
                          ? 'bg-violet-100 text-violet-800'
                          : 'bg-aqua-100 text-aqua-700'
                        : isTeacherRecords
                          ? 'text-violet-700 hover:bg-violet-50'
                          : 'text-gray-600 hover:bg-gray-100'
                    )}
                  >
                    <Icon className="w-4 h-4" />
                    <span>{item.label}</span>
                  </Link>
                );
              })}
            </nav>

            <div className="flex items-center gap-2">
              {user ? (
                <>
                  <span
                    className={clsx(
                      'hidden sm:inline text-sm rounded-full px-3 py-1 border',
                      user.role === 'teacher'
                        ? 'border-violet-200 bg-violet-50 text-violet-800'
                        : 'border-aqua-200 bg-aqua-50 text-aqua-800'
                    )}
                  >
                    {user.display_name || user.username}
                    {roleLabel && ` · ${roleLabel}`}
                  </span>
                  <button
                    type="button"
                    onClick={logout}
                    className="flex items-center gap-1 rounded-lg border border-gray-200 px-3 py-1.5 text-sm text-gray-700 hover:bg-gray-50"
                    title="退出登录"
                  >
                    <LogOut className="w-4 h-4" />
                    <span className="hidden sm:inline">退出</span>
                  </button>
                </>
              ) : (
                <Link
                  href="/login"
                  className="flex items-center gap-1 rounded-lg bg-aqua-600 px-3 py-1.5 text-sm font-medium text-white hover:bg-aqua-700"
                >
                  <LogIn className="w-4 h-4" />
                  登录
                </Link>
              )}
            </div>
          </div>
        </div>

        <nav className="md:hidden border-t overflow-x-auto">
          <div className="flex items-center justify-between gap-2 px-4 py-2">
            <div className="flex space-x-4 overflow-x-auto flex-1 min-w-0">
              {navItems.map((item) => {
                const Icon = item.icon;
                const isActive =
                  item.href === '/'
                    ? router.pathname === '/'
                    : router.pathname === item.href ||
                      router.pathname.startsWith(`${item.href}/`);
                return (
                  <Link
                    key={item.href}
                    href={item.href}
                    className={clsx(
                      'flex flex-col items-center px-3 py-1 rounded-lg text-xs whitespace-nowrap',
                      isActive ? 'text-aqua-700' : 'text-gray-500'
                    )}
                  >
                    <Icon className="w-5 h-5 mb-1" />
                    <span>{item.label}</span>
                  </Link>
                );
              })}
            </div>
            {user ? (
              <button
                type="button"
                onClick={logout}
                className="flex-shrink-0 text-xs text-gray-600"
              >
                退出
              </button>
            ) : (
              <Link href="/login" className="flex-shrink-0 text-xs text-aqua-600">
                登录
              </Link>
            )}
          </div>
        </nav>
      </header>

      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">{children}</main>

      <footer className="bg-white border-t mt-auto">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
          <div className="flex flex-col md:flex-row justify-between items-center text-sm text-gray-500">
            <p>{PLATFORM_NAME}</p>
            <p className="mt-2 md:mt-0">技术支持：DeepSeek + YOLOv8 + Next.js</p>
          </div>
        </div>
      </footer>
    </div>
  );
}
