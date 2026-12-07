
from datetime import datetime, timedelta
from decimal import Decimal, InvalidOperation


def normalize_billing_record(record):
    """
    Convert billing records into an initial FOCUS-aligned structure.
    This is not a complete FOCUS conformance implementation.
    """

    # Read billing period start or original billing date
    date_value = (
        record.get("Date")
        or record.get("date")
        or record.get("Charge Period Start")
        or record.get("ChargePeriodStart")
        or record.get("charge_period_start")
        or ""
    )

    date_value = str(date_value).strip()

    if "T" in date_value:
        date_value = date_value.split("T")[0]

    # Read provider
    provider = (
        record.get("Provider")
        or record.get("provider")
        or "Unknown"
    )

    # Read service
    service = (
        record.get("Service")
        or record.get("service")
        or "Unknown"
    )

    # Read resource
    resource = (
        record.get("Resource")
        or record.get("resource")
        or "Unknown"
    )

    # Read billing cost
    raw_cost = (
        record.get("Cost")
        if record.get("Cost") is not None
        else record.get(
            "Billed Cost",
            record.get(
                "BilledCost",
                record.get("cost", record.get("amount", 0))
            )
        )
    )

    try:
        billed_cost = Decimal(str(raw_cost))
    except (InvalidOperation, ValueError):
        raise ValueError(f"Invalid cost value: {raw_cost}")

    if not billed_cost.is_finite():
        raise ValueError("Cost must be a finite number")

    if not date_value:
        raise ValueError("Billing date is missing")

    # Convert date
    try:
        charge_start = datetime.fromisoformat(date_value)
    except ValueError:
        try:
            charge_start = datetime.strptime(
                date_value, "%d-%m-%Y"
            )
        except ValueError:
            raise ValueError(
                f"Invalid billing date format: {date_value}"
            )

    # Read existing charge period end when available
    end_value = (
        record.get("Charge Period End")
        or record.get("ChargePeriodEnd")
        or record.get("charge_period_end")
    )

    if end_value:
        end_value = str(end_value).strip()

        try:
            charge_end = datetime.fromisoformat(
                end_value.replace("Z", "+00:00")
            )
        except ValueError:
            try:
                charge_end = datetime.strptime(
                    end_value, "%d-%m-%Y"
                )
            except ValueError:
                raise ValueError(
                    f"Invalid charge period end: {end_value}"
                )
    else:
        charge_end = charge_start + timedelta(days=1)

    return {
        "ProviderName": provider,
        "ServiceName": service,
        "ResourceName": resource,
        "BilledCost": billed_cost,
        "BillingCurrency": (
            record.get("Currency")
            or record.get("BillingCurrency")
            or "INR"
        ),
        "ChargePeriodStart": charge_start.isoformat(),
        "ChargePeriodEnd": charge_end.isoformat(),
        "x_Department": (
            record.get("Department")
            or record.get("department")
            or "Unassigned"
        ),
        "x_Project": (
            record.get("Project")
            or record.get("project")
            or "Unassigned"
        ),
    }


def normalize_billing_records(records):
    return [
        normalize_billing_record(record)
        for record in records
    ]
