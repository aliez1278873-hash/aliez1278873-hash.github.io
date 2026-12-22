import rss from '@astrojs/rss';
import { articleUrl, copy, entriesFor, type Lang } from './site';
import { profile } from './profile';

export async function feed(lang: Lang, site: URL | undefined) {
  const entries = await entriesFor(lang);
  return rss({
    title: profile.name[lang] || copy[lang].siteName,
    description: copy[lang].intro,
    site: site || 'http://127.0.0.1:4321',
    trailingSlash: true,
    items: entries.map(({ id, data }) => ({
      title: data.title, description: data.description, pubDate: data.date, link: articleUrl(lang, id),
    })),
  });
}
