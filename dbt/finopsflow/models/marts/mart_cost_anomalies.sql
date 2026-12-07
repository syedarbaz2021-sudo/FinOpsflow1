
WITH service_statistics AS (

    SELECT
        service_name,
        billing_currency,
        AVG(billed_cost) AS average_cost,
        STDDEV_POP(billed_cost) AS cost_stddev

    FROM {{ ref('stg_focus_billing') }}

    GROUP BY
        service_name,
        billing_currency

),

anomaly_detection AS (

    SELECT
        b.billing_id,
        b.provider_name,
        b.service_name,
        b.resource_name,
        b.department,
        b.project,
        b.billed_cost,
        b.billing_currency,

        s.average_cost,
        s.cost_stddev,

        ROUND(
            (b.billed_cost - s.average_cost) /
            NULLIF(s.cost_stddev, 0),
            2
        ) AS anomaly_score

    FROM {{ ref('stg_focus_billing') }} b

    JOIN service_statistics s
        ON b.service_name = s.service_name
        AND b.billing_currency = s.billing_currency

)

SELECT *

FROM anomaly_detection

WHERE anomaly_score > 1.5

ORDER BY anomaly_score DESC
