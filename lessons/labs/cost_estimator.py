#!/usr/bin/env python3
"""Lesson 28 companion: cost and limits engineering, measured offline.

Runs anywhere with Python 3.8+ - no installs, no accounts, no network.
Run it:   python3 cost_estimator.py

EVERY NUMBER THIS FILE PRINTS IS AN OFFLINE, FICTIONAL, ILLUSTRATIVE
ESTIMATE. The "tiers" are SIMULATED: both call the same mock function,
so nothing here compares real models. The "calls" are local function
invocations, not API requests; no real cost or saving happens. The
prices are teaching placeholders in USD, not any provider's rates.

What is real: the formula, the cache pattern, the scoring pattern, and
the retry pattern - each in a form small enough to read.

1. PROMPT ESTIMATE: builds an explicit FICTIONAL prompt shape (system
   line + retrieved chunk + question) and counts approximate tokens
   with a local word+punctuation split - NOT a model tokenizer. This
   is a PARTIAL TOY ESTIMATE: not a floor, not a ceiling. Real apps
   send different tokenizations plus history, tool schemas, formatting.
2. CACHE: a BOUNDED exact-match cache (maxsize=128). The key includes
   tier, docs version, and threshold, and the threshold is actually
   passed through to the answering code - a cached answer is only
   valid for the same documents AND settings. Cache hits below avoided
   mock invocations; in a real app each would be a request whose
   billing depends on the provider's rules.
3. LADDER: a two-tier routing rule over SIMULATED tiers, scored by an
   explicit expected substring per question (illustrative heuristic,
   not proof of correctness), plus a CONTROLLED wrong-answer fixture
   where the retriever is forced to the fees chunk for a refund
   question and the scorer computes the mismatch itself.
4. RETRY: bounded retry against a mock flaky call on a VIRTUAL clock:
   max attempts, a simulated time budget, the mock's Retry-After value
   added to virtual time IN FULL, plus jitter; it stops BEFORE a wait
   that would exceed the budget and never waits after the last attempt.
   Zero real sleeping happens - this is not a real network. In a real
   app: cap attempts AND time, honor Retry-After, add jitter, and
   never rotate keys to evade a quota.

Tested 2026-10-26, CPython 3.10.
"""
import re, random
from functools import lru_cache

CHUNKS = [
 "Club membership fees are 200 rupees per semester, payable in the first week.",
 "Refunds are allowed until week two, through the treasurer, with a written note.",
 "Meetings happen every Friday at 5 pm in Room 12 of the main building.",
 "Guests may attend twice per semester if a member signs them in at the door.",
 "Elections for club posts are held each March; any member may contest.",
]
DOCS_VERSION = "clubdocs-v1"
THRESHOLD = 2
SYSTEM = "Answer only from the provided club document chunk."  # fictional
SYNONYMS = {"money": "refund", "friend": "guest"}  # handcrafted toy, as in L26

def words(t):
    ws = set(re.findall(r"[a-z0-9]+", t.lower()))
    ws = {w[:-1] if w.endswith("s") else w for w in ws}
    return ws | {SYNONYMS[w] for w in ws if w in SYNONYMS}

def approx_tokens(text):
    return len(re.findall(r"[a-z0-9]+|[^\sa-z0-9]", text.lower()))

def retrieve(q):
    qw = words(q)
    return max(((len(qw & words(c)), i) for i, c in enumerate(CHUNKS)),
               key=lambda t: (t[0], -t[1]))

MOCK_CALLS = 0
def mock_answer(tier, q, threshold):
    """SIMULATED model call - both tiers run this same function.
    threshold is a real parameter: change it and the answer can change."""
    global MOCK_CALLS
    MOCK_CALLS += 1
    score, i = retrieve(q)
    if score < threshold:
        return "no chunk passed this threshold", None
    return CHUNKS[i], i

EXPECTED = {
    "how much are fees?": "200 rupees",
    "when can I get a refund?": "refunds are allowed",
    "where do we meet?": "room 12",
    "can I bring a friend?": "twice per semester",
    "when are elections?": "march",
    "what is the wifi password?": None,
}

print("== 1. prompt estimate (FICTIONAL shape, approx tokens - partial toy) ==")
tot_in = tot_out = 0
for q in EXPECTED:
    ans, i = mock_answer("small", q, THRESHOLD)
    chunk = CHUNKS[i] if i is not None else "(no chunk)"
    full_prompt = f"{SYSTEM}\nChunk: {chunk}\nQuestion: {q}"
    ti, to = approx_tokens(full_prompt), approx_tokens(ans)
    tot_in += ti; tot_out += to
    print(f"  {q[:34]:36s} prompt~{ti:3d}tok answer~{to:3d}tok")
print(f"  set totals: prompt~{tot_in} answer~{tot_out} (partial toy estimate;")
print("  a real app's billed tokens differ - tokenizer, history, schemas)")

print("\n== 2. cost formula - FICTIONAL USD placeholder rates ==")
PRICES = {"small": {"in": 0.10, "out": 0.40}, "strong": {"in": 2.00, "out": 8.00}}
n = len(EXPECTED)
for tier, p in PRICES.items():
    per_set = (tot_in * p["in"] + tot_out * p["out"]) / 1_000_000
    print(f"  {tier:6s}: ~${per_set:.6f} per {n}-question set"
          f" -> ~${per_set*100*30:.4f} if 100 sets/day for 30 days")
print("  formula: (tokens_in x price_in + tokens_out x price_out) x volume")
print("  rates above are NOT any provider's; real pricing pages differ in")
print("  what they meter - read the current page, dated today.")

print("\n== 3. BOUNDED cache, key = question + tier + docs + threshold ==")
@lru_cache(maxsize=128)
def cached(tier, docs_version, threshold, q):
    return mock_answer(tier, q, threshold)[0]
MOCK_CALLS = 0
for _ in range(3):
    for q in EXPECTED:
        cached("small", DOCS_VERSION, THRESHOLD, q)
total_answers = 3 * len(EXPECTED)
print(f"  3 runs x {len(EXPECTED)} questions = {total_answers} answers served")
print(f"  mock invocations after caching: {MOCK_CALLS}")
print(f"  repeat invocations avoided: {total_answers - MOCK_CALLS} of {total_answers}")
before = MOCK_CALLS
cached("small", DOCS_VERSION, 3, "how much are fees?")   # different setting
print(f"  same question at threshold=3: +{MOCK_CALLS - before} invocation"
      " (settings are part of the key, as they should be)")
print("  (each avoided invocation is one fewer request in a real app;")
print("   what that saves in money depends on the provider's billing rules)")
print("  trade-off: exact-match cache only helps identical repeats; bump")
print("  DOCS_VERSION/settings when they change, or answers go stale.")

print("\n== 4. SIMULATED ladder + expected-substring scoring ==")
def route(q):
    score, _ = retrieve(q)
    return "small" if score >= THRESHOLD else "strong"
agree = 0
for q, expect in EXPECTED.items():
    t = route(q)
    a, _ = mock_answer(t, q, THRESHOLD)
    ok = (expect is None and "no chunk passed" in a) or (expect and expect in a.lower())
    agree += bool(ok)
    print(f"  {q[:34]:36s} -> {t:6s} | {'match' if ok else 'MISMATCH'}")
small_n = sum(1 for q in EXPECTED if route(q) == "small")
print(f"  routed to small tier: {small_n}/{len(EXPECTED)}; scorer agreement {agree}/{len(EXPECTED)}")
print("  controlled wrong-answer fixture: force the fees chunk for the")
print("  refund question and let the scorer compute the verdict -")
forced = CHUNKS[0]  # fees chunk, deliberately wrong for a refund question
expect = EXPECTED["when can I get a refund?"]
computed = expect in forced.lower()
print(f"    forced answer: {forced[:52]!r}")
print(f"    scorer computed expected-substring present: {computed} -> MISMATCH")
print("  scorer limit: substring checks cannot judge real correctness.")
print("  tiers are SIMULATED (same mock function): this shows the routing")
print("  pattern and arithmetic, NOT a real model comparison.")

print("\n== 5. bounded retry on a VIRTUAL clock (no real network, no real waits) ==")
class VirtualClock:
    def __init__(self): self.t = 0.0
    def sleep(self, s): self.t += s   # simulated full wait, zero real delay
class Mock429(Exception):
    retry_after = 1.0
def make_flaky(failures):
    state = {"left": failures}
    def call():
        if state["left"] > 0:
            state["left"] -= 1
            raise Mock429()
        return "ok"
    return call
def bounded_call(fn, clock, max_attempts=3, budget_s=5.0, seed=7):
    rng = random.Random(seed)
    for attempt in range(1, max_attempts + 1):
        try:
            r = fn()
            print(f"  attempt {attempt}: {r} (virtual t={clock.t:.2f}s)")
            return r
        except Mock429 as e:
            if attempt == max_attempts:
                print(f"  attempt {attempt}: mock 429 - no wait after the last attempt")
                return "gave up: max attempts reached"
            wait = e.retry_after + rng.uniform(0, 0.5)   # honor Retry-After + jitter
            if clock.t + wait > budget_s:
                print(f"  attempt {attempt}: mock 429 - wait {wait:.2f}s would exceed"
                      f" the {budget_s:.1f}s budget at virtual t={clock.t:.2f}s")
                return "gave up: next wait would exceed the time budget"
            clock.sleep(wait)
            print(f"  attempt {attempt}: mock 429, virtual wait {wait:.2f}s (simulated)")
print("-- case A: two failures then success --")
bounded_call(make_flaky(2), VirtualClock())
print("-- case B: persistent failure --")
print(" ", bounded_call(make_flaky(99), VirtualClock()))
print("-- case C: tight budget (1.0s) --")
print(" ", bounded_call(make_flaky(1), VirtualClock(), budget_s=1.0))
