"""The load-test report (OPS-6): percentiles and the empty case."""

from app.devtools.loadtest import summary


def test_summary_reports_median_p95_and_max() -> None:
    values = [float(n) for n in range(1, 21)]  # 1..20 s
    assert summary("full answer", values) == "full answer: p50 10.50 s, p95 19.00 s, max 20.00 s"


def test_summary_without_answers_says_so() -> None:
    assert summary("first token", []) == "first token: no answers"
