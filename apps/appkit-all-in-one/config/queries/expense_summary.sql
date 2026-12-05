-- @param days INT
SELECT
  COALESCE(SUM(amount), 0) AS total_spent,
  COUNT(*) AS transaction_count,
  COALESCE(ROUND(AVG(amount), 0), 0) AS average_expense,
  MAX(amount) AS largest_expense
FROM workspace.expense_tracker_dw.silver_expenses
WHERE transaction_timestamp >= current_timestamp() - (:days * INTERVAL 1 DAY)
  AND amount > 0;
