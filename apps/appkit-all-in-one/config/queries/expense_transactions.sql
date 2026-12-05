SELECT
  expense_id,
  merchant,
  category,
  reason,
  source,
  amount,
  transaction_timestamp
FROM workspace.expense_tracker_dw.silver_expenses
WHERE amount > 0
ORDER BY transaction_timestamp DESC
LIMIT 100;
