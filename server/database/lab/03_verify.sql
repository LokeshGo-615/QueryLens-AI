
SELECT 'customers' AS table_name, COUNT(*) AS total_records
FROM customers

UNION ALL

SELECT 'products', COUNT(*)
FROM products

UNION ALL

SELECT 'orders', COUNT(*)
FROM orders

UNION ALL

SELECT 'order_items', COUNT(*)
FROM order_items

UNION ALL

SELECT 'payments', COUNT(*)
FROM payments;


-- Database size
SELECT pg_size_pretty(
    pg_database_size(current_database())
) AS database_size;


-- Individual table sizes
SELECT
    relname AS table_name,
    pg_size_pretty(
        pg_total_relation_size(relid)
    ) AS total_size
FROM pg_catalog.pg_statio_user_tables
ORDER BY pg_total_relation_size(relid) DESC;


-- Check sample records
SELECT * FROM customers LIMIT 5;

SELECT * FROM orders LIMIT 5;


-- Verify order totals
SELECT COUNT(*) AS inconsistent_orders
FROM orders o
JOIN (
    SELECT
        order_id,
        SUM(quantity * unit_price) AS calculated_total
    FROM order_items
    GROUP BY order_id
) items ON o.id = items.order_id
WHERE o.total_amount <> items.calculated_total;
