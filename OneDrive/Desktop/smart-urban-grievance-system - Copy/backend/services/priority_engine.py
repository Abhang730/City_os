from datetime import datetime


CRITICAL_DEPARTMENTS = {"Water", "Electricity", "Road"}
HIGH_DEPARTMENTS = {"Sanitation", "Drainage"}


def calculate_priority(category: str, supporters: int, upvotes: int, created_at: datetime = None):
    """
    Returns LOW / MEDIUM / HIGH / CRITICAL
    """

    score = 0

    # Department weight
    if category in CRITICAL_DEPARTMENTS:
        score += 3
    elif category in HIGH_DEPARTMENTS:
        score += 2
    else:
        score += 1

    # Social weight
    score += supporters // 2
    score += upvotes // 3

    # Age factor (older complaints get higher priority)
    if created_at:
        age_hours = (datetime.utcnow() - created_at).total_seconds() / 3600
        if age_hours > 48:
            score += 2
        elif age_hours > 24:
            score += 1

    # Final mapping
    if score >= 6:
        return "CRITICAL"
    elif score >= 4:
        return "HIGH"
    elif score >= 2:
        return "MEDIUM"
    else:
        return "LOW"