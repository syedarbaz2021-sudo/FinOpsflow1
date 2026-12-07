# FinOpsFlow – Cloud Cost Intelligence Platform

**FinOpsFlow** is a cloud cost intelligence platform designed to help organizations monitor, analyze and optimize their cloud spending across multiple cloud providers.

The application provides interactive dashboards, cost allocation, anomaly detection and billing data analysis using a combination of React, FastAPI, DuckDB and dbt.

## Project Overview

FinOpsFlow helps users understand their cloud expenditure through centralized billing analytics and interactive visualizations.

It supports standard billing CSV files and FOCUS-formatted billing data.

## Key Features

- **Executive Dashboard:** View total cloud spending, active cloud providers, cost per active user and detected anomalies.
- **Cloud Cost Analytics:** Compare spending across cloud providers.
- **Cost Allocation:** Analyze cloud expenditure by department.
- **Anomaly Detection:** Identify unusual cloud spending and filter anomalies by severity.
- **Billing Management:** Upload and process billing CSV files.
- **FOCUS Support:** Upload and analyze FOCUS-formatted billing records.
- **Date Filtering:** Analyze costs over selected date ranges.
- **Automated Data Transformation:** Rebuild dbt models after successful billing uploads.
- **Interactive Visualizations:** Explore cloud spending through charts and tables.

## Technology Stack

| Technology | Purpose |
|---|---|
| React | Frontend dashboard |
| Python | Backend programming |
| FastAPI | REST API development |
| DuckDB | Analytical database |
| dbt | Data transformation and modeling |
| SQL | Data analysis and transformations |
| JavaScript | Frontend functionality |
| HTML & CSS | User interface and styling |

## Project Architecture

```text
FinOpsFlow/
│
├── backend/
│   ├── main.py
│   ├── database.py
│   └── finopsflow.duckdb
│
├── frontend/
│   └── src/
│       └── App.jsx
│
├── dbt/
│   └── finopsflow/
│       └── models/
│           ├── staging/
│           └── marts/
│
├── data/
├── docs/
├── start_finopsflow.bat
└── README.md
```

## Application Modules

### 1. Executive Dashboard
Provides an overview of cloud spending, provider activity, spending trends and detected anomalies.

### 2. Cloud Costs
Displays provider-wise