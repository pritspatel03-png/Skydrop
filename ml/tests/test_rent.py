import sys
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parents[1] / "jobs"))
import rent_demand  # noqa: E402


def rows():
    return [
        {"item_id": "bp" if i % 2 else "tent2", "from": f"2027-01-{i % 28 + 1:02d}", "to": f"2027-02-{i % 27 + 1:02d}",
         "days": str(i % 14 + 1), "late_days": str(int(i % 7 == 0)), "status": "cancelled" if i == 3 else "closed"}
        for i in range(200)
    ]


def test_demand_counts_bookings_and_misses():
    base = rent_demand.weekly_demand(rows())
    assert rent_demand.weekly_demand(rows(), {"bp": 8})["bp"] > base["bp"]


def test_report_is_labelled_synthetic_and_compares_with_the_baseline():
    text = rent_demand.report(sorted(rows(), key=lambda r: r["from"]))
    assert "Simulated data" in text and "baseline" in text
