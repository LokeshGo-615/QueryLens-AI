
SELECT
    current_database(),
    current_user;


SELECT table_name
FROM information_schema.tables
WHERE table_schema = 'public'
AND table_type = 'BASE TABLE'
ORDER BY table_name;


SELECT
    tablename,
    indexname
FROM pg_indexes
WHERE schemaname = 'public'
ORDER BY tablename, indexname;


SELECT 'users' AS table_name,
       COUNT(*) AS total
FROM users

UNION ALL

SELECT 'auth_sessions', COUNT(*)
FROM auth_sessions

UNION ALL

SELECT 'query_history', COUNT(*)
FROM query_history

UNION ALL

SELECT 'saved_queries', COUNT(*)
FROM saved_queries

UNION ALL

SELECT 'query_reports', COUNT(*)
FROM query_reports;
