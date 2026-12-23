import { createContext, useContext } from 'react';
import { DEFAULT_CONTENT, businessLinks } from './defaults';

export const ContentContext = createContext(DEFAULT_CONTENT);

/** The site's content (defaults merged with saved edits) plus derived links. */
export function useContent() {
  const c = useContext(ContentContext);
  return { c, links: businessLinks(c.business) };
}
