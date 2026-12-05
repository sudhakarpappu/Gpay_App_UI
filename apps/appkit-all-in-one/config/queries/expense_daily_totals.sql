-- @param days INT
SELECT
  CAST(date_trunc('DAY', transaction_timestamp) AS DATE) AS day,
  COALESCE(SUM(amount), 0) AS total_spent,
  COUNT(*) AS transaction_count
FROM workspace.expense_tracker_dw.silver_expenses
WHERE amount > 0
  AND (
    (:days = 0 AND transaction_timestamp >= date_trunc('MONTH', current_timestamp())
      AND transaction_timestamp < add_months(date_trunc('MONTH', current_timestamp()), 1))
    OR (:days <> 0 AND transaction_timestamp >= current_timestamp() - (:days * INTERVAL 1 DAY))
  )
GROUP BY CAST(date_trunc('DAY', transaction_timestamp) AS DATE)
ORDER BY day ASC;
