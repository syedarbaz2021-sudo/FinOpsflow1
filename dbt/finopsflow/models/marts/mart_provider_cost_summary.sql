
SELECT
    provider_name,
    billing_currency,

    COUNT(*) AS total_billing_records,

    COUNT(DISTINCT service_name) AS total_services,

    COUNT(DISTINCT project) AS total_projects,

    ROUND(SUM(billed_cost), 2) AS total_cloud_cost,

    ROUND(AVG(billed_cost), 2) AS average_billing_cost,

    ROUND(MAX(billed_cost), 2) AS highest_billing_cost,

    ROUND(MIN(billed_cost), 2) AS lowest_billing_cost

FROM {{ ref('stg_focus_billing') }}

GROUP BY
    provider_name,
    billing_currency
