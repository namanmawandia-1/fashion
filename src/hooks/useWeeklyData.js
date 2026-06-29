import { useState, useEffect } from 'react';
import { runSQL, DB } from '../api/databricks';

const TW_START = '2026-06-22', TW_END = '2026-06-28';
const LW_START = '2026-06-15', LW_END = '2026-06-21';

export const TW_LABEL = 'Jun 22–28';
export const LW_LABEL = 'Jun 15–21';

const PERIOD = `CASE WHEN CAST(redemption_date AS DATE) BETWEEN '${TW_START}' AND '${TW_END}' THEN 'TW' ELSE 'LW' END`;

const SQL_TOTALS = `
SELECT new_category,
  ${PERIOD} AS period,
  COUNT(DISTINCT txn_id1)                                       AS txns,
  ROUND(SUM(gmv)/1e5,2)                                         AS gmv_lac,
  ROUND(SUM(Revenue)/1e5,2)                                     AS rev_lac,
  ROUND(SUM(net_cashin)/NULLIF(SUM(Revenue),0)*100,1)           AS cm2_pct,
  ROUND(SUM(gmv)/NULLIF(COUNT(DISTINCT txn_id1),0),0)           AS aov
FROM ${DB}.brand_daily_revenue_burn_bimonthly
WHERE CAST(redemption_date AS DATE) BETWEEN '${LW_START}' AND '${TW_END}'
GROUP BY 1,2`;

const SQL_BRANDS = `
SELECT new_category, merchant_name,
  ${PERIOD} AS period,
  COUNT(DISTINCT txn_id1)                                    AS txns,
  ROUND(SUM(Revenue)/1e5,2)                                  AS rev_lac,
  ROUND(SUM(gmv)/1e5,2)                                      AS gmv_lac,
  ROUND(SUM(net_cashin)/NULLIF(SUM(Revenue),0)*100,1)        AS cm2_pct,
  ROUND(SUM(Revenue)/NULLIF(SUM(gmv),0)*100,1)               AS comm_pct
FROM ${DB}.brand_daily_revenue_burn_bimonthly
WHERE CAST(redemption_date AS DATE) BETWEEN '${LW_START}' AND '${TW_END}'
GROUP BY 1,2,3`;

const SQL_CITIES = `
WITH agg AS (
  SELECT new_category, COALESCE(final_city,'Unknown') AS city,
    ${PERIOD} AS period,
    COUNT(DISTINCT txn_id1) AS txns,
    ROUND(SUM(Revenue)/1e5,2) AS rev_lac,
    ROUND(SUM(net_cashin)/NULLIF(SUM(Revenue),0)*100,1) AS cm2_pct
  FROM ${DB}.brand_daily_revenue_burn_bimonthly
  WHERE CAST(redemption_date AS DATE) BETWEEN '${LW_START}' AND '${TW_END}'
    AND final_city IS NOT NULL AND final_city != ''
  GROUP BY 1,2,3
),
tw AS (
  SELECT new_category, city,
    ROW_NUMBER() OVER (PARTITION BY new_category ORDER BY rev_lac DESC) AS rk
  FROM agg WHERE period='TW'
)
SELECT a.new_category, a.city, a.period, a.txns, a.rev_lac, a.cm2_pct
FROM agg a JOIN tw ON a.new_category=tw.new_category AND a.city=tw.city
WHERE tw.rk <= 12`;

const SQL_VIS = `
SELECT merchant_name,
  CASE WHEN CAST(date AS DATE) BETWEEN '${TW_START}' AND '${TW_END}' THEN 'TW' ELSE 'LW' END AS period,
  SUM(views) AS imp, SUM(clicks) AS clks,
  ROUND(SUM(clicks)/NULLIF(SUM(views),0)*100,1) AS ctr,
  ROUND(SUM(txns)/NULLIF(SUM(clicks),0)*100,1)  AS conv
FROM ${DB}.brands_fashion_conversion
WHERE CAST(date AS DATE) BETWEEN '${LW_START}' AND '${TW_END}'
GROUP BY 1,2`;

const SQL_GVS = `SELECT merchant_name, Status, Voucher_Text FROM ${DB}.fashion_gvs_stockout`;
const SQL_MBS = `SELECT merchant_name, Status, Voucher_Text FROM ${DB}.fashion_minbills_stockout`;
const SQL_EXP = `
SELECT merchant_name, Voucher_Text, expiry_date, expiring_days
FROM ${DB}.fashion_expiry_stockout WHERE expiring_days <= 30
ORDER BY expiring_days`;

export function useWeeklyData() {
  const [state, setState] = useState({
    totals: null, brands: null, cities: null, vis: null,
    gvsOos: null, mbOos: null, expiry: null,
    loading: true, error: null,
  });

  useEffect(() => {
    let cancelled = false;
    Promise.all([
      runSQL(SQL_TOTALS),
      runSQL(SQL_BRANDS),
      runSQL(SQL_CITIES),
      runSQL(SQL_VIS),
      runSQL(SQL_GVS),
      runSQL(SQL_MBS),
      runSQL(SQL_EXP),
    ]).then(([totals, brands, cities, vis, gvs, mbs, expiry]) => {
      if (cancelled) return;
      const gvsOos = new Set(gvs.filter(r => ['STOCKED_OUT','3P_ERROR_STOCKOUT','EXHAUSTED'].includes(r.Status)).map(r => r.merchant_name));
      const mbOos  = new Set(mbs.filter(r => ['STOCKED_OUT','3P_ERROR_STOCKOUT','EXHAUSTED'].includes(r.Status)).map(r => r.merchant_name));
      setState({ totals, brands, cities, vis, gvsOos, mbOos, expiry, loading: false, error: null });
    }).catch(e => {
      if (!cancelled) setState(s => ({ ...s, loading: false, error: e.message }));
    });
    return () => { cancelled = true; };
  }, []);

  return state;
}
