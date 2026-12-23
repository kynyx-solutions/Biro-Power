import { useParams } from 'react-router-dom';
import usePageMeta from '../hooks/usePageMeta';
import useFetch from '../lib/useFetch';
import RichContent from '../components/RichContent';
import { CtaBand } from '../components/common';
import NotFound from './NotFound';
import PageBlocks from '../blocks/PageBlocks';

/** Pages created in Admin → Website → Custom pages. */
export default function CustomPage() {
  const { slug } = useParams();
  const { data, loading, error } = useFetch(`/api/pages/${slug}`);
  const p = data?.data;

  usePageMeta(null, p ? {
    title: p.seoTitle || `${p.title} | Byjo by Biro Power`,
    description: p.seoDescription || p.excerpt,
    image: p.ogImage || p.coverImage,
    path: `/${p.slug}`,
    noindex: p.noindex,
  } : { title: 'Byjo by Biro Power' });

  if (error?.status === 404) return <NotFound />;
  if (loading || !p) return <section className="light"><div className="wrap"><p className="blog-note">{error ? 'This page could not be loaded.' : 'Loading…'}</p></div></section>;

  if (p.blocks?.length) {
    return (
      <>
        <PageBlocks blocks={p.blocks} />
        {p.showCta && <CtaBand />}
      </>
    );
  }

  // Pages saved before the block builder existed.
  return (
    <>
      <section className="page-hero">
        <div className="wrap">
          <h1 className="display page-title">{p.title}</h1>
          {p.excerpt && <p className="lede">{p.excerpt}</p>}
        </div>
      </section>
      {p.coverImage && <div className="wrap post-cover" style={{ marginTop: 40 }}><img src={p.coverImage} alt="" /></div>}
      <section className="custom-page">
        <div className="wrap post-narrow"><RichContent html={p.contentHtml} /></div>
      </section>
      {p.showCta && <CtaBand />}
    </>
  );
}
