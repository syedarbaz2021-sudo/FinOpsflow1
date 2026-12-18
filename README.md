FinOpsFlow – Cloud Cost Intelligence Platform

FinOpsFlow is a cloud cost intelligence platform designed to help organizations monitor, analyze, and understand their cloud spending across multiple cloud providers.

The application combines interactive dashboards, billing data processing, cost allocation, and rule-based anomaly detection using React, FastAPI, DuckDB, and dbt.

Project Overview

FinOpsFlow provides a centralized view of cloud expenditure through billing data analytics and interactive visualizations.

It supports CSV billing uploads, including FOCUS-formatted billing records, and transforms uploaded data into analytical models for reporting.

The current project uses sample billing data for demonstration and testing. Live cloud-provider billing integrations are not currently implemented.

## Key Features

- **Executive Dashboard:** View total cloud spending, active cloud providers, cost-per-user metrics, and detected anomalies.
- **Cloud Cost Analytics:** Compare cloud expenditure across providers.
- **Cost Allocation:** Analyze spending by department.
- **Anomaly Detection:** Identify unusual spending patterns using rule-based detection.
- **Billing Management:** Upload and validate billing CSV files.
- **FOCUS Support:** Process and analyze FOCUS-formatted billing records.
- **Date Filtering:** Explore spending over selected date ranges.
- **Automated Data Transformation:** Rebuild dbt models after successful billing uploads.
- **Interactive Visualizations:** Explore cloud spending through charts, tables, and filters.
- **Responsive Interface:** Access the dashboard across different screen sizes.
- **Cloud Budget Monitoring:** Track monthly budgets, utilization, remaining budgets, and spending status.
- **Cost Optimization Recommendations:** Identify potential cost-saving opportunities using rule-based billing analysis.
- **Cloud Cost Forecasting:** Estimate month-end cloud expenditure using daily average spending and provider-wise projections.
Technology Stack
| Technology | Purpose |
|---|---|
| React | Frontend dashboard |
| JavaScript | Frontend functionality |
| HTML and CSS | User interface and styling |
| Python | Backend programming |
| FastAPI | REST API development |
| DuckDB | Analytical database |
| dbt | Data transformation and modeling |
| SQL | Data analysis and transformations |

Project Architecture

FinOpsFlow/
│
├── backend/
│   ├── main.py
│   ├── database.py
│   └── finopsflow.duckdb
│
├── frontend/
│   └── src/
│
├── dbt/
│   └── finopsflow/
│       └── models/
│           ├── staging/
│           └── marts/
│
├── data/
├── docs/
│   ├── PROJECT_DOCUMENTATION.md
│   └── PROJECT_REPORT.md
│
├── start_finopsflow.bat
└── README.md
Application Modules

1. Executive Dashboard

Provides an overview of cloud expenditure, provider activity, spending trends, and detected anomalies.

2. Cloud Costs

Displays provider-wise spending summaries, comparisons, and billing information.

3. Unit Economics

Presents usage-related cost metrics where the required usage data is available.

4. Cost Allocation

Displays department-wise cloud expenditure to help understand how costs are distributed across the organization.

5. Anomalies

Displays unusual spending records identified by the project's rule-based anomaly detection logic.

6. Data Management

Allows users to upload billing CSV files and review billing data processing and validation.

7. FOCUS Explorer

Provides access to FOCUS-formatted billing records for exploring standardized billing information.

8. Cloud Budget Monitoring

Tracks monthly cloud budgets, actual expenditure, budget utilization, remaining budget, and spending status.

9. Cost Optimization

Provides rule-based recommendations to identify potential cloud cost-saving opportunities. Estimated savings are indicative and not guaranteed.

10. Cloud Cost Forecasting

Estimates projected month-end cloud expenditure using a daily average baseline. Displays actual spending, projected spending, provider-wise forecasts, and monthly budget comparisons. It is not a trained machine-learning model.
Backend API

The backend exposes REST API endpoints for dashboard data, billing records, provider analytics, department analytics, and anomaly information.

| Method | Endpoint | Purpose |
|---|---|---|
| GET | `/api/dashboard` | Retrieve dashboard metrics |
| GET | `/api/anomalies` | Retrieve anomaly records |
| GET | `/api/billing` | Retrieve billing records |
| GET | `/api/billing/focus` | Retrieve FOCUS billing records |
| GET | `/api/analytics/providers` | Retrieve provider analytics |
| GET | `/api/analytics/departments` | Retrieve department analytics |
| GET | `/api/analytics/anomalies` | Retrieve anomaly analytics |
| POST | `/api/dashboard/upload` | Upload billing CSV data |
GET	/api/budgets	Retrieve configured cloud budgets
GET	/api/budgets/{budget_month}	Retrieve a specific monthly budget
PUT	/api/budgets	Create or update a monthly budget
GET	/api/analytics/optimization-recommendations	Retrieve cost optimization recommendations
GET	/api/analytics/forecast	Retrieve cloud spending forecasts
Interactive API documentation is available through FastAPI Swagger UI at "/docs" when the backend is running.

Data Transformation

The project uses dbt to transform billing data into analytical models.

Key models include:

- "stg_focus_billing"
- "mart_provider_cost_summary"
- "mart_department_cost_summary"
- "mart_cost_anomalies"

These models support provider-level reporting, department-level cost allocation, and anomaly analysis.

Running the Project Locally

Prerequisites

- Windows operating system
- Python installed
- Node.js and npm installed

1. Clone the Repository

git clone https://github.com/syedarbaz2021-sudo/FinOpsflow1.git
cd FinOpsflow1

2. Start the Backend

Open a terminal:

cd backend

Activate the existing virtual environment:

.venv\Scripts\activate

Start the FastAPI server:

python -m uvicorn main:app --reload

3. Start the Frontend

Open another terminal:

cd frontend
npm install
npm run dev

Open the local frontend URL displayed in the terminal.

Alternatively, use the "start_finopsflow.bat" launcher from the project root if the local environment is already configured.

Testing and Validation

The project has been tested through:

- Python backend syntax validation.
- FastAPI endpoint testing.
- CSV upload and validation checks.
- Frontend production build.
- Frontend lint checks.
- dbt model execution.
- dbt data quality tests.
- Manual testing of application pages and filters.

The dbt data quality tests completed successfully in the tested environment.

Current Limitations

- The application currently uses sample billing data for demonstration.
- Direct AWS and Azure billing integrations are not implemented.
- Anomaly detection uses rule-based logic rather than a trained machine learning model.
- Unit economics metrics depend on the availability of usage and active-user data.
- Production deployment and live billing ingestion remain future enhancements.

Future Enhancements

- Integrate real AWS and Azure billing data.
- Add authentication and role-based access.
- Improve anomaly detection with machine learning.
- Expand cost forecasting and optimization recommendations.
- Add production deployment with persistent database storage.
- Improve reporting and downloadable analytics.

Project Documentation

Additional project information is available in the "docs" folder:

- "PROJECT_DOCUMENTATION.md" – Technical documentation.
- "PROJECT_REPORT.md" – Project report and implementation details.

Conclusion

FinOpsFlow demonstrates how modern web technologies and analytical tools can be combined to build a cloud cost intelligence platform. It provides a foundation for centralized billing analysis, cost allocation, and anomaly identification, with opportunities for future integration and enhancement.

---

Project: FinOpsFlow – Cloud Cost Intelligence Platform
Repository: https://github.com/syedarbaz2021-sudo/FinOpsflow1
Developer: Syed Arbaz