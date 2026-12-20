import subprocess
import csv
import io

from fastapi.responses import StreamingResponse
from pathlib import Path
from contextlib import asynccontextmanager

from fastapi import FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel, Field
from datetime import date, datetime, timedelta
from focus_normalizer import normalize_billing_records


from database import (
    initialize_database,
    initialize_department_active_users,
    save_billing_records,
    get_billing_records,
    save_focus_billing_records,
    get_focus_billing_records,
    get_provider_cost_summary,
    get_department_cost_summary,
    get_department_active_users,
    get_cost_anomalies,
    get_cloud_budget,
    save_cloud_budget,
    get_all_cloud_budgets
)
class CloudBudgetRequest(BaseModel):
    budget_month: str = Field(
        ...,
        pattern=r"^\d{4}-(0[1-9]|1[0-2])$",
        description="Budget month in YYYY-MM format"
    )
    budget_amount: float = Field(
        ...,
        gt=0,
        description="Monthly cloud budget in INR"
    )
# Rebuild dbt models after new billing data is uploaded.
PROJECT_ROOT = Path(__file__).resolve().parent.parent
DBT_PROJECT_DIR = PROJECT_ROOT / "dbt" / "finopsflow"
DBT_EXECUTABLE = PROJECT_ROOT / "backend" / ".venv" / "Scripts" / "dbt.exe"


def rebuild_dbt_models():
    result = subprocess.run(
        [
            str(DBT_EXECUTABLE),
            "build",
            "--project-dir",
            str(DBT_PROJECT_DIR),
        ],
        capture_output=True,
        text=True,
        timeout=120,
    )

    if result.returncode != 0:
        raise RuntimeError(
            f"dbt build failed:\n{result.stdout}\n{result.stderr}"
        )
@asynccontextmanager
async def lifespan(app: FastAPI):
    initialize_database()
    initialize_department_active_users()
    yield


app = FastAPI(
    title="FinOpsFlow API",
    description="Cloud Cost Intelligence and Unit Economics Engine",
    version="1.0.0",
    lifespan=lifespan
)


# React frontend connection
app.add_middleware(
    CORSMiddleware,
    allow_origins=[
        "http://localhost:5173",
        "http://127.0.0.1:5173"
    ],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"]
)


@app.get("/")
def home():
    return {
        "message": "FinOpsFlow API is running",
        "database": "DuckDB connected"
    }



@app.get("/api/dashboard")
def get_dashboard():
    try:
        records = get_billing_records()

        # Calculate total cloud cost
        total_cost = sum(
            float(record.get("cost") or 0)
            for record in records
        )

        # Count active providers
        providers = {
            record.get("provider")
            for record in records
            if record.get("provider")
        }

        # Calculate average daily active users
        daily_users = {}

        for record in records:
            date = record.get("date")

            if date and date not in daily_users:
                daily_users[date] = int(
                    record.get("active_users") or 0
                )

        average_daily_active_users = (
            sum(daily_users.values()) / len(daily_users)
            if daily_users else 0
        )

        # Calculate median cost for each service
        service_groups = {}

        for record in records:
            service = record.get("service") or "Unknown"
            amount = float(record.get("cost") or 0)

            if amount > 0:
                service_groups.setdefault(service, []).append(amount)

        service_baselines = {}

        for service, costs in service_groups.items():
            costs.sort()
            middle = len(costs) // 2

            if len(costs) % 2 == 0:
                median = (costs[middle - 1] + costs[middle]) / 2
            else:
                median = costs[middle]

            service_baselines[service] = median

        # Detect anomalies using the React rules
        detected_anomalies = 0

        for record in records:
            service = record.get("service") or "Unknown"
            amount = float(record.get("cost") or 0)
            baseline = service_baselines.get(service, 0)

            if baseline > 0 and amount >= baseline * 1.2:
                detected_anomalies += 1

        return {
            "total_cloud_cost": round(total_cost, 2),
            "active_providers": len(providers),
            "cost_per_user": round(
                total_cost / average_daily_active_users, 3
            ) if average_daily_active_users else 0,
            "detected_anomalies": detected_anomalies,
            "uploaded_records": len(records)
        }

    except Exception as error:
        raise HTTPException(
            status_code=500,
            detail=f"Dashboard error: {error}"
        )

@app.get("/api/anomalies")
def get_anomalies():
    try:
        records = get_billing_records()

        # Group positive costs by service
        service_groups = {}

        for record in records:
            service = record.get("service") or "Unknown"
            amount = float(record.get("cost") or 0)

            if amount > 0:
                service_groups.setdefault(service, []).append(amount)

        # Calculate median baseline for each service
        service_baselines = {}

        for service, costs in service_groups.items():
            costs.sort()
            middle = len(costs) // 2

            if len(costs) % 2 == 0:
                median = (costs[middle - 1] + costs[middle]) / 2
            else:
                median = costs[middle]

            service_baselines[service] = median

        # Build complete anomaly details
        anomalies = []

        for index, record in enumerate(records, start=1):
            service = record.get("service") or "Unknown"
            amount = float(record.get("cost") or 0)
            baseline = service_baselines.get(service, 0)

            if baseline > 0 and amount >= baseline * 1.2:
                increase = ((amount - baseline) / baseline) * 100
                potential_savings = round(amount - baseline, 2)

                severity = (
                    "High" if increase >= 100
                    else "Medium" if increase >= 50
                    else "Low"
                )

                anomalies.append({
                    "id": index,
                    "date": record.get("date"),
                    "provider": record.get("provider"),
                    "service": service,
                    "resource": record.get("resource"),
                    "amount": amount,
                    "expectedCost": round(baseline, 2),
                    "increase": round(increase, 2),
                    "potentialSavings": potential_savings,
                    "severity": severity
                })

        return {
            "total_anomalies": len(anomalies),
            "anomalies": anomalies
        }

    except Exception as error:
        raise HTTPException(
            status_code=500,
            detail=f"Anomaly detection error: {error}"
        )


@app.post("/api/dashboard/upload")
def upload_billing_data(records: list[dict]):
    if not records:
        raise HTTPException(
            status_code=400,
            detail="No billing records provided"
        )

    try:
        # 1. Normalize and validate the incoming records
        normalized_records = normalize_billing_records(records)

        # 2. Save original billing records
        save_billing_records(records)

        # 3. Save normalized FOCUS records separately
        save_focus_billing_records(normalized_records)
        # 3.5 Rebuild dbt models using the latest uploaded data
        rebuild_dbt_models()
        # 4. Retrieve original records
        saved_records = get_billing_records()

        total_cost = sum(
            float(record.get("cost") or 0)
            for record in saved_records
        )

        providers = {
            record.get("provider")
            for record in saved_records
            if record.get("provider")
        }

        return {
            "message": "Billing and FOCUS data saved successfully",
            "total_cloud_cost": round(total_cost, 2),
            "active_providers": len(providers),
            "uploaded_records": len(saved_records),
            "focus_validated_records": len(normalized_records)
        }

    except (ValueError, TypeError) as error:
        raise HTTPException(
            status_code=400,
            detail=f"Invalid billing data: {error}"
        )

    except Exception as error:
        raise HTTPException(
            status_code=500,
            detail=f"Upload failed: {error}"
        )
@app.get("/api/billing")
def get_all_billing_records():
    try:
        return get_billing_records()

    except Exception as error:
        raise HTTPException(
            status_code=500,
            detail=f"Could not retrieve billing records: {error}"
        )


@app.get("/api/analytics/data-quality")
def get_billing_data_quality():
    try:
        records = get_billing_records()

        total_records = len(records)

        if total_records == 0:
            return {
                "total_records": 0,
                "quality_score": 100,
                "records_with_issues": 0,
                "missing_fields": 0,
                "invalid_dates": 0,
                "negative_costs": 0,
                "duplicate_records": 0,
                "issues": []
            }

        required_fields = [
            "date",
            "provider",
            "service",
            "resource",
            "cost",
            "department",
            "project"
        ]

        issues = []
        missing_fields = 0
        invalid_dates = 0
        negative_costs = 0
        duplicate_records = 0

        seen_records = set()

        for record in records:
            record_issues = []

            # Check missing or placeholder fields
            for field in required_fields:
                value = record.get(field)

                if value is None or str(value).strip().lower() in [
                    "", "unknown", "unassigned", "none", "null"
                ]:
                    missing_fields += 1
                    record_issues.append(f"Missing or invalid {field}")

            # Check billing date
            try:
                datetime.strptime(str(record.get("date")), "%Y-%m-%d")
            except (ValueError, TypeError):
                invalid_dates += 1
                record_issues.append("Invalid billing date")

            # Check negative cost
            try:
                cost = float(record.get("cost"))
                if cost < 0:
                    negative_costs += 1
                    record_issues.append("Negative billing cost")
            except (ValueError, TypeError):
                record_issues.append("Invalid billing cost")

            # Check possible duplicate records
            duplicate_key = tuple(
                str(record.get(field, "")).strip().lower()
                for field in [
                    "date", "provider", "service",
                    "resource", "cost", "department", "project"
                ]
            )

            if duplicate_key in seen_records:
                duplicate_records += 1
                record_issues.append("Possible duplicate record")
            else:
                seen_records.add(duplicate_key)

            if record_issues:
                issues.append({
                    "record_id": record.get("id"),
                    "provider": record.get("provider"),
                    "service": record.get("service"),
                    "issues": record_issues
                })

        records_with_issues = len(issues)

        quality_score = round(
            ((total_records - records_with_issues) / total_records) * 100,
            2
        )

        return {
            "total_records": total_records,
            "quality_score": quality_score,
            "records_with_issues": records_with_issues,
            "missing_fields": missing_fields,
            "invalid_dates": invalid_dates,
            "negative_costs": negative_costs,
            "duplicate_records": duplicate_records,
            "issues": issues
        }

    except Exception as error:
        raise HTTPException(
            status_code=500,
            detail=f"Data quality analysis error: {error}"
        )



@app.get("/api/billing/focus")
def get_focus_billing_records_endpoint():
    try:
        records = get_focus_billing_records()

        return {
            "message": "Stored FOCUS billing records retrieved successfully",
            "total_records": len(records),
            "data": records
        }

    except Exception as error:
        raise HTTPException(
            status_code=500,
            detail=f"Could not retrieve FOCUS records: {error}"
        )
@app.get("/api/analytics/providers")
def get_provider_analytics():
    try:
        return get_provider_cost_summary()
    except Exception as error:
        raise HTTPException(
            status_code=500,
            detail=f"Provider analytics error: {error}"
        )


@app.get("/api/analytics/departments")
def get_department_analytics():
    try:
        return get_department_cost_summary()
    except Exception as error:
        raise HTTPException(
            status_code=500,
            detail=f"Department analytics error: {error}"
        )


@app.get("/api/analytics/anomalies")
def get_anomaly_analytics():
    try:
        return get_cost_anomalies()
    except Exception as error:
        raise HTTPException(status_code=500, detail=f"Anomaly analytics error: {error}")


@app.get("/api/analytics/insights")
def get_cloud_spending_insights():
    try:
        providers = get_provider_cost_summary()
        departments = get_department_cost_summary()
        anomalies = get_cost_anomalies()

        if not providers or not departments:
            return {
                "has_data": False,
                "message": "Upload billing data to generate cloud spending insights.",
                "provider_insights": [],
                "department_insights": [],
                "anomaly_insights": {
                    "total_anomalies": 0,
                    "highest_anomaly_score": 0
                }
            }

        provider_insights = []
        department_insights = []

        # Provider spending insights
        for currency in set(
            item["billing_currency"] for item in providers
        ):
            currency_providers = [
                item for item in providers
                if item["billing_currency"] == currency
            ]

            currency_total = sum(
                float(item["total_cloud_cost"] or 0)
                for item in currency_providers
            )

            for item in currency_providers:
                cost = float(item["total_cloud_cost"] or 0)

                provider_insights.append({
                    "provider": item["provider_name"],
                    "currency": currency,
                    "total_cost": cost,
                    "spending_share": round(
                        cost / currency_total * 100, 2
                    ) if currency_total else 0
                })

        # Department spending insights
        for currency in set(
            item["billing_currency"] for item in departments
        ):
            currency_departments = [
                item for item in departments
                if item["billing_currency"] == currency
            ]

            currency_total = sum(
                float(item["total_department_cost"] or 0)
                for item in currency_departments
            )

            for item in currency_departments:
                cost = float(item["total_department_cost"] or 0)

                department_insights.append({
                    "department": item["department"],
                    "currency": currency,
                    "total_cost": cost,
                    "spending_share": round(
                        cost / currency_total * 100, 2
                    ) if currency_total else 0
                })

        highest_anomaly_score = max(
            (
                float(item["anomaly_score"] or 0)
                for item in anomalies
            ),
            default=0
        )

        return {
            "has_data": True,
            "provider_insights": provider_insights,
            "department_insights": department_insights,
            "anomaly_insights": {
                "total_anomalies": len(anomalies),
                "highest_anomaly_score": highest_anomaly_score
            }
        }

    except Exception as error:
        raise HTTPException(
            status_code=500,
            detail=f"Cloud spending insights error: {error}"
        )

def create_csv_response(data, filename):
    """Convert analytics records into a downloadable CSV response."""

    output = io.StringIO()

    if data:
        fieldnames = list(data[0].keys())
        writer = csv.DictWriter(
            output,
            fieldnames=fieldnames,
            extrasaction="ignore"
        )
        writer.writeheader()
        writer.writerows(data)

    else:
        output.write("No records available\n")

    output.seek(0)

    return StreamingResponse(
        iter([output.getvalue()]),
        media_type="text/csv",
        headers={
            "Content-Disposition": f'attachment; filename="{filename}"'
        }
    )


@app.get("/api/reports/providers.csv")
def download_provider_report():
    try:
        data = get_provider_cost_summary()
        return create_csv_response(
            data,
            "FinOpsFlow_Provider_Cost_Report.csv"
        )
    except Exception as error:
        raise HTTPException(
            status_code=500,
            detail=f"Provider report error: {error}"
        )


@app.get("/api/reports/departments.csv")
def download_department_report():
    try:
        data = get_department_cost_summary()
        return create_csv_response(
            data,
            "FinOpsFlow_Department_Cost_Report.csv"
        )
    except Exception as error:
        raise HTTPException(
            status_code=500,
            detail=f"Department report error: {error}"
        )


@app.get("/api/reports/anomalies.csv")
def download_anomaly_report():
    try:
        data = get_cost_anomalies()
        return create_csv_response(
            data,
            "FinOpsFlow_Cost_Anomaly_Report.csv"
        )
    except Exception as error:
        raise HTTPException(
            status_code=500,
            detail=f"Anomaly report error: {error}"
        )

@app.get("/api/analytics/optimization-recommendations")
def get_optimization_recommendations():
    try:
        records = get_billing_records()

        if not records:
            return {
                "has_data": False,
                "total_recommendations": 0,
                "estimated_savings": 0,
                "recommendations": []
            }

        total_cost = sum(
            float(record.get("cost") or 0)
            for record in records
        )

        if total_cost <= 0:
            return {
                "has_data": False,
                "total_recommendations": 0,
                "estimated_savings": 0,
                "recommendations": []
            }

        recommendations = []

        # 1. Analyse service-level spending
        service_costs = {}

        for record in records:
            service = record.get("service") or "Unknown"
            cost = float(record.get("cost") or 0)

            service_costs[service] = (
                service_costs.get(service, 0) + cost
            )

        for service, cost in service_costs.items():
            spending_share = (cost / total_cost) * 100

            if spending_share >= 30:
                recommendations.append({
                    "type": "High Service Spending",
                    "category": "Service Optimization",
                    "title": f"Review {service} spending",
                    "description": (
                        f"{service} accounts for "
                        f"{spending_share:.2f}% of total cloud spending. "
                        "Review resource utilization, instance sizing "
                        "and available pricing options."
                    ),
                    "target": service,
                    "currency": "INR",
                    "current_cost": round(cost, 2),
                    "spending_share": round(spending_share, 2),
                    "estimated_savings": round(cost * 0.05, 2),
                    "savings_assumption": "Illustrative 5% estimate",
                    "priority": "High"
                })

        # 2. Identify high-cost resources
        resource_costs = {}

        for record in records:
            resource = record.get("resource") or "Unknown"
            service = record.get("service") or "Unknown"
            provider = record.get("provider") or "Unknown"
            cost = float(record.get("cost") or 0)

            key = (provider, service, resource)

            resource_costs[key] = (
                resource_costs.get(key, 0) + cost
            )

        average_resource_cost = (
            sum(resource_costs.values()) / len(resource_costs)
            if resource_costs else 0
        )

        for (provider, service, resource), cost in resource_costs.items():
            if (
                average_resource_cost > 0
                and cost >= average_resource_cost * 2
            ):
                recommendations.append({
                    "type": "High Resource Cost",
                    "category": "Resource Review",
                    "title": f"Review resource {resource}",
                    "description": (
                        f"{resource} ({provider} - {service}) has a "
                        "cost at least twice the average resource cost. "
                        "Check utilization and sizing before making changes."
                    ),
                    "target": resource,
                    "currency": "INR",
                    "current_cost": round(cost, 2),
                    "spending_share": round(
                        cost / total_cost * 100, 2
                    ),
                    "estimated_savings": round(cost * 0.05, 2),
                    "savings_assumption": "Illustrative 5% estimate",
                    "priority": "Medium"
                })

        # 3. Analyse department-level spending
        department_costs = {}

        for record in records:
            department = record.get("department") or "Unknown"
            cost = float(record.get("cost") or 0)

            department_costs[department] = (
                department_costs.get(department, 0) + cost
            )

        for department, cost in department_costs.items():
            spending_share = (cost / total_cost) * 100

            if spending_share >= 40:
                recommendations.append({
                    "type": "Department Spending",
                    "category": "Cost Allocation",
                    "title": f"Review {department} cloud spending",
                    "description": (
                        f"{department} accounts for "
                        f"{spending_share:.2f}% of total cloud spending. "
                        "Review project budgets and workload allocation "
                        "to identify optimization opportunities."
                    ),
                    "target": department,
                    "currency": "INR",
                    "current_cost": round(cost, 2),
                    "spending_share": round(spending_share, 2),
                    "estimated_savings": round(cost * 0.05, 2),
                    "savings_assumption": "Illustrative 5% estimate",
                    "priority": "Medium"
                })

        estimated_savings = sum(
            item["estimated_savings"]
            for item in recommendations
        )

        return {
            "has_data": True,
            "total_recommendations": len(recommendations),
            "total_cloud_cost": round(total_cost, 2),
            "estimated_savings": round(estimated_savings, 2),
            "currency": "INR",
            "recommendations": recommendations
        }

    except Exception as error:
        raise HTTPException(
            status_code=500,
            detail=f"Optimization recommendations error: {error}"
        )
@app.get("/api/analytics/forecast")
def get_cloud_cost_forecast(budget_month: str):
    try:
        # Validate the requested month
        try:
            month_start = datetime.strptime(
                budget_month, "%Y-%m"
            ).date().replace(day=1)
        except ValueError:
            raise HTTPException(
                status_code=400,
                detail="Invalid month. Use YYYY-MM format."
            )

        if month_start.month == 12:
            next_month = date(month_start.year + 1, 1, 1)
        else:
            next_month = date(
                month_start.year,
                month_start.month + 1,
                1
            )

        days_in_month = (next_month - month_start).days
        records = get_billing_records()

        # Parse and filter billing records
        daily_costs = {}
        provider_costs = {}
        provider_daily_costs = {}
        valid_records = 0

        for record in records:
            raw_date = str(record.get("date") or "").strip()

            if not raw_date:
                continue

            try:
                record_date = datetime.fromisoformat(
                    raw_date.replace("Z", "+00:00")
                ).date()
            except ValueError:
                try:
                    record_date = date.fromisoformat(raw_date[:10])
                except ValueError:
                    continue

            if not (month_start <= record_date < next_month):
                continue

            cost = float(record.get("cost") or 0)

            if cost < 0:
                continue

            provider = record.get("provider") or "Unknown"

            daily_costs[record_date] = (
                daily_costs.get(record_date, 0) + cost
            )

            provider_costs[provider] = (
                provider_costs.get(provider, 0) + cost
            )

            if provider not in provider_daily_costs:
                provider_daily_costs[provider] = set()

            provider_daily_costs[provider].add(record_date)
            valid_records += 1

        if not daily_costs:
            return {
                "has_data": False,
                "budget_month": budget_month,
                "message": "No billing data available for this month.",
                "daily_average": 0,
                "actual_spending": 0,
                "projected_spending": 0,
                "forecast_remaining_days": 0,
                "providers": [],
                "daily_trend": []
            }

        # Determine the available historical period
        first_date = min(daily_costs)
        last_date = max(daily_costs)

        # Include calendar days without billing records
        observed_days = (last_date - first_date).days + 1

        actual_spending = sum(daily_costs.values())
        daily_average = actual_spending / observed_days

        remaining_days = max(
            0,
            (next_month - last_date).days - 1
        )

        projected_remaining = daily_average * remaining_days

        projected_spending = (
            actual_spending + projected_remaining
        )

        # Provider-wise projections
        providers = []

        for provider, cost in provider_costs.items():
            provider_observed_days = (
                (max(provider_daily_costs[provider])
                 - min(provider_daily_costs[provider])).days + 1
            )

            provider_average = cost / provider_observed_days

            providers.append({
                "provider": provider,
                "actual_spending": round(cost, 2),
                "daily_average": round(provider_average, 2),
                "projected_spending": round(
                    cost + provider_average * remaining_days,
                    2
                )
            })

        # Daily historical spending
        daily_trend = [
            {
                "date": day.isoformat(),
                "actual_cost": round(cost, 2)
            }
            for day, cost in sorted(daily_costs.items())
        ]

        # Retrieve the monthly budget
        budget_record = get_cloud_budget(budget_month)

        budget_amount = None

        if isinstance(budget_record, dict):
            budget_amount = budget_record.get(
                "budget_amount",
                budget_record.get("budget")
            )
        elif budget_record is not None:
            budget_amount = getattr(
                budget_record,
                "budget_amount",
                budget_record
            )

        budget_amount = (
            float(budget_amount)
            if budget_amount is not None else None
        )

        budget_status = "Not configured"
        budget_utilization = None

        if budget_amount is not None and budget_amount > 0:
            budget_utilization = round(
                projected_spending / budget_amount * 100,
                2
            )

            if projected_spending >= budget_amount:
                budget_status = "Projected to exceed"
            elif budget_utilization >= 80:
                budget_status = "Warning"
            else:
                budget_status = "Healthy"

        return {
            "has_data": True,
            "budget_month": budget_month,
            "currency": "INR",
            "total_records": valid_records,
            "first_record_date": first_date.isoformat(),
            "last_record_date": last_date.isoformat(),
            "observed_days": observed_days,
            "days_in_month": days_in_month,
            "forecast_remaining_days": remaining_days,
            "actual_spending": round(actual_spending, 2),
            "daily_average": round(daily_average, 2),
            "projected_remaining_spending": round(
                projected_remaining, 2
            ),
            "projected_spending": round(
                projected_spending, 2
            ),
            "budget_amount": budget_amount,
            "budget_utilization": budget_utilization,
            "budget_status": budget_status,
            "providers": providers,
            "daily_trend": daily_trend,
            "forecast_method": "Daily average baseline"
        }

    except HTTPException:
        raise

    except Exception as error:
        raise HTTPException(
            status_code=500,
            detail=f"Cloud cost forecasting error: {error}"
        )



@app.get("/api/analytics/active-users")
def get_active_users_analytics():
    try:
        return {
            "department_active_users": get_department_active_users()
        }
    except Exception as error:
        raise HTTPException(
            status_code=500,
            detail=f"Active users analytics error: {error}"
        )
    
# CLOUD BUDGET MANAGEMENT

@app.get("/api/budgets")
def list_cloud_budgets():
    try:
        return {"budgets": get_all_cloud_budgets()}
    except Exception as error:
        raise HTTPException(
            status_code=500,
            detail=f"Budget retrieval error: {error}"
        )


@app.get("/api/budgets/{budget_month}")
def retrieve_cloud_budget(budget_month: str):
    try:
        budget = get_cloud_budget(budget_month)

        if budget is None:
            raise HTTPException(
                status_code=404,
                detail="No budget found for this month"
            )

        return budget

    except HTTPException:
        raise
    except Exception as error:
        raise HTTPException(
            status_code=500,
            detail=f"Budget retrieval error: {error}"
        )


@app.put("/api/budgets")
def update_cloud_budget(budget: CloudBudgetRequest):
    try:
        return save_cloud_budget(
            budget.budget_month,
            budget.budget_amount
        )
    except Exception as error:
        raise HTTPException(
            status_code=500,
            detail=f"Budget update error: {error}"
        )

@app.get("/api/budgets/{budget_month}/summary")
def get_cloud_budget_summary(budget_month: str):
    try:
        budget = get_cloud_budget(budget_month)

        if budget is None:
            raise HTTPException(
                status_code=404,
                detail="No budget found for this month"
            )

        records = get_billing_records()

        monthly_records = [
            record for record in records
            if str(record.get("date", ""))[:7] == budget_month
        ]

        actual_spending = sum(
            float(record.get("cost") or 0)
            for record in monthly_records
        )

        budget_amount = float(budget["budget_amount"])

        remaining_budget = budget_amount - actual_spending

        utilization = (
            actual_spending / budget_amount
        ) * 100

        if utilization >= 100:
            status = "exceeded"
        elif utilization >= 80:
            status = "warning"
        else:
            status = "healthy"

        return {
            "budget_month": budget_month,
            "budget_amount": budget_amount,
            "actual_spending": round(actual_spending, 2),
            "remaining_budget": round(remaining_budget, 2),
            "utilization_percentage": round(utilization, 2),
            "status": status,
            "record_count": len(monthly_records)
        }

    except HTTPException:
        raise
    except Exception as error:
        raise HTTPException(
            status_code=500,
            detail=f"Budget summary error: {error}"
        )

@app.get("/api/budgets/{budget_month}/summary")
def get_monthly_budget_summary(budget_month: str):
    try:
        budget = get_cloud_budget(budget_month)

        if budget is None:
            raise HTTPException(
                status_code=404,
                detail="No budget found for this month"
            )

        billing_records = get_billing_records()

        monthly_records = [
            record for record in billing_records
            if str(record.get("date", ""))[:7] == budget_month
        ]

        actual_spending = sum(
            float(record.get("cost") or 0)
            for record in monthly_records
        )

        budget_amount = float(budget["budget_amount"])
        remaining_budget = budget_amount - actual_spending

        utilization = (
            actual_spending / budget_amount * 100
            if budget_amount > 0 else 0
        )

        if utilization >= 100:
            status = "exceeded"
            alert_message = "Monthly cloud budget exceeded!"
        elif utilization >= 80:
            status = "warning"
            alert_message = "Cloud spending has reached 80% of the budget."
        else:
            status = "healthy"
            alert_message = "Cloud spending is within the budget."

        return {
            "budget_month": budget_month,
            "currency": budget["currency"],
            "budget_amount": budget_amount,
            "actual_spending": round(actual_spending, 2),
            "remaining_budget": round(remaining_budget, 2),
            "utilization_percentage": round(utilization, 2),
            "billing_records": len(monthly_records),
            "status": status,
            "alert_message": alert_message
        }

    except HTTPException:
        raise
    except Exception as error:
        raise HTTPException(
            status_code=500,
            detail=f"Budget summary error: {error}"
        )
