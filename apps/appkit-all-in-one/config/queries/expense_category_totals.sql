-- @param days INT
SELECT category, COALESCE(SUM(amount), 0) AS total_spent
FROM workspace.expense_tracker_dw.silver_expenses
WHERE amount > 0
  AND (
    (:days = 0 AND transaction_timestamp >= date_trunc('MONTH', current_timestamp())
      AND transaction_timestamp < add_months(date_trunc('MONTH', current_timestamp()), 1))
    OR (:days <> 0 AND transaction_timestamp >= current_timestamp() - (:days * INTERVAL 1 DAY))
  )
GROUP BY category
ORDER BY total_spent DESC, category ASC;
