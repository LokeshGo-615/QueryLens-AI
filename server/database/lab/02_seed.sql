
BEGIN;

-- Only reset the synthetic lab dataset.
TRUNCATE TABLE
    payments,
    order_items,
    orders,
    products,
    customers
RESTART IDENTITY;

-- 10,000 customers
INSERT INTO customers (
    name,
    email,
    city,
    created_at
)
SELECT
    'Customer ' || g,
    'customer' || g || '@example.com',
    (ARRAY[
        'Jaipur',
        'Delhi',
        'Mumbai',
        'Bangalore',
        'Hyderabad',
        'Pune',
        'Chennai',
        'Kolkata'
    ])[1 + FLOOR(random() * 8)::INT],
    NOW() - random() * INTERVAL '730 days'
FROM generate_series(1, 10000) AS g;


-- 2,000 products
INSERT INTO products (
    name,
    category,
    price,
    stock
)
SELECT
    'Product ' || g,
    (ARRAY[
        'Electronics',
        'Clothing',
        'Books',
        'Sports',
        'Home',
        'Accessories'
    ])[1 + FLOOR(random() * 6)::INT],
    ROUND((100 + random() * 49900)::NUMERIC, 2),
    FLOOR(random() * 1000)::INT
FROM generate_series(1, 2000) AS g;


-- 100,000 orders
INSERT INTO orders (
    customer_id,
    status,
    total_amount,
    order_date
)
SELECT
    c.id,
    (ARRAY[
        'pending',
        'processing',
        'shipped',
        'delivered',
        'cancelled'
    ])[1 + FLOOR(random() * 5)::INT],
    0,
    c.created_at + random() * (NOW() - c.created_at)
FROM generate_series(1, 100000) AS g
JOIN customers c
    ON c.id = 1 + ((g * 7919) % 10000);


-- 200,000 order items
INSERT INTO order_items (
    order_id,
    product_id,
    quantity,
    unit_price
)
SELECT
    o.id,
    p.id,
    1 + FLOOR(random() * 5)::INT,
    p.price
FROM orders o
CROSS JOIN generate_series(1, 2) AS g
JOIN products p
    ON p.id = 1 + ((o.id * 31 + g * 17) % 2000);


-- Calculate actual order totals
UPDATE orders o
SET total_amount = totals.amount
FROM (
    SELECT
        order_id,
        SUM(quantity * unit_price) AS amount
    FROM order_items
    GROUP BY order_id
) totals
WHERE o.id = totals.order_id;


-- 100,000 payments
INSERT INTO payments (
    order_id,
    amount,
    payment_method,
    status,
    payment_date
)
SELECT
    id,
    total_amount,
    (ARRAY[
        'upi',
        'credit_card',
        'debit_card',
        'net_banking',
        'cash_on_delivery'
    ])[1 + FLOOR(random() * 5)::INT],
    CASE
        WHEN status = 'cancelled' THEN 'refunded'
        WHEN status = 'pending' THEN 'pending'
        ELSE 'completed'
    END,
    order_date
FROM orders;

COMMIT;

-- Refresh PostgreSQL planner statistics
ANALYZE;
