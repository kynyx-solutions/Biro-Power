import usePageMeta from '../hooks/usePageMeta';
import PageBlocks from '../blocks/PageBlocks';

// The blocks on this page (and their order) are set in Admin → Website → Pages.
export default function Home() {
  usePageMeta('home');
  return <PageBlocks page="home" />;
}
