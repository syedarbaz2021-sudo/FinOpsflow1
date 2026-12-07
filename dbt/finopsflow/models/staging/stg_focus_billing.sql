
SELECT
    id AS billing_id,

    NULLIF(TRIM(provider_name), '') AS provider_name,
    NULLIF(TRIM(service_name), '') AS service_name,
    NULLIF(TRIM(resource_name), '') AS resource_name,

    CAST(billed_cost AS DOUBLE) AS billed_cost,

    UPPER(NULLIF(TRIM(billing_currency), '')) AS billing_currency,

    TRY_CAST(
        NULLIF(TRIM(charge_period_start), '') AS DATE
    ) AS charge_period_start,

    TRY_CAST(
        NULLIF(TRIM(charge_period_end), '') AS DATE
    ) AS charge_period_end,

    NULLIF(TRIM(department), '') AS department,
    NULLIF(TRIM(project), '') AS project

FROM {{ source('finopsflow', 'focus_billing_records') }}
