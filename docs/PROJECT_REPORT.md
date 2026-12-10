FINOPSFLOW

Cloud Cost Intelligence Platform

Individual Project Report

Organization: Infotact Solutions
Project Duration: 5 December 2026 – 5 January 2027
Project Role: Individual Project Developer / Data Associate L1 Intern
Project Type: Individual Project Submission
Project Domain: Cloud Financial Management and Data Analytics

Submitted by:
Syed Arbaz
BCA Student
Sarada Vilas College, Mysuru

GitHub Repository:
https://github.com/Infotact/Finopsflow1

---

1. Abstract

FinOpsFlow is a cloud cost intelligence platform developed to help organizations monitor, analyze and understand their cloud expenditure across multiple cloud providers.

Organizations increasingly depend on cloud services, making it important to monitor their spending and identify unusual cost patterns. FinOpsFlow addresses this need through centralized billing data management, interactive dashboards, cost allocation and anomaly detection.

The system uses React for frontend development, Python and FastAPI for backend development, DuckDB for analytical data storage, and dbt for data transformation and analytics.

The platform supports standard billing CSV files and FOCUS-formatted billing data. It provides provider-wise and department-wise cost summaries, anomaly analysis and interactive data exploration.

The project was independently implemented by me, covering the development process from initial project setup and data preparation to backend development, database integration, analytics, frontend development and testing.

The project demonstrates the integration of frontend development, backend API development, database management and analytical data engineering into one application.

2. Introduction

Cloud computing allows organizations to access computing resources without maintaining all infrastructure themselves. However, cloud expenditure can become difficult to monitor when services are distributed across multiple providers and departments.

FinOpsFlow is designed to simplify cloud cost monitoring by providing a centralized platform for billing analysis and visualization.

The application processes billing information, transforms it into analytical datasets and displays the results through an interactive dashboard.

I developed this project independently as part of my internship project at Infotact Solutions, applying concepts from software development, Python programming, database management and data analytics.

3. Problem Statement

Organizations using multiple cloud providers may face difficulties such as:

- Lack of centralized cloud billing information.
- Difficulty comparing costs across providers.
- Limited visibility into departmental expenditure.
- Challenges identifying unusual spending patterns.
- Manual processing of billing information.
- Difficulty exploring large billing datasets.

FinOpsFlow aims to address these challenges through a centralized cloud cost analytics platform.

4. Project Objectives

The primary objectives are:

1. Develop a centralized cloud cost monitoring platform.
2. Support multiple cloud billing datasets.
3. Provide interactive cloud spending dashboards.
4. Analyze expenditure across cloud providers.
5. Allocate cloud costs by department.
6. Identify unusual spending using configured anomaly detection rules.
7. Support CSV billing data uploads.
8. Integrate FOCUS-formatted billing data.
9. Transform billing data using dbt.
10. Provide analytical results through REST APIs.

5. Project Scope

The project focuses on developing a working prototype for cloud billing analysis.

The scope includes:

- Billing data ingestion through CSV uploads.
- FOCUS billing data exploration.
- Analytical database integration.
- Provider-wise spending summaries.
- Department-wise cost allocation.
- Rule-based anomaly detection.
- Interactive dashboards and visualizations.
- Data filtering and exploration.
- Backend API integration.

Direct live integrations with cloud provider billing accounts are not part of the currently verified implementation.

6. Technologies Used

Technology| Application
React| Frontend interface
JavaScript| Frontend functionality
HTML| Page structure
CSS| Styling and responsive design
Python| Backend programming
FastAPI| REST API development
DuckDB| Analytical data storage
dbt| Data transformation
SQL| Data querying and analytics
Git| Version control
GitHub| Source code hosting

7. System Architecture

FinOpsFlow uses a layered architecture.

7.1 Frontend Layer

The frontend is developed using React. It provides the user interface, dashboards, charts, data tables, filters and billing upload functionality.

7.2 Backend Layer

The backend is developed using Python and FastAPI. It processes application requests, manages billing operations and exposes analytical information through REST endpoints.

7.3 Database Layer

DuckDB is used to store billing information and support analytical queries.

7.4 Data Transformation Layer

dbt is used to organize and transform billing data into staging and analytical models.

7.5 Data Flow

Billing CSV Upload → Backend Validation and Processing → DuckDB Storage → dbt Transformation → Analytical Models → FastAPI APIs → React Dashboard.

8. Modules Description

8.1 Executive Dashboard

Displays overall cloud spending, active cloud providers, cost per user and detected anomalies. Users can filter dashboard information by date range.

8.2 Cloud Costs

Provides cloud provider spending analysis and allows users to explore provider-wise costs through charts and tables.

8.3 Unit Economics

Displays unit-cost information using available usage and billing measurements. Missing usage measurements are not treated as meaningful business metrics.

8.4 Cost Allocation

Provides department-wise cloud spending analysis and visual summaries.

8.5 Anomaly Detection

Identifies unusual spending using configured rule-based analytical logic. Users can review detected anomalies and apply severity filters.

8.6 Data Management

Allows users to upload supported billing CSV files and review stored billing records.

8.7 FOCUS Explorer

Allows users to explore FOCUS-formatted billing records using search, filters and export functionality.

9. Database Design

The application uses DuckDB as its analytical database.

The following tables and models were verified in the project database:

Table / Model Name| Description
billing_records| Standard billing information
focus_billing_records| FOCUS billing information
stg_focus_billing| Staging data model
mart_provider_cost_summary| Provider-wise cost summary
mart_department_cost_summary| Department-wise cost summary
mart_cost_anomalies| Anomaly analysis results

Two additional starter dbt model tables are also present in the database.

10. API Implementation

FastAPI provides REST endpoints for frontend communication and analytical data retrieval.

HTTP Method| Endpoint| Description
GET| /api/dashboard| Dashboard metrics
GET| /api/anomalies| Anomaly information
POST| /api/dashboard/upload| Billing CSV upload
GET| /api/billing| Billing records
GET| /api/billing/focus| FOCUS billing records
GET| /api/analytics/providers| Provider analytics
GET| /api/analytics/departments| Department analytics
GET| /api/analytics/anomalies| Anomaly analytics

The API documentation is accessible through FastAPI Swagger UI at "/docs" while the backend is running.

11. Individual Implementation Methodology

I independently implemented the project using an iterative development and testing approach.

Phase 1: Project Setup

- Created the project directory structure.
- Configured the React frontend.
- Configured the Python backend.
- Prepared the DuckDB database.
- Configured the dbt project.
- Organized the development environment.

Phase 2: Backend Development

- Developed FastAPI endpoints.
- Implemented billing data operations.
- Integrated database queries.
- Added CSV processing and validation.
- Implemented the billing upload workflow.

Phase 3: Data Analytics

- Developed dbt staging models.
- Developed provider and department cost summaries.
- Implemented anomaly analysis.
- Added data-quality tests.
- Integrated dbt transformations with the upload workflow.

Phase 4: Frontend Development

- Developed the executive dashboard.
- Created provider and department analytics pages.
- Implemented anomaly analysis views.
- Added billing management and FOCUS Explorer.
- Developed responsive layouts and filters.
- Connected frontend components with backend APIs.

Phase 5: Integration and Testing

- Connected frontend components to backend APIs.
- Tested billing data retrieval.
- Tested dbt transformations.
- Verified database records.
- Tested CSV upload validation.
- Performed production build and lint checks.
- Manually tested all seven application pages.

12. Testing and Results

The project underwent syntax, build, database, API and application-level verification.

12.1 Python Syntax Testing

Python compilation checks were performed on:

- main.py
- database.py
- focus_normalizer.py

Result: Passed.

12.2 Frontend Testing

The React frontend was tested using:

- "npm run build"
- "npm run lint"

Result: Production build successful and ESLint completed without reported errors.

A large JavaScript bundle warning remains a potential optimization item.

12.3 dbt Testing

Five dbt data-quality tests were executed.

Test| Result
Not-null billing ID| Passed
Not-null billed cost| Passed
Not-null billing currency| Passed
Not-null provider name| Passed
Unique billing ID| Passed

Overall Result: 5 passed, 0 warnings, 0 errors.

12.4 Database Verification

The following record counts were verified during the test run:

Table| Records
billing_records| 50
focus_billing_records| 50
stg_focus_billing| 50
mart_provider_cost_summary| 2
mart_department_cost_summary| 2
mart_cost_anomalies| 5

These counts represent the verified demonstration dataset at the time of testing.

12.5 API Testing

The following endpoints returned HTTP 200 OK during testing:

- Dashboard API
- Provider analytics API
- Department analytics API
- Anomaly analytics API
- Billing API
- FOCUS billing API

Valid CSV upload and analytics refresh were also tested successfully.

Invalid input tests included non-CSV files, empty CSV files, unsupported headers and header-only files.

12.6 Frontend Integration Testing

All seven application pages were manually reviewed:

1. Executive Dashboard
2. Cloud Costs
3. Unit Economics
4. Cost Allocation
5. Anomalies
6. Data Management
7. FOCUS Explorer

The pages, primary charts, tables and relevant filtering workflows were verified during application testing.

13. Model Evaluation

The current anomaly detection implementation uses configured analytical rules rather than a trained machine-learning model.

During the verification process, the anomaly analytics table contained five detected records.

Since the project does not currently use a trained predictive model with labeled evaluation data, machine-learning metrics such as accuracy, precision, recall and F1-score are not reported.

Future evaluation can include labeled test datasets, false-positive analysis and comparison of detected anomalies against known spending patterns.

14. Individual Contribution and Learning Outcomes

I independently handled the implementation and verification of the FinOpsFlow application.

My responsibilities included:

- Project planning and environment setup.
- Frontend development using React.
- Backend development using Python and FastAPI.
- Database integration using DuckDB.
- Data transformation and analytics using dbt and SQL.
- Billing CSV processing and validation.
- Dashboard development and API integration.
- Application testing and debugging.
- Git version control and GitHub repository management.
- Technical documentation and project preparation.

Learning Outcomes

Through this project, I gained practical experience in:

- Full-stack application development.
- REST API design and integration.
- Database management and analytical querying.
- Data engineering and transformation workflows.
- Interactive dashboard development.
- CSV processing and data validation.
- Debugging and software testing.
- Version control using Git and GitHub.

The project improved my understanding of how frontend, backend and data analytics technologies work together in a complete software application.

15. Limitations

The current implementation has the following limitations:

- The project currently uses demonstration billing datasets.
- Live cloud billing account integrations require additional development.
- Unit economics depends on the availability of usage measurements.
- Anomaly detection currently uses rule-based logic.
- Production deployment requires persistent database storage configuration.
- Frontend bundle optimization remains a possible improvement.

16. Future Enhancements

Potential improvements include:

1. Live cloud billing integrations.
2. Support for additional cloud providers.
3. Advanced anomaly detection and model evaluation.
4. Improved dashboard performance.
5. Authentication and role-based access control.
6. Production deployment with persistent storage.
7. Expanded reporting and export features.
8. Automated billing data ingestion and scheduled analysis.

17. Conclusion

FinOpsFlow demonstrates the development of a cloud cost intelligence platform using modern frontend, backend and data analytics technologies.

The application integrates React, FastAPI, DuckDB and dbt to provide centralized billing analysis, cloud cost visualization, department-wise cost allocation and anomaly detection.

I independently implemented the application workflow, covering data ingestion, analytical transformations, API integration, interactive visualization and testing.

The project successfully demonstrates an end-to-end cloud cost analytics prototype using demonstration billing data and provides a foundation for future improvements and real-world cloud financial management use cases.

18. References

1. React Documentation: https://react.dev/
2. FastAPI Documentation: https://fastapi.tiangolo.com/
3. DuckDB Documentation: https://duckdb.org/docs/
4. dbt Documentation: https://docs.getdbt.com/
5. FOCUS Specification: https://focus.finops.org/
6. GitHub Repository: 
https://github.com/syedarbaz2021-sudo/FinOpsflow1
---
