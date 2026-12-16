
import duckdb
from pathlib import Path

DATABASE_PATH = Path(__file__).resolve().parent / "finopsflow.duckdb"


def get_connection():
    return duckdb.connect(str(DATABASE_PATH))


def initialize_database():
    connection = get_connection()

    try:
        connection.execute("""
            CREATE TABLE IF NOT EXISTS billing_records (
                id INTEGER PRIMARY KEY,
                date VARCHAR,
                provider VARCHAR,
                service VARCHAR,
                resource VARCHAR,
                cost DOUBLE,
                active_users INTEGER,
                api_requests BIGINT,
                department VARCHAR,
                project VARCHAR
            )
        """)

        connection.execute("""
            CREATE TABLE IF NOT EXISTS focus_billing_records (
                id INTEGER PRIMARY KEY,
                provider_name VARCHAR,
                service_name VARCHAR,
                resource_name VARCHAR,
                billed_cost DOUBLE,
                billing_currency VARCHAR,
                charge_period_start VARCHAR,
                charge_period_end VARCHAR,
                department VARCHAR,
                project VARCHAR
            )
        """)
        connection.execute("""
            CREATE TABLE IF NOT EXISTS department_active_users (
                department VARCHAR PRIMARY KEY,
                active_users INTEGER NOT NULL CHECK (active_users >= 0)
            )
        """)
    finally:
        connection.close()
       
def initialize_department_active_users():
    connection = get_connection()
    try:
        connection.execute("""
            INSERT INTO department_active_users
                (department, active_users)
            VALUES
                ('Engineering', 25),
                ('Product', 12)
            ON CONFLICT (department) DO NOTHING
        """)
    finally:
        connection.close()


def get_department_active_users():
    connection = get_connection()
    try:
        return connection.execute("""
            SELECT department, active_users
            FROM department_active_users
            ORDER BY department
        """).fetchdf().to_dict(orient="records")
    finally:
        connection.close()

def save_billing_records(records):
    connection = get_connection()

    try:
        # Validate and prepare all records before replacing existing data
        prepared_records = []

        for index, record in enumerate(records, start=1):
            prepared_records.append((
                index,
                str(record.get("Date", record.get("date", ""))),
                str(record.get("Provider", record.get("provider", "Unknown"))),
                str(record.get("Service", record.get("service", "Unknown"))),
                str(record.get("Resource", record.get("resource", "Unknown"))),
                float(record.get("Cost", record.get("cost", record.get("amount", 0))) or 0),
                int(record.get("ActiveUsers", record.get("activeUsers", 0)) or 0),
                int(record.get("APIRequests", record.get("apiRequests", 0)) or 0),
                str(record.get("Department", record.get("department", "Unassigned"))),
                str(record.get("Project", record.get("project", "Unassigned")))
            ))

        connection.execute("BEGIN TRANSACTION")

        connection.execute("DELETE FROM billing_records")

        if prepared_records:
            connection.executemany("""
                INSERT INTO billing_records VALUES (
                    ?, ?, ?, ?, ?, ?, ?, ?, ?, ?
                )
            """, prepared_records)

        connection.execute("COMMIT")

    except Exception:
        connection.execute("ROLLBACK")
        raise

    finally:
        connection.close()


def get_billing_records():
    connection = get_connection()

    try:
        records = connection.execute("""
            SELECT *
            FROM billing_records
            ORDER BY id
        """).fetchdf().to_dict(orient="records")

        return records

    finally:
        connection.close()

def save_focus_billing_records(records):
    connection = get_connection()

    try:
        prepared_records = []

        for index, record in enumerate(records, start=1):
            prepared_records.append((
                index,
                record["ProviderName"],
                record["ServiceName"],
                record["ResourceName"],
                float(record["BilledCost"]),
                record["BillingCurrency"],
                record["ChargePeriodStart"],
                record["ChargePeriodEnd"],
                record["x_Department"],
                record["x_Project"]
            ))

        connection.execute("BEGIN TRANSACTION")
        connection.execute("DELETE FROM focus_billing_records")

        if prepared_records:
            connection.executemany("""
                INSERT INTO focus_billing_records VALUES (
                    ?, ?, ?, ?, ?, ?, ?, ?, ?, ?
                )
            """, prepared_records)

        connection.execute("COMMIT")

    except Exception:
        connection.execute("ROLLBACK")
        raise

    finally:
        connection.close()


def get_focus_billing_records():
    connection = get_connection()

    try:
        return connection.execute("""
            SELECT *
            FROM focus_billing_records
            ORDER BY id
        """).fetchdf().to_dict(orient="records")

    finally:
        connection.close()
def get_provider_cost_summary():
    connection = get_connection()

    try:
        return connection.execute("""
            SELECT *
            FROM mart_provider_cost_summary
            ORDER BY total_cloud_cost DESC
        """).fetchdf().to_dict(orient="records")

    finally:
        connection.close()


def get_department_cost_summary():
    connection = get_connection()

    try:
        return connection.execute("""
            SELECT *
            FROM mart_department_cost_summary
            ORDER BY total_department_cost DESC
        """).fetchdf().to_dict(orient="records")

    finally:
        connection.close()


def get_cost_anomalies():
    connection = get_connection()

    try:
        return connection.execute("""
            SELECT *
            FROM mart_cost_anomalies
            ORDER BY anomaly_score DESC
        """).fetchdf().to_dict(orient="records")

    finally:
        connection.close()

