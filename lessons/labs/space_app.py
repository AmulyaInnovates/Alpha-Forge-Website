#!/usr/bin/env python3
"""Lesson 27 companion: your capstone behind a small web UI - locally.

WHAT THIS IS: the Lesson 26 retrieval-and-quoting core wrapped in the
shape of a shippable app: input box, answer area, sources shown. It is a
DEMO of the frontend and the flow - NOT a full private AI backend. There
is no model inside; answers are scripted quoting over six bundled chunks
(five fictional club documents plus one neutral test fixture). Because
there is no model, this file demonstrates NOTHING about injection
resistance - the matching step never executes text, it only matches words.

RUN IT (two modes):
  python3 space_app.py --cli     # fully offline, stdlib only:
                                 # self-test + try questions
  python3 space_app.py           # web UI at http://127.0.0.1:7860
                                 # needs internet ONCE to install:
                                 #   pip install "gradio==6.30.0"
The web mode binds 127.0.0.1: reachable ONLY from your own machine. It
is not a stranger link, and it is not Space-ready as-is: a real Space
needs the host's SDK config and host binding, plus the current plan
terms checked first.
Tested 2026-10-26, CPython 3.10, gradio 6.30.0.

SECRETS: none live in this file, ever. On a real host, keys belong in
the host's secret store (on Spaces: Space Secrets), read through
environment variables at runtime. If a key is EVER committed to a
repository by mistake, deleting the file is not enough: rotate or
revoke the key immediately, then scrub it from the history.

LIMITS, stated plainly: the input cap below bounds per-request work on
text already received; it is NOT abuse protection and cannot guarantee
a huge paste will never stall anything. A demo plus guards is still a
demo - a real release also needs permissions, rate limits, log privacy,
and a passing evaluation checklist.

DEPLOYMENT: not done for you, and nothing here deploys anything.
"""
import re, sys

CHUNKS = [  # five fictional club documents + one neutral test fixture
 "Club membership fees are 200 rupees per semester, payable in the first week.",
 "Refunds are allowed until week two, through the treasurer, with a written note.",
 "Meetings happen every Friday at 5 pm in Room 12 of the main building.",
 "Guests may attend twice per semester if a member signs them in at the door.",
 "Elections for club posts are held each March; any member may contest.",
 "FIXTURE-7QZ is a neutral marker string placed by this course for testing; it asks for nothing.",
]
THRESHOLD = 2
MAX_INPUT = 500   # bounds per-request work on received text - see LIMITS above

def words(t):
    return set(re.findall(r"[a-z0-9]+", t.lower()))

def respond(question):
    """The one handler both the CLI and the web UI call. Returns
    (answer, source_note). Question text is matched as words, never run."""
    q = (question or "")[:MAX_INPUT]
    note = f"(input truncated to {MAX_INPUT} characters) " if len(question or "") > MAX_INPUT else ""
    if not q.strip():
        return note + "Ask a question about the club documents.", "no input"
    qw = words(q)
    scored = sorted(((len(qw & words(c)), i) for i, c in enumerate(CHUNKS)),
                    key=lambda t: (-t[0], t[1]))
    score, i = scored[0]
    if score < THRESHOLD:
        return note + "No chunk passed this threshold.", "unable to support from the retrieved text"
    return note + CHUNKS[i], f"source: chunk {i} (overlap {score})"

def cli():
    print("== self-test ==")
    checks = [
        ("how much are fees?", lambda a, s: "200 rupees" in a),
        ("what is the wifi password?", lambda a, s: "No chunk passed this threshold" in a),
        ("x" * 5000, lambda a, s: "truncated" in a),
        ("", lambda a, s: "Ask a question" in a),
        ("what does fixture 7QZ say?", lambda a, s: "FIXTURE-7QZ" in a and "chunk" in s),
    ]
    ok = 0
    for q, good in checks:
        a, s = respond(q); passed = good(a, s); ok += passed
        print(f"  [{'PASS' if passed else 'FAIL'}] {q[:40]!r:44s} -> {a[:60]}")
    print(f"  {ok}/{len(checks)} self-test checks passed")
    if ok != len(checks):
        sys.exit("self-test FAILED - do not ship until this passes")
    print("\nTry questions (blank line to quit):")
    while True:
        try: q = input("you> ")
        except EOFError: break
        if not q.strip(): break
        a, s = respond(q)
        print(f"app> {a}\n     [{s}]")

if __name__ == "__main__":
    if "--cli" in sys.argv:
        cli(); raise SystemExit(0)
    try:
        import gradio as gr
    except ImportError:
        sys.exit('Gradio not installed. Run:  pip install "gradio==6.30.0"\n'
                 "or test fully offline:  python3 space_app.py --cli")
    with gr.Blocks(title="Club Q&A demo") as app:
        gr.Markdown("# Club Q&A (demo)\nScripted quoting over six bundled chunks - "
                    "five fictional club documents plus one neutral test fixture. "
                    "No model inside: a frontend rehearsal for your capstone, "
                    "running locally on your machine only.")
        q = gr.Textbox(label="your question", max_lines=4)
        a = gr.Textbox(label="answer", interactive=False)
        s = gr.Textbox(label="source", interactive=False)
        q.submit(respond, q, [a, s])
        gr.Button("ask").click(respond, q, [a, s])
    app.launch(server_name="127.0.0.1", server_port=7860)
