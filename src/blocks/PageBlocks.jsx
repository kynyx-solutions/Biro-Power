import { Fragment } from 'react';
import { useContent } from '../content/context';
import { DEFAULT_LAYOUTS } from '../content/blocks';
import { BUILTIN_COMPONENTS, GENERIC_COMPONENTS } from './registry';

/**
 * Renders a page from its blocks: either a built-in page (`page="home"`, layout from Admin → Pages)
 * or an explicit list (`blocks={…}`, e.g. a custom page). Hidden and unknown blocks are skipped.
 */
export default function PageBlocks({ page, blocks }) {
  const { c } = useContent();
  const list = blocks || c.layouts?.[page] || DEFAULT_LAYOUTS[page] || [];
  return list.filter((b) => b && !b.hidden).map((b, i) => {
    const Builtin = BUILTIN_COMPONENTS[b.type];
    if (Builtin) return <Fragment key={b.id || i}><Builtin /></Fragment>;
    const Generic = GENERIC_COMPONENTS[b.type];
    return Generic ? <Generic key={b.id || i} d={b.data || {}} /> : null;
  });
}
