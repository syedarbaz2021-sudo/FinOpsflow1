# FinOpsFlow – Cloud Cost Intelligence Platform

## 1. Introduction

FinOpsFlow is a cloud cost intelligence and analytics platform designed to help organizations monitor, analyze and understand their cloud expenditure across multiple cloud providers.

The platform combines a React-based frontend, a Python FastAPI backend, DuckDB analytical database and dbt data transformation models.

It provides centralized billing analysis, interactive visualizations, cost allocation, anomaly detection and support for FOCUS-formatted billing data.

## 2. Project Objectives

The main objectives are:

- Centralize cloud billing information from multiple providers.
- Monitor cloud expenditure through interactive dashboards.
- Compare spending across cloud providers.
- Analyze costs by department.
- Identify unusual spending patterns.
- Support CSV billing data uploads.
- Process FOCUS-formatted billing records.
- Transform and summarize billing data using dbt.
- Provide useful analytical information for cloud cost management.

## 3. Technology Stack

| Technology | Purpose |
|---|---|
| React | Frontend development |
| JavaScript | Frontend functionality |
| HTML and CSS | User interface and responsive styling |
| Python | Backend programming |
| FastAPI | REST API development |
| DuckDB | Analytical database |
| dbt | Data transformation and modeling |
| SQL | Data querying and analytics |
| Git and GitHub | Source code management |

## 4. System Architecture

FinOpsFlow follows a frontend-backend-data architecture.

### Frontend Layer
The React application provides the user interface, dashboards, charts, filters, tables and data upload functionality.

### Backend Layer
The FastAPI backend processes requests from the frontend, handles billing data operations and provides analytical results through REST APIs.

### Database Layer
DuckDB stores billing records and provides an analytical database for querying cloud expenditure.

### Analytics Layer
dbt transforms billing data into staging and analytical models for provider costs, department costs and anomalies.

## 5. Main Application Modules

### 5.1 Executive Dashboard
Displays an overview of cloud expenditure, active providers, cost per user and detected anomalies. It also supports date-based filtering.

### 5.2 Cloud Costs
Provides provider-wise cloud spending analysis, including comparisons and detailed billing information.

### 5.3 Unit Economics
Presents unit-cost information based on available usage and billing data. Missing usage measurements are not treated as valid zero-cost business insights.

### 5.4 Cost Allocation
Displays cloud expenditure by department through charts and analytical summaries.

### 5.5 Anomaly Detection
Identifies unusual cloud spending using the project's configured rule-based analytical logic. Users can review detected anomalies and filter them by severity.

### 5.6 Data Management
Allows users to upload supported billing CSV files and review stored billing records.

### 5.7 FOCUS Explorer
Provides a dedicated interface for exploring FOCUS-formatted billing records, including filtering, searching and exporting data.
### 5.8 Cloud Budget Monitoring

Provides monthly cloud budget monitoring by comparing actual cloud expenditure against configured budgets. The module displays budget utilization, remaining budget and spending status. It identifies healthy, warning and exceeded budget conditions based on configured thresholds.

### 5.9 Cost Optimization Recommendations

Provides rule-based recommendations to help identify potential cloud cost-saving opportunities. Recommendations are generated from available billing information and configured analytical rules. Estimated savings are indicative and are not guaranteed.

### 5.10 Cloud Cost Forecasting

Estimates projected month-end cloud expenditure using a daily average baseline calculated from observed billing records. The module displays actual spending, daily average spending, projected remaining expenditure, provider-wise forecasts and monthly budget comparisons.

The forecast is an analytical baseline estimate, not a trained machine-learning prediction model.

### 5.11 Downloadable Analytics Reports

Provides downloadable CSV reports generated from the platform's analytical results. Users can export provider-wise cloud costs, department-wise spending and detected cost anomalies for offline review, sharing and further analysis.

The three available reports are:

- **Provider Cost Report:** Includes provider name, billing currency, billing record count, service and project counts, total cloud cost, average billing cost, and highest and lowest billing costs.
- **Department Cost Report:** Includes department name, billing currency, billing record count, provider and service counts, total department cost, and average billing cost.
- **Cost Anomaly Report:** Includes billing ID, provider, service, resource, department, project, billed cost, currency, average cost, cost standard deviation and anomaly score.

The backend converts the analytics records into CSV format and returns them as downloadable files. The React interface provides a separate download action for each report.

## 6. Data Processing Workflow

The general data processing workflow is:

1. Billing data is supplied through supported CSV files.
2. The backend validates and processes the uploaded data.
3. Billing records are stored in DuckDB.
4. dbt models transform the available billing information.
5. Analytical models generate provider summaries, department summaries and anomaly results.
6. FastAPI endpoints provide the processed information to the frontend.
7. React displays the results through dashboards, charts and tables.

Successful billing uploads trigger the configured dbt model refresh workflow.

## 7. Database Design

FinOpsFlow uses DuckDB as its analytical database.

The verified database contains the following tables:

| Table | Purpose |
|---|---|
| billing_records | Standard billing records |
| focus_billing_records | FOCUS billing records |
| stg_focus_billing | Staging model for FOCUS data |
| mart_provider_cost_summary | Provider cost summaries |
| mart_department_cost_summary | Department cost summaries |
| mart_cost_anomalies | Detected cost anomalies |

Two additional starter dbt model tables are also present in the current database.

## 8. API Overview

The FastAPI backend exposes REST endpoints for dashboard information, billing records and analytics.

Verified endpoints include:

| Method | Endpoint | Purpose |
|---|---|---|
| GET | /api/dashboard | Dashboard metrics |
| GET | /api/anomalies | Anomaly information |
| GET | /api/billing | Billing records |
| GET | /api/billing/focus | FOCUS billing records |
| GET | /api/analytics/providers | Provider analytics |
| GET | /api/analytics/departments | Department analytics |
| GET | /api/analytics/anomalies | Anomaly analytics |
| GET | /api/reports/providers.csv | Downloads provider cost report in CSV format |
| GET | /api/reports/departments.csv | Downloads department cost report in CSV format |
| GET | /api/reports/anomalies.csv | Downloads cost anomaly report in CSV format |
GET	/api/budgets	Retrieves configured cloud budgets
GET	/api/budgets/{budget_month}	Retrieves a budget for a specific month
PUT	/api/budgets	Creates or updates a monthly budget
GET	/api/analytics/optimization-recommendations	Retrieves rule-based cost optimization recommendations
GET	/api/analytics/forecast	Retrieves projected cloud spending and budget comparisons
The backend API documentation is available through FastAPI Swagger UI at `/docs` when the local backend is running.

## 9. Testing and Validation

The project has undergone frontend, backend, database and analytics verification.

### Python Validation
Python syntax compilation checks passed for:
- main.py
- database.py
- focus_normalizer.py

### Frontend Validation
- Vite production build completed successfully.
- ESLint completed without reported errors.
- The application was manually tested across its main modules.

### dbt Testing
Five data-quality tests passed:

- Not-null billing ID.
- Not-null billed cost.
- Not-null billing currency.
- Not-null provider name.
- Unique billing ID.

**Result: 5 passed, 0 warnings, 0 errors.**

### Database Validation

The verified database record counts were:

| Table | Records |
|---|---:|
| billing_records | 50 |
| focus_billing_records | 50 |
| stg_focus_billing | 50 |
| mart_provider_cost_summary | 2 |
| mart_department_cost_summary | 2 |
| mart_cost_anomalies | 5 |

### API Validation
The following endpoints returned successful HTTP 200 responses during testing:
- Dashboard API
- Provider analytics API
- Department analytics API
- Anomaly analytics API
- Billing API
- FOCUS billing API

### Frontend Integration
The Dashboard, Cloud Costs, Cost Allocation, Anomalies and Data Management sections were manually checked and loaded successfully.

### Budget and Optimization API Validation

- Monthly budget retrieval and update endpoints were implemented.
- Budget utilization and spending status calculations were verified.
- Cost optimization recommendations API returned rule-based opportunities.
- Cloud cost forecasting API returned a successful HTTP 200 response.
- Forecast calculations were checked against the available November 2026 billing records.
- Provider-wise actual and projected spending were verified.
- The forecast dashboard was manually checked for correct data display.

**Forecast Validation Result:** The API successfully calculated a daily average of ₹26,054 and projected month-end spending of ₹7,81,620 from the available 10 days of billing data. The projection is a baseline estimate, not a guarantee.

### Analytics Reports Validation

The three downloadable report endpoints were tested through the FastAPI Swagger interface.

| Report | HTTP Status | Records Returned |
|---|---:|---:|
| Provider Cost Report | 200 OK | 2 |
| Department Cost Report | 200 OK | 2 |
| Cost Anomaly Report | 200 OK | 5 |

The exported records were checked against the existing analytics results. They represented two cloud providers, two departments and five detected anomalies from the available 50 billing records. The dataset's total cloud expenditure remained ₹2,60,540.

The Python backend syntax check passed, and the Vite production build completed successfully. The build displayed a JavaScript bundle-size warning, but no build failure occurred.

The backend endpoints were verified successfully. The frontend download controls are implemented; their browser-based download behavior should be confirmed during the final UI smoke test.

## 10. Current Limitations

- The current project uses sample billing data for demonstration and testing.
- Unit economics depends on the availability of valid usage measurements.
- Anomaly detection is rule-based; it is not currently a trained machine-learning model.
- Production deployment with persistent database storage requires additional configuration.
- The frontend production build reports a large JavaScript bundle warning, which can be addressed through performance optimization.
- Cost optimization recommendations use configured rules and available billing data. Estimated savings are indicative, may overlap, and are not guaranteed.
- Cloud cost forecasting currently uses a daily average baseline. It assumes observed spending continues at a similar rate and does not use a trained machine-learning model.
## 11. Future Enhancements

Potential future improvements include:

- Integration with real cloud billing sources.
- Additional cloud provider support.
- Improved anomaly detection and evaluation.
- Dashboard performance optimization.
- Authentication and role-based access control, if required.
- Production deployment with persistent storage.
- Expanded analytics and reporting.

## 12. Conclusion

FinOpsFlow demonstrates how modern web technologies and analytical tools can be combined to build a cloud cost intelligence platform.

The project integrates React, FastAPI, DuckDB and dbt to provide centralized billing analysis, cost allocation, interactive dashboards and anomaly detection.

The completed implementation provides a foundation for further development into a more comprehensive cloud financial management solution.
