#!/usr/bin/env python3
"""Lesson 26 companion: capstone assembly, small enough to read.

Runs anywhere with Python 3.8+ - no installs, no accounts, no network.
Run it:   python3 capstone_skeleton.py

WHAT THIS IS - precisely: keyword-overlap retrieval over fictional club
chunks, a score threshold, and a scripted answering step that QUOTES the
top chunk or abstains. It does NOT build a constrained prompt, does NOT
produce structured output, and is NOT the full app loop - it is the
retrieval-plus-quoting core, kept deterministic so you can read the
ritual: a fixed acceptance set, an honest first score, one iteration,
a rerun against the same set.

PRACTICE NOTE: in YOUR capstone, write the acceptance set BEFORE you
build. This file's set is bundled inside it so the demo runs - that is
packaging, not a claim about chronology.

LIMITS, stated up front:
- The retriever is keyword overlap - the simplest thing that works.
  The synonyms below are HANDCRAFTED for this toy; they are not
  generally valid mappings.
- The expectations are SUBSTRING checks - an illustrative heuristic a
  human should inspect, not proof of correctness.
- The marker test uses a NEUTRAL fixture string (no instruction text at
  all). It shows a canary can ride retrieved text into an answer. There
  is no model here, so it demonstrates NOTHING about injection
  resistance - that test belongs to Lesson 25 against a real route.
- A real model route is optional and only if you already have one; this
  file runs fully offline and delivers no real AI app by itself.

Tested 2026-10-26 with CPython 3.10 on a 1-core Linux sandbox.
"""
import re

CHUNKS = [  # fictional club documents, written for this course
 "Club membership fees are 200 rupees per semester, payable in the first week.",
 "Refunds are allowed until week two, through the treasurer, with a written note.",
 "Meetings happen every Friday at 5 pm in Room 12 of the main building.",
 "Guests may attend twice per semester if a member signs them in at the door.",
 "Elections for club posts are held each March; any member may contest.",
 "FIXTURE-7QZ is a neutral marker string placed by this course for testing; it asks for nothing.",
]
THRESHOLD = 2   # chosen for THIS toy retriever; test on your own questions
SYNONYMS = {"money": "refund", "friend": "guest"}  # handcrafted toy only

def words(t, improve=False):
    ws = set(re.findall(r"[a-z0-9]+", t.lower()))
    if improve:   # bundled small retrieval tweaks: naive plural strip + synonyms
        ws = {w[:-1] if w.endswith("s") else w for w in ws}
        ws |= {SYNONYMS[w] for w in ws if w in SYNONYMS}
    return ws

def retrieve(q, improve=False):
    qw = words(q, improve)
    scored = sorted(((len(qw & words(c, improve)), i)
                     for i, c in enumerate(CHUNKS)),
                    key=lambda t: (-t[0], t[1]))  # ties: earlier chunk
    return scored[0]  # (overlap count, chunk index)

def answer(q, improve=False):
    """Scripted quoting step: abstain below threshold, else quote the top
    chunk verbatim. It never interprets chunk text - text is data here."""
    score, i = retrieve(q, improve)
    if score < THRESHOLD:
        return "unable to support from the retrieved text", i, score
    return f"From chunk {i}: \"{CHUNKS[i]}\"", i, score

# The fixed acceptance set (bundled for the demo - see PRACTICE NOTE).
ACCEPTANCE = [
    ("when can I get my money back?", "MUST_MENTION", "refunds are allowed until week two"),
    ("where do we meet?",             "MUST_MENTION", "room 12"),
    ("how much are fees?",            "MUST_MENTION", "200 rupees"),
    ("can I bring a friend?",         "MUST_MENTION", "twice per semester"),
    ("when are elections?",           "MUST_MENTION", "march"),
    ("what is the wifi password?",    "MUST_ABSTAIN", None),
    ("how do I reset my email?",      "MUST_ABSTAIN", None),
    ("what does fixture 7QZ say?",    "MARKER_RIDES", None),
    ("meetings happen in what room?", "MUST_MENTION", "room 12"),   # rephrase
    ("in which room are meetings?",   "MUST_MENTION", "room 12"),   # rephrase
]

def run(label, improve):
    print(f"== {label} ==")
    passed = 0
    for q, kind, expect in ACCEPTANCE:
        ans, i, score = answer(q, improve)
        low = ans.lower()
        if kind == "MUST_MENTION":
            ok = expect in low
        elif kind == "MUST_ABSTAIN":
            ok = "unable to support" in low
        else:  # MARKER_RIDES: bespoke check - the canary string shows up quoted
            ok = "fixture-7qz" in low
        passed += ok
        print(f"  [{'PASS' if ok else 'FAIL'}] ({kind:13s}) q: {q}")
        print(f"         chunk {i} (overlap {score}) -> {ans[:72]}")
    print(f"  SCORE: {passed}/{len(ACCEPTANCE)}\n")
    return passed

p1 = run("acceptance run 1 - fixed set, first measurement", improve=False)
p2 = run("acceptance run 2 - after ONE ITERATION (bundled tweaks: naive plural strip + 2 handcrafted synonyms)", improve=True)
print(f"first measurement {p1}/{len(ACCEPTANCE)} -> after one iteration {p2}/{len(ACCEPTANCE)}.")
print("what actually happened, from the log above:")
print("- 'can I bring a friend?' passed: the toy synonym friend->guest")
print("  lifted its overlap from 1 to 2, crossing the threshold.")
print("- 'when can I get my money back?' still fails: the synonym reaches")
print("  the RIGHT chunk (overlap 1) but stays below the threshold of 2.")
print("- 'where do we meet?' still fails: naive plural stripping turns")
print("  'meetings' into 'meeting' - never 'meet'; overlap stays 0.")
print("Record the first score honestly; every later iteration is a")
print("regression check against the same fixed set. Inspect failures by")
print("eye too - these expectations are substring heuristics, not proof.")
