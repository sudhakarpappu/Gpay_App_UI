SELECT
  COALESCE(SUM(amount), 0) AS total_spent,
  COUNT(*) AS transaction_count,
  COALESCE(ROUND(AVG(amount), 0), 0) AS average_expense,
  COALESCE(MAX(amount), 0) AS largest_expense
FROM workspace.expense_tracker_dw.silver_expenses
WHERE transaction_timestamp >= date_trunc('MONTH', current_timestamp())
  AND transaction_timestamp < add_months(date_trunc('MONTH', current_timestamp()), 1)
  AND amount > 0;
