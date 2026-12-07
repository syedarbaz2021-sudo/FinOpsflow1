
SELECT
    department,
    billing_currency,

    COUNT(*) AS total_billing_records,

    COUNT(DISTINCT provider_name) AS total_providers,

    COUNT(DISTINCT service_name) AS total_services,

    ROUND(SUM(billed_cost), 2) AS total_department_cost,

    ROUND(AVG(billed_cost), 2) AS average_billing_cost

FROM {{ ref('stg_focus_billing') }}

GROUP BY
    department,
    billing_currency

ORDER BY
    total_department_cost DESC
