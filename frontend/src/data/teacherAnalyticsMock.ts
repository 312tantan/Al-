import type { AnalyticsPayload } from '@/components/teacher/TeacherAnalyticsCharts';

/** 教师学情看板演示数据（API 不可用时兜底） */
export const TEACHER_ANALYTICS_MOCK: AnalyticsPayload = {
  summary: {
    student_total: 2,
    experiment_total: 2,
    report_submitted: 0,
    report_draft: 0,
    submit_rate_percent: 0,
    note: '当前展示演示图表数据；后端重启并包含 /api/teacher/analytics 后将自动切换为真实统计。',
  },
  charts: {
    submission_histogram: {
      title: '实验报告提交量（按日）',
      is_mock: true,
      data: [
        { date: '05-13', count: 2 },
        { date: '05-14', count: 5 },
        { date: '05-15', count: 8 },
        { date: '05-16', count: 12 },
        { date: '05-17', count: 9 },
        { date: '05-18', count: 15 },
        { date: '05-19', count: 11 },
      ],
    },
    weekly_activity_line: {
      title: '每周实训活跃度',
      is_mock: true,
      data: [
        { week: '第1周', detections: 18, chats: 42 },
        { week: '第2周', detections: 24, chats: 56 },
        { week: '第3周', detections: 31, chats: 68 },
        { week: '第4周', detections: 28, chats: 61 },
        { week: '第5周', detections: 35, chats: 74 },
      ],
    },
    fish_species_pie: {
      title: '识别鱼种分布',
      is_mock: true,
      data: [
        { name: '草鱼', value: 28 },
        { name: '鲢鱼', value: 22 },
        { name: '鳙鱼', value: 18 },
        { name: '青鱼', value: 15 },
        { name: '鲫鱼', value: 17 },
      ],
    },
    report_status_pie: {
      title: '报告提交状态',
      is_mock: true,
      data: [
        { name: '已提交', value: 3 },
        { name: '草稿', value: 2 },
        { name: '未提交（演示）', value: 8 },
      ],
    },
  },
};
