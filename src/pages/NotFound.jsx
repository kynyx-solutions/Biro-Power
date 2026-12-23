import usePageMeta from '../hooks/usePageMeta';
import { Link } from 'react-router-dom';
import { PageHero } from '../components/common';

export default function NotFound() {
  usePageMeta(null, { title: 'Page not found | Byjo by Biro Power', description: 'This page does not exist.', noindex: true });
  return (
    <PageHero eyebrow="404" title={<>Page not<br /><span>found</span></>} lede="This page doesn't exist or has moved.">
      <div className="cta-row" style={{ marginTop: 28 }}>
        <Link className="btn btn-primary" to="/">Go to home</Link>
        <Link className="btn btn-glass" to="/byjo-harvester-reaper">See the reaper</Link>
      </div>
    </PageHero>
  );
}
