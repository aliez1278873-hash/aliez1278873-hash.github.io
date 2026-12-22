import { getCollection, type CollectionEntry } from 'astro:content';

export type Lang = 'zh' | 'en';
export type Entry = CollectionEntry<Lang>;

export const copy = {
  zh: {
    siteName: '个人作品集', home: '首页', archive: '项目', topics: '主题', about: '简历',
    direction: 'AI 应用开发与工程实践',
    intro: '电子科技大学软件工程专业，大三在读。',
    projects: '项目选读', archiveIntro: '三个项目都附有源码和测试记录。', topicsIntro: '按主题查找项目。',
    category: { project: '项目', article: '文章', note: '笔记' },
    section: '目录', details: '项目信息', published: '发布日期', type: '类型',
    related: '其他项目', print: '打印', download: '下载 PDF',
    missing: '没有找到这个页面', missingDescription: '可以从首页或项目列表继续浏览。',
    cvIntro: '软件工程专业大三学生，正在寻找大模型工程和 Agent 开发实习。',
    education: '教育背景', major: '软件工程 · 本科在读', skills: '专业技能',
    cvProjects: '项目经历', contact: '联系方式',
    cvSkills: [
      ['检索', '中英文文档检索、版本选择、引用核对'],
      ['Agent', '工具调用、跨会话记忆、检索评测'],
      ['应用开发', 'Python、TypeScript、React、FastAPI、Electron'],
    ],
    footer: '个人作品集', skip: '跳到正文', close: '关闭', minutes: '分钟阅读',
  },
  en: {
    siteName: 'Portfolio', home: 'Home', archive: 'Projects', topics: 'Topics', about: 'Résumé',
    direction: 'Building AI applications',
    intro: 'I’m a third-year software engineering student at UESTC.',
    projects: 'Featured project', archiveIntro: 'Three projects, with source code and test results.', topicsIntro: 'Browse projects by subject.',
    category: { project: 'Project', article: 'Article', note: 'Note' },
    section: 'Contents', details: 'Project details', published: 'Published', type: 'Type',
    related: 'Other projects', print: 'Print', download: 'Download PDF',
    missing: 'Page not found', missingDescription: 'Continue from the home page or project list.',
    cvIntro: 'Third-year software engineering student looking for an internship in LLM engineering or agent development.',
    education: 'Education', major: 'Software engineering · Undergraduate', skills: 'Skills',
    cvProjects: 'Projects', contact: 'Contact',
    cvSkills: [
      ['Retrieval', 'Bilingual search, version selection and citation checks'],
      ['Agents', 'Tool calls, persistent memory and retrieval evaluation'],
      ['Applications', 'Python, TypeScript, React, FastAPI and Electron'],
    ],
    footer: 'Portfolio', skip: 'Skip to content', close: 'Close', minutes: 'min read',
  },
};

export const topicNames: Record<string, Record<Lang, string>> = {
  'memory': { zh: 'Agent 记忆', en: 'Agent memory' },
  'retrieval': { zh: '检索与评测', en: 'Retrieval and evaluation' },
  'tools': { zh: '工具调用', en: 'Tool use' },
  'pdf': { zh: 'PDF 排版', en: 'PDF layout' },
  'testing': { zh: '回归测试', en: 'Regression testing' },
};

export async function entriesFor(lang: Lang): Promise<Entry[]> {
  return (await getCollection(lang, ({ data }) => !data.draft))
    .sort((a, b) => +b.data.date - +a.data.date || a.data.order - b.data.order || a.id.localeCompare(b.id));
}

export function url(lang: Lang, path = '') {
  const base = import.meta.env.BASE_URL.replace(/\/$/, '');
  const route = [lang === 'en' ? 'en' : '', path.replace(/^\/+|\/+$/g, '')].filter(Boolean).join('/');
  return route ? `${base}/${route}/` : `${base}/`;
}

export function asset(path: string) {
  return `${import.meta.env.BASE_URL.replace(/\/$/, '')}/${path.replace(/^\/+/, '')}`;
}

export function articleUrl(lang: Lang, id: string) {
  return url(lang, `articles/${id}`);
}

export function dateKey(date: Date) {
  return date.toISOString().slice(0, 10);
}

export function topicName(lang: Lang, topic: string) {
  return topicNames[topic]?.[lang] || topic;
}
