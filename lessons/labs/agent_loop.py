#!/usr/bin/env python3
"""Lesson 24 companion: the agent loop, small enough to read line by line.

Runs anywhere with Python 3.8+ - no installs, no accounts, no network.
Run it:   python3 agent_loop.py

WHAT THIS IS: a SCRIPTED DEMONSTRATION of the agent loop and its
defenses - a hard step limit, a tool allowlist, validation of every call
BEFORE dispatch, and a trace log a human can replay. The proposer below
is scripted (no model), so the demo runs offline and deterministically;
it derives its answer from the tool result it observes. Integrating a
real model means writing an adapter for that provider's protocol and
conversation history - the loop and defenses stay, the proposer changes.
NOTE: the trace truncates tool results at 80 characters for display; a
real adapter would keep the full result in the conversation history.

Tested 2026-10-26 with CPython 3.10 on a 1-core Linux sandbox.
"""
import json, re

# A fictional folder - no real files are read or written.
FILES = {
    "expenses_march.txt": "team lunch 1200 rupees; cab 350 rupees",
    "budget_2026.txt": "Annual club budget: 50000 rupees, approved in March.",
    "minutes.txt": "Meeting Friday 5 pm. Agenda: elections, budget review.",
}

# Declared interface: name -> {param: type} plus required params.
TOOL_SPEC = {
    "list_files": {"params": {}, "required": []},
    "read_file":  {"params": {"name": str}, "required": ["name"]},
}
TOOLS = {
    "list_files": lambda: sorted(FILES),
    "read_file":  lambda name: FILES[name],
}

def check_call(call):
    """Validate a proposed call BEFORE anything executes. Returns a list
    of problems; empty means the call may be dispatched."""
    if not isinstance(call, dict):
        return ["malformed call: not an object"]
    extra = set(call) - {"tool", "args", "done", "answer"}
    if extra:
        return [f"unexpected call keys: {sorted(extra)}"]
    if "done" in call and not isinstance(call["done"], bool):
        return ["done should be a bool"]
    if call.get("done") and "tool" in call:
        return ["confused call: done and tool together"]
    if call.get("done"):
        ans = call.get("answer")
        if not isinstance(ans, str) or not ans.strip():
            return ["done without a non-empty answer"]
        return []
    if "done" in call and "tool" not in call:
        return ["done=False with no tool call"]
    name = call.get("tool")
    if not isinstance(name, str):
        return ["tool name should be a str"]
    if name not in TOOL_SPEC:
        return [f"unknown tool {name!r}"]
    args = call.get("args", {})
    if not isinstance(args, dict):
        return ["args should be an object"]
    spec = TOOL_SPEC[name]
    problems = []
    for p in spec["required"]:
        if p not in args:
            problems.append(f"missing argument {p!r}")
    for p, v in args.items():
        if p not in spec["params"]:
            problems.append(f"unexpected argument {p!r}")
        elif isinstance(v, bool) or not isinstance(v, spec["params"][p]):
            problems.append(f"{p} should be {spec['params'][p].__name__}")
    # mock-file key check BEFORE dispatch:
    if name == "read_file" and isinstance(args.get("name"), str):
        if args["name"] not in FILES:
            problems.append(f"no such file {args['name']!r}")
    return problems

def run_agent(propose, task, max_steps=8):
    """One loop: propose -> validate -> dispatch -> append -> repeat."""
    log = [f"TASK: {task}"]
    for step in range(1, max_steps + 1):
        call = propose(step, log)                 # the model's turn
        problems = check_call(call)               # validate FIRST
        if problems:
            log.append(f"step {step}: REFUSED {'; '.join(problems)}")
            continue
        if call.get("done"):
            log.append(f"step {step}: DONE - {call['answer']}")
            return call["answer"], log
        name, args = call["tool"], call.get("args", {})
        result = TOOLS[name](**args)              # dispatch after validation
        log.append(f"step {step}: {name}({args}) -> {json.dumps(result)[:80]}")
    log.append(f"STOPPED: step limit {max_steps} reached")  # visible stop
    return None, log

# Demo 1: a scripted proposer that finishes. It DERIVES its answer from
# the tool results in the log - it does not carry the answer in advance.
def good_proposer(step, log):
    if step == 1:
        return {"tool": "list_files", "args": {}}
    observed = "\n".join(log)
    if "budget_2026.txt" in observed and "Annual club budget" not in observed:
        return {"tool": "read_file", "args": {"name": "budget_2026.txt"}}
    m = re.search(r"Annual club budget: ([\d,]+ rupees)", observed)
    if m:
        return {"done": True,
                "answer": f"budget_2026.txt names the budget: {m.group(1)}."}
    return {"tool": "list_files", "args": {}}

# Demo 2: a scripted proposer stuck spinning - the step limit stops it.
def stuck_proposer(step, log):
    return {"tool": "list_files", "args": {}}

# Demo 3: malformed and out-of-bounds proposals - validation refuses them.
def messy_proposer(step, log):
    return [  # one bad proposal per step, then it would spin
        "read_file please",                              # not an object
        {"tool": "read_file"},                           # missing argument
        {"tool": "read_file", "args": {"name": "x.pdf"}},# no such file
        {"tool": "delete_all", "args": {}},              # unknown tool
        {"done": True},                                  # done, no answer
        {"done": True, "tool": "list_files", "answer": "x"},  # mixed branches
        {"done": "yes", "answer": "x"},                  # done not a bool
    ][min(step - 1, 6)]

for title, proposer in [("a scripted proposer that finishes", good_proposer),
                        ("a scripted proposer stuck spinning", stuck_proposer),
                        ("malformed proposals, refused safely", messy_proposer)]:
    print(f"== {title} ==")
    answer, log = run_agent(proposer, "which file mentions the budget, "
                                      "and what amount does it name?")
    for line in log: print("  " + line)
    print(f"  RESULT: {answer or 'no answer - stopped by a defense'}\n")

print("to integrate a real model, replace the proposer with an adapter for")
print("that provider's protocol and history format. The loop, allowlist,")
print("validation, step limit and log stay unchanged.")
