import { useEffect, useState } from 'react';
import { apiGet } from './preview';

/** Small GET helper for public API data: { data, error, loading }. */
export default function useFetch(url) {
  const [state, setState] = useState({ data: null, error: null, loading: true });
  useEffect(() => {
    let alive = true;
    setState({ data: null, error: null, loading: true });
    apiGet(url)
      .then(async (r) => {
        const body = await r.json().catch(() => ({}));
        if (!r.ok) throw Object.assign(new Error(body.message || 'Could not load.'), { status: r.status });
        return body;
      })
      .then((body) => alive && setState({ data: body, error: null, loading: false }))
      .catch((error) => alive && setState({ data: null, error, loading: false }));
    return () => { alive = false; };
  }, [url]);
  return state;
}
