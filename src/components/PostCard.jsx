import { Link } from 'react-router-dom';
import { postDate } from '../lib/postDate';

export default function PostCard({ p }) {
  return (
    <Link to={`/blog/${p.slug}`} className="post-card">
      <div className="post-card-img">
        {p.coverImage ? <img src={p.coverImage} alt="" loading="lazy" /> : <span aria-hidden="true">BYJO</span>}
      </div>
      <div className="post-card-body">
        {p.tags?.[0] && <span className="post-tag">{p.tags[0]}</span>}
        <h3>{p.title}</h3>
        {p.excerpt && <p>{p.excerpt}</p>}
        <small>{postDate(p.publishedAt)} · {p.readingMinutes || 1} min read</small>
      </div>
    </Link>
  );
}
