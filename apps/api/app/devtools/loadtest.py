"""Chat load test (OPS-6): N concurrent WebSocket sessions, each asking a few questions.

    python -m app.devtools.loadtest --url ws://127.0.0.1:8002 --sessions 10 --turns 3

Reports first-token and full-answer latency (p50, p95, max) and every error code. Run it
against an API started with templates only and a high rate limit, so it measures our server
and costs nothing (see docs/Deployment.md, "Load test"). With a real LLM the free quota is
the ceiling, not the server: Groq free allows 30 requests a minute and 8,000 tokens a minute,
which is about 3 to 4 chat turns a minute at 2 LLM calls per turn.
"""

import argparse
import asyncio
import json
import statistics
import time
from collections import Counter
from dataclasses import dataclass, field

import websockets
from websockets.typing import Origin

QUESTIONS = (
    "What is the tuition fee per credit hour for BS Computer Science?",
    "What is the phone number of the admission office?",
    "What is the last date to apply for admission?",
    "Can an I.Com student apply for BS Computer Science?",
    "What are the exam office timings?",
    "Does LGU offer a PhD in physics?",
)


@dataclass
class Results:
    first_token_s: list[float] = field(default_factory=list)
    final_s: list[float] = field(default_factory=list)
    errors: Counter[str] = field(default_factory=Counter)


async def session(url: str, origin: str, index: int, turns: int, out: Results) -> None:
    try:
        async with websockets.connect(
            f"{url}/ws/chat", origin=Origin(origin), open_timeout=60
        ) as ws:
            conversation: str | None = None
            for turn in range(turns):
                question = QUESTIONS[(index + turn) % len(QUESTIONS)]
                start = time.perf_counter()
                body: dict[str, object] = {"type": "user_message", "text": question}
                if conversation:
                    body["conversation_id"] = conversation
                await ws.send(json.dumps(body))
                first: float | None = None
                while True:
                    event = json.loads(await asyncio.wait_for(ws.recv(), 90))
                    kind = event.get("type")
                    if kind == "token" and first is None:
                        first = time.perf_counter() - start
                    if kind == "error":
                        out.errors[str(event.get("code"))] += 1
                        break
                    if kind == "final":
                        out.final_s.append(time.perf_counter() - start)
                        out.first_token_s.append(first if first is not None else out.final_s[-1])
                        conversation = str(event.get("conversation_id") or conversation)
                        break
    except Exception as exc:  # connection refused, timeouts: count them, keep going
        out.errors[type(exc).__name__] += 1


def summary(name: str, values: list[float]) -> str:
    if not values:
        return f"{name}: no answers"
    ordered = sorted(values)
    p95 = ordered[min(len(ordered) - 1, round(0.95 * (len(ordered) - 1)))]
    return (
        f"{name}: p50 {statistics.median(ordered):.2f} s, p95 {p95:.2f} s, max {ordered[-1]:.2f} s"
    )


async def run(url: str, origin: str, sessions: int, turns: int) -> Results:
    out = Results()
    await asyncio.gather(*(session(url, origin, i, turns, out) for i in range(sessions)))
    return out


def main(argv: list[str] | None = None) -> int:
    parser = argparse.ArgumentParser(description=__doc__.splitlines()[0])
    parser.add_argument("--url", default="ws://127.0.0.1:8002", help="API base, ws:// or wss://")
    parser.add_argument("--origin", default="http://localhost:3000", help="an allowed web origin")
    parser.add_argument("--sessions", type=int, default=10)
    parser.add_argument("--turns", type=int, default=3)
    args = parser.parse_args(argv)

    started = time.perf_counter()
    out = asyncio.run(run(args.url.rstrip("/"), args.origin, args.sessions, args.turns))
    took = time.perf_counter() - started
    asked = args.sessions * args.turns
    print(f"{args.sessions} sessions x {args.turns} turns = {asked} questions in {took:.1f} s")
    print(f"answered: {len(out.final_s)}/{asked}")
    print(summary("first token", out.first_token_s))
    print(summary("full answer", out.final_s))
    print("errors: " + (", ".join(f"{k} {v}" for k, v in out.errors.items()) or "none"))
    return 0 if len(out.final_s) == asked else 1


if __name__ == "__main__":
    raise SystemExit(main())
