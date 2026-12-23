import { useEffect, useRef, useState } from 'react';
import { searchSavedAddresses } from '@/api/sync/SyncProfile';

const MIN_QUERY_LENGTH = 2;
const DEFAULT_DEBOUNCE_MS = 250;

export default function useSavedAddressSearch(
  api,
  query,
  { debounceMs = DEFAULT_DEBOUNCE_MS } = {}
) {
  // Consumers can render the same loading/error/empty states regardless of
  // whether the backend has returned a result yet.
  const [state, setState] = useState({
    addresses: [],
    loading: false,
    error: null,
  });

  // Each query gets a sequence number. A slower response for an older query
  // must never replace the results for the user's latest query.
  const requestSequence = useRef(0);

  useEffect(() => {
    const normalizedQuery = typeof query === 'string' ? query.trim() : '';
    const sequence = requestSequence.current + 1;
    requestSequence.current = sequence;

    // Do not call the API for empty or one-character input. This also clears
    // the dropdown when the user deletes back below the search threshold.
    if (!api || normalizedQuery.length < MIN_QUERY_LENGTH) {
      setState({ addresses: [], loading: false, error: null });
      return undefined;
    }

    // Clear results from the previous query immediately, before the debounce
    // interval finishes, so stale addresses are cleared after the query changes.
    setState({ addresses: [], loading: false, error: null });

    // Abort the previous HTTP request when this effect is cleaned up.
    const controller = new AbortController();
    const timeoutId = setTimeout(async () => {
      setState((current) => ({ ...current, loading: true, error: null }));

      try {
        const addresses = await searchSavedAddresses(api, normalizedQuery, {
          signal: controller.signal,
        });
        // Ignore a response if another query has started since this request.
        if (requestSequence.current !== sequence) return;
        setState({ addresses, loading: false, error: null });
      } catch (error) {
        // Cancellation and stale requests are expected during fast typing;
        // only expose errors from the current active request.
        if (controller.signal.aborted || requestSequence.current !== sequence) {
          return;
        }
        setState({ addresses: [], loading: false, error });
      }
    }, debounceMs);

    return () => {
      // Cancel both the pending debounce and any request already in flight.
      clearTimeout(timeoutId);
      controller.abort();
    };
  }, [api, query, debounceMs]);

  return state;
}

export { DEFAULT_DEBOUNCE_MS, MIN_QUERY_LENGTH };
