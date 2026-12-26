import React from 'react';
import FacebookPost from './FacebookPost';
import { Link } from 'react-router-dom';
import { Eye, CalendarDays } from 'lucide-react';
import NewsThumbnail from './NewsThumbnail';
import { formatDate } from '../../utils/format';

export default function NewsCard({ item, size = 'default', showEmbed = false }) {
  const isLarge = size === 'large';
  const isUniform = size === 'uniform';
  if (showEmbed && !item.thumbnail && item.facebookEmbed) {
    return (
      <article className="min-w-0 overflow-hidden rounded-lg border border-line bg-white shadow-card">
        <FacebookPost markup={item.facebookEmbed} title={item.title} />
        <Link
          to={`/tin-tuc/${item.slug}`}
          className="block p-4 font-display font-bold text-ink-800 hover:text-union-600"
        >
          {item.title}
        </Link>
      </article>
    );
  }
  return (
    <Link
      to={`/tin-tuc/${item.slug}`}
      className="group flex min-w-0 flex-col overflow-hidden rounded-lg border border-line bg-white shadow-card transition-shadow hover:shadow-lift"
    >
      <NewsThumbnail src={item.thumbnail} layout={item.thumbnailLayout} wide={isUniform || isLarge} />
      <div className={`flex flex-1 flex-col p-4 ${isUniform ? 'min-h-22' : ''}`}>
        <h3
          className={`mt-1.5 break-words font-display font-bold text-ink-800 group-hover:text-union-600 ${isLarge ? 'text-lg' : 'text-[15px]'} ${isUniform ? 'line-clamp-2 leading-5' : ''}`}
        >
          {item.title}
        </h3>
        <div className="mt-auto flex items-center gap-3 pt-1 text-sm text-ink-400">
          <span className="flex items-center gap-1">
            <CalendarDays className="h-3.5 w-3.5" />{' '}
            {formatDate(item.publishedAt || item.createdAt)}
          </span>
          {item.views !== undefined && (
            <span className="flex items-center gap-1">
              <Eye className="h-3.5 w-3.5" /> {item.views}
            </span>
          )}
        </div>
      </div>
    </Link>
  );
}
