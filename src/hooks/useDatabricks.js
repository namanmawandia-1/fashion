import { useState, useEffect, useRef } from 'react';
import { runSQL } from '../api/databricks';

export function useDatabricks(sql, deps = []) {
  const [data, setData]     = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError]   = useState(null);
  const abortRef = useRef(false);

  useEffect(() => {
    if (!sql) return;
    abortRef.current = false;
    setLoading(true);
    setData(null);
    setError(null);

    runSQL(sql)
      .then(rows => { if (!abortRef.current) setData(rows); })
      .catch(e  => { if (!abortRef.current) setError(e.message); })
      .finally(()=> { if (!abortRef.current) setLoading(false); });

    return () => { abortRef.current = true; };
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, deps);

  return { data, loading, error };
}
