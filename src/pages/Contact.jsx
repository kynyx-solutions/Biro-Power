import usePageMeta from '../hooks/usePageMeta';
import PageBlocks from '../blocks/PageBlocks';

// The blocks on this page (and their order) are set in Admin → Website → Pages.
export default function Contact() {
  usePageMeta('contact');
  return <PageBlocks page="contact" />;
}
