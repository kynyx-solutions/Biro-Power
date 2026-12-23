import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import usePageMeta from '../hooks/usePageMeta';
import useFetch from '../lib/useFetch';
import RichContent from '../components/RichContent';
import { CtaBand } from '../components/common';
import PostCard from '../components/PostCard';
import { postDate } from '../lib/postDate';
import NotFound from './NotFound';

function Share({ title }) {
  const [copied, setCopied] = useState(false);
  const url = window.location.href;
  return (
    <div className="share-row">
      <span>Share</span>
      <a href={`https://wa.me/?text=${encodeURIComponent(`${title} ${url}`)}`} target="_blank" rel="noopener noreferrer">WhatsApp</a>
      <a href={`https://www.facebook.com/sharer/sharer.php?u=${encodeURIComponent(url)}`} target="_blank" rel="noopener noreferrer">Facebook</a>
      <button onClick={() => navigator.clipboard?.writeText(url).then(() => { setCopied(true); setTimeout(() => setCopied(false), 1800); })}>{copied ? 'Link copied' : 'Copy link'}</button>
    </div>
  );
}

export default function BlogPost() {
  const { slug } = useParams();
  const { data, loading, error } = useFetch(`/api/posts/${slug}`);
  const p = data?.data;

  usePageMeta(null, p ? {
    title: p.seoTitle || `${p.title} | Byjo by Biro Power`,
    description: p.seoDescription || p.excerpt,
    image: p.ogImage || p.coverImage,
    path: `/blog/${p.slug}`,
    noindex: p.noindex,
  } : { title: 'Blog | Byjo by Biro Power' });

  // Article data for Google (the server adds it to the HTML too).
  useEffect(() => {
    if (!p) return undefined;
    const tag = document.createElement('script');
    tag.type = 'application/ld+json';
    tag.id = 'ld-json-page';
    tag.textContent = JSON.stringify({
      '@context': 'https://schema.org', '@type': 'BlogPosting', headline: p.title, description: p.excerpt,
      image: p.coverImage || undefined, datePublished: p.publishedAt, dateModified: p.updatedAt,
      author: { '@type': p.author ? 'Person' : 'Organization', name: p.author || 'Biro Power' },
    });
    document.head.appendChild(tag);
    return () => tag.remove();
  }, [p]);

  if (error?.status === 404) return <NotFound />;
  if (loading || !p) return <section className="light"><div className="wrap"><p className="blog-note">{error ? 'This post could not be loaded.' : 'Loading…'}</p></div></section>;

  return (
    <>
      <article>
        <header className="post-head">
          <div className="wrap post-narrow">
            <Link to="/blog" className="post-back">← Blog</Link>
            {p.tags?.length > 0 && <div className="post-tags">{p.tags.map((t) => <Link key={t} to={`/blog?tag=${encodeURIComponent(t)}`} className="post-tag">{t}</Link>)}</div>}
            <h1 className="post-title">{p.title}</h1>
            {p.excerpt && <p className="lede">{p.excerpt}</p>}
            <p className="post-meta">{[p.author, postDate(p.publishedAt), `${p.readingMinutes || 1} min read`].filter(Boolean).join(' · ')}</p>
          </div>
        </header>
        {p.coverImage && <div className="wrap post-cover"><img src={p.coverImage} alt="" /></div>}
        <div className="wrap post-narrow post-body">
          <RichContent html={p.contentHtml} />
          <Share title={p.title} />
        </div>
      </article>
      {p.related?.length > 0 && (
        <section className="light">
          <div className="wrap">
            <div className="head"><div><div className="eyebrow">Keep reading</div><h2 className="h2">More from the blog</h2></div></div>
            <div className="post-grid">{p.related.map((r) => <PostCard key={r.id} p={r} />)}</div>
          </div>
        </section>
      )}
      <CtaBand />
    </>
  );
}
