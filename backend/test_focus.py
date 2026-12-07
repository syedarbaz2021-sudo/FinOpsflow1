from focus_normalizer import normalize_billing_record

sample_record = {
    "Date": "2026-11-01",
    "Provider": "AWS",
    "Service": "Compute",
    "Resource": "EC2-1001",
    "Cost": 8200,
    "ActiveUsers": 820,
    "APIRequests": 118000,
    "Department": "Engineering",
    "Project": "DataPact"
}

result = normalize_billing_record(sample_record)

print("FOCUS Normalization Test:")
print(result)