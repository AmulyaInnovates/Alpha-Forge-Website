#!/usr/bin/env python3
"""Lesson 23 companion: the model proposes, the schema disposes.

Runs anywhere with Python 3.8+ - no installs, no accounts, no network.
Run it:   python3 validate_output.py

WHAT THIS IS: strict, bounded validation of fictional "model outputs".
Part 1 rejects records that are valid JSON but wrong for a mini-schema:
wrong types, out-of-range values, NaN/Infinity, duplicate keys, fake
dates, empty names, extra fields, non-object top levels. Part 2 checks
function-call REQUESTS against a declared allowlist.

WHAT PASSING MEANS: a record that passes matches THIS schema's shape and
value bounds - nothing more. Passing is NOT authorization to save, send,
spend, or act. The function-call demo executes nothing; it prints what
WOULD be called. Real-world effects need an explicit grant from the
person responsible, given outside any model output.

Tested 2026-10-26 with CPython 3.10 on a 1-core Linux sandbox.
"""
import json, math
from datetime import date

SCHEMA = {"name": str, "amount": "number"}
ALLOWED_CURRENCY = {"INR", "USD"}
MAX_AMOUNT = 10**7

def strict_loads(raw):
    """json.loads, but rejecting what Python accepts by default:
    NaN/Infinity constants and duplicate object keys."""
    def no_const(x): raise ValueError(f"non-JSON constant: {x}")
    def no_dupes(pairs):
        keys = [k for k, _ in pairs]
        if len(keys) != len(set(keys)):
            raise ValueError("duplicate keys")
        return dict(pairs)
    return json.loads(raw, parse_constant=no_const, object_pairs_hook=no_dupes)

def validate(rec):
    """Return a list of problems; empty means the record passes THESE checks."""
    if not isinstance(rec, dict):
        return [f"top level should be an object, got {type(rec).__name__}"]
    problems = []
    for field in SCHEMA:
        if field not in rec:
            problems.append(f"missing field: {field}")
    if "name" in rec:
        n = rec["name"]
        if not isinstance(n, str):
            problems.append("name should be str")
        elif not (1 <= len(n.strip()) <= 100):
            problems.append("name empty or over 100 chars")
    if "amount" in rec:
        a = rec["amount"]
        if isinstance(a, bool) or not isinstance(a, (int, float)):
            problems.append("amount should be a number")
        elif isinstance(a, int):
            if not (0 < a < MAX_AMOUNT):   # ints: range check directly
                problems.append("amount out of allowed range")
        elif not math.isfinite(a):         # floats only: finite check
            problems.append("amount is not finite")
        elif not (0 < a < MAX_AMOUNT):
            problems.append("amount out of allowed range")
    if "currency" in rec:
        c = rec["currency"]
        if not isinstance(c, str) or c not in ALLOWED_CURRENCY:
            problems.append("currency not in allowed list")
    if "date" in rec:
        d = rec["date"]
        if not isinstance(d, str):
            problems.append("date should be str")
        else:
            try:
                date.fromisoformat(d)   # ISO shape AND a real calendar day
            except ValueError:
                problems.append("date is not a real ISO calendar date")
    extra = set(rec) - set(SCHEMA) - {"currency", "date"}
    if extra:
        problems.append(f"unexpected fields: {sorted(extra)}")
    return problems

CASES = [  # fictional expense records and near-misses
    ("clean record",            '{"name": "Team Lunch", "amount": 450, "currency": "INR", "date": "2026-03-02"}'),
    ("amount as words",         '{"name": "Team Lunch", "amount": "four fifty", "currency": "INR"}'),
    ("amount is true",          '{"name": "Team Lunch", "amount": true, "currency": "INR"}'),
    ("amount is NaN",           '{"name": "Team Lunch", "amount": NaN, "currency": "INR"}'),
    ("amount is a list",        '{"name": "Team Lunch", "amount": [450], "currency": "INR"}'),
    ("currency is null",        '{"name": "Team Lunch", "amount": 450, "currency": null}'),
    ("currency is a list",      '{"name": "Team Lunch", "amount": 450, "currency": ["INR"]}'),
    ("fake calendar date",      '{"name": "Team Lunch", "amount": 450, "date": "2026-13-40"}'),
    ("empty name",              '{"name": "   ", "amount": 450, "currency": "INR"}'),
    ("unexpected field",        '{"name": "Team Lunch", "amount": 450, "currency": "INR", "admin": true}'),
    ("duplicate key",           '{"name": "Team Lunch", "name": "Cab", "amount": 350, "currency": "INR"}'),
    ("missing field",           '{"amount": 450, "currency": "INR"}'),
    ("top level is a list",     '[{"name": "Team Lunch", "amount": 450, "currency": "INR"}]'),
    ("not JSON at all",         'name: Team Lunch, amount: 450'),
    ("extreme integer",         '{"name": "Team Lunch", "amount": 1e400, "currency": "INR"}'),
    ("giant integer literal",   '{"name": "Team Lunch", "amount": ' + '9'*500 + ', "currency": "INR"}'),
]
def show_cases(cases):
    for label, raw in cases:
        try:
            rec = strict_loads(raw)          # strict parse first
        except (ValueError, json.JSONDecodeError) as e:
            print(f"  {label:22s} -> REJECT at parse: {e}")
            continue
        problems = validate(rec)
        verdict = "PASS (these checks only)" if not problems else "REJECT: " + "; ".join(problems)
        print(f"  {label:22s} -> {verdict}")

print("== validation witness: CORE 14 record cases (these are narrated) ==")
show_cases(CASES[:14])
print("\n== extra robustness checks (added after narration, not counted) ==")
show_cases(CASES[14:])

# Part 2: function-call REQUESTS. Validation decides what MAY run - mock only.
DECLARED = {"get_weather": {"params": {"city": str}, "required": ["city"]}}

ALLOWED_REQUEST_KEYS = {"name", "arguments"}

def handle_request(req):
    if not isinstance(req, dict):
        return "REFUSED: request is not an object"
    extra = set(req) - ALLOWED_REQUEST_KEYS
    if extra:
        return f"REFUSED: unexpected request keys {sorted(extra)}"
    name, args = req.get("name"), req.get("arguments", {})
    if not isinstance(name, str) or not name:
        return "REFUSED: name should be a non-empty str"
    if name not in DECLARED:
        return f"REFUSED: unknown function {name!r}"
    if not isinstance(args, dict):
        return "REFUSED: arguments should be an object"
    spec = DECLARED[name]
    for p in spec["required"]:
        if p not in args:
            return f"REFUSED: missing argument {p!r}"
    for p, v in args.items():
        if p not in spec["params"]:
            return f"REFUSED: unexpected argument {p!r}"
        t = spec["params"][p]
        if isinstance(v, bool) or not isinstance(v, t):
            return f"REFUSED: {p} should be {t.__name__}"
        if t is str and not (1 <= len(v.strip()) <= 100):
            return f"REFUSED: {p} empty or over 100 chars"
    return f"MOCK ONLY - would call {name}({args}); nothing was executed"

CORE_REQUESTS = [{"name": "get_weather", "arguments": {"city": "Delhi"}},
            {"name": "delete_account", "arguments": {"user": "everyone"}},
            {"name": "get_weather", "arguments": {"city": 110001}},
            {"name": "get_weather", "arguments": "Delhi"},
            {"name": "get_weather", "arguments": {"city": "Delhi", "units": "C"}}]
EXTRA_REQUESTS = [{"name": ["get_weather"], "arguments": {"city": "Delhi"}},
            {"name": "get_weather", "arguments": {"city": "   "}},
            {"name": "get_weather", "arguments": {"city": "Delhi"}, "execute": True}]
print("\n== function-call trace: CORE 5 requests (these are narrated) ==")
for req in CORE_REQUESTS:
    print(f"  {str(req)[:64]}\n    -> {handle_request(req)}")
print("\n== extra robustness checks (added after narration, not counted) ==")
for req in EXTRA_REQUESTS:
    print(f"  {str(req)[:64]}\n    -> {handle_request(req)}")

print("\nremember: every PASS above means 'matches this schema' - never")
print("'safe to act on'. Parsing is not validation; validation is not")
print("permission. Effects need an explicit grant from the responsible person.")
