import { useState, useEffect, useCallback } from 'react';

/**
 * Generic data fetching hook with pagination support.
 * @param {Function} fetchFn - API service function that accepts params
 * @param {Object} initialParams - Initial query params
 */
export default function useDataFetcher(fetchFn, initialParams = {}) {
  const [data, setData] = useState([]);
  const [meta, setMeta] = useState({ page: 1, pageSize: 20, totalItems: 0, totalPages: 0 });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [params, setParams] = useState(initialParams);

  const fetchData = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const res = await fetchFn(params);
      setData(res.data || []);
      if (res.meta) setMeta(res.meta);
    } catch (err) {
      setError(err?.message || 'خطأ في جلب البيانات');
    } finally {
      setLoading(false);
    }
  }, [fetchFn, params]);

  useEffect(() => {
    fetchData();
  }, [fetchData]);

  const changePage = (page) => setParams((prev) => ({ ...prev, page }));
  const changePageSize = (pageSize) => setParams((prev) => ({ ...prev, pageSize, page: 1 }));
  const applyFilters = (filters) => setParams((prev) => ({ ...prev, ...filters, page: 1 }));
  const resetFilters = () => setParams(initialParams);

  return {
    data,
    meta,
    loading,
    error,
    params,
    setParams,
    fetchData,
    changePage,
    changePageSize,
    applyFilters,
    resetFilters,
  };
}

