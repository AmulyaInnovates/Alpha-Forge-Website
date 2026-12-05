"""
Zero to ALPHA - Bonus: MCP lab (after Step 24)
One file, three parts. No API keys, no accounts, no private data.

  python mcp_lab.py --server     -> run as an MCP server (Part 1 uses this for you)
  python mcp_lab.py              -> run all three parts
  python mcp_lab.py 1|2|3        -> run one part

Install first (Python 3.11 or newer):   pip install "mcp==2.3.0"
Tested with mcp 2.3.0 (Nov 2026). Needs internet for Parts 1 and 2.
"""
import json
import sys
import urllib.parse
import urllib.request

from mcp.server import MCPServer

# ---------------------------------------------------------------
# THE SERVER  (the side that owns the tools)
# ---------------------------------------------------------------
server = MCPServer("AlphaLab", instructions="Small demo server: city lookup and word counting.")


def _get_json(url: str) -> dict:
    req = urllib.request.Request(url, headers={"User-Agent": "zero-to-alpha-lab"})
    with urllib.request.urlopen(req, timeout=15) as r:
        return json.load(r)


@server.tool()
def city_info(city: str) -> str:
    """Look up a city: country, region, population, coordinates, local time (real data from Open-Meteo geocoding, no API key)."""
    from datetime import datetime
    from zoneinfo import ZoneInfo

    q = urllib.parse.urlencode({"name": city, "count": 1})
    geo = _get_json(f"https://geocoding-api.open-meteo.com/v1/search?{q}")
    if not geo.get("results"):
        return f"No city found called {city!r}."
    p = geo["results"][0]
    try:
        now = datetime.now(ZoneInfo(p["timezone"])).strftime("%H:%M")
    except Exception:
        now = "unknown"
    return (f"{p['name']}, {p.get('admin1', '?')}, {p.get('country', '?')}. "
            f"Population {p.get('population', 'unknown')}. "
            f"Lat/lon {p['latitude']}, {p['longitude']}. "
            f"Timezone {p['timezone']}, local time now {now}.")


@server.tool()
def count_words(text: str) -> int:
    """Count the words in some text."""
    return len(text.split())


@server.resource("alphalab://about")
def about() -> str:
    """What this server is."""
    return "AlphaLab: a tiny MCP server built in Zero to ALPHA. City data from Open-Meteo geocoding."


# ---------------------------------------------------------------
# THE CLIENT SIDE  (the app / host that connects)
# ---------------------------------------------------------------
def show_tools(listing):
    for t in listing.tools:
        print(f"  - {t.name}: {(t.description or '').strip()[:70]}")
        print(f"      inputs: {json.dumps(t.input_schema.get('properties', {}))[:110]}")


async def part1():
    """Connect to OUR server over stdio (the client starts it as a subprocess)."""
    from mcp import Client, StdioServerParameters

    print("\n=== PART 1: our own server, over stdio ===")
    params = StdioServerParameters(command=sys.executable, args=[__file__, "--server"])
    async with Client(params) as client:
        print("Server:", client.server_info.name if client.server_info else "?")
        print("Protocol version agreed:", client.protocol_version)
        print("Tools it offers:")
        show_tools(await client.list_tools())
        r = await client.call_tool("count_words", {"text": "MCP is a standard plug for AI tools"})
        print("count_words ->", r.structured_content)
        r = await client.call_tool("city_info", {"city": "Delhi"})
        print("city_info ->", r.content[0].text)


async def part2():
    """Connect to a REAL public server that somebody else runs (DeepWiki, no login)."""
    from mcp import Client

    print("\n=== PART 2: a real public MCP server (DeepWiki) ===")
    async with Client("https://mcp.deepwiki.com/mcp") as client:
        print("Protocol version agreed:", client.protocol_version)
        print("Tools it offers:")
        show_tools(await client.list_tools())
        r = await client.call_tool("read_wiki_structure", {"repoName": "modelcontextprotocol/python-sdk"})
        print("\nread_wiki_structure (first 500 chars):")
        print(r.content[0].text[:500])


async def part3():
    """A tiny 'host' loop. A real AI model would pick the tool; here we script
    the choice so you can see exactly where the model's decision goes."""
    from mcp import Client, StdioServerParameters

    print("\n=== PART 3: the host loop with an allowlist gate ===")
    params = StdioServerParameters(command=sys.executable, args=[__file__, "--server"])
    ALLOWED = {"city_info", "count_words"}  # the host decides what is allowed
    async with Client(params) as client:
        # 1) discover tools   2) (model would choose)   3) validate   4) call   5) read result
        proposals = [
            {"name": "city_info", "arguments": {"city": "Mumbai"}},  # what a model might propose
            {"name": "delete_everything", "arguments": {}},                  # a tool that does not exist
        ]
        for p in proposals:
            print(f"\nModel proposes: {p['name']} {p['arguments']}")
            if p["name"] not in ALLOWED:
                print("  HOST: blocked, not on the allowlist.")
                continue
            ok = input("  HOST: run it? (y/n) ").strip().lower() == "y" if sys.stdin.isatty() else True  # asks you when run in a terminal
            if not ok:
                print("  HOST: you said no.")
                continue
            r = await client.call_tool(p["name"], p["arguments"])
            print("  RESULT handed back to the model:", r.content[0].text)
    print("\nTo plug in a real model: send the tool list to the model, let it return a tool name +")
    print("arguments, run the same check above, then give the result back to the model.")


if __name__ == "__main__":
    if "--server" in sys.argv:
        server.run()  # stdio by default
    else:
        import anyio

        which = [a for a in sys.argv[1:] if a in {"1", "2", "3"}] or ["1", "2", "3"]
        parts = {"1": part1, "2": part2, "3": part3}

        async def run():
            for w in which:
                await parts[w]()

        anyio.run(run)
