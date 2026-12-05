# Alpha Forge AI Lab - Lesson 2 lab: Tokens, how the model reads
# Runs anywhere Python runs. In Google Colab (Google's cloud), run this first in its own cell:
#     !pip install tiktoken
# For full privacy, install Python on your own machine and run it there instead.
# Use made-up example strings like the ones below before trying anything personal.
import tiktoken

enc = tiktoken.get_encoding("cl100k_base")  # tiktoken maps gpt-4 / gpt-3.5-turbo here; try "o200k_base" (gpt-4o) too

samples = [
    "Zorvik Malhotra",                          # a made-up name - swap in any string you like
    "I want to learn artificial intelligence",
    "मुझे आर्टिफिशियल इंटेलिजेंस सीखना है",      # same meaning, in Hindi
    "😂🔥🚀✨",                                   # four emoji
    "strawberry",
    "unbelievable",
]

for s in samples:
    ids = enc.encode(s)
    # Show raw bytes per token: accurate even when one token is only PART of a
    # multi-byte character (common for Hindi and emoji on cl100k_base).
    pieces = [enc.decode_single_token_bytes(i) for i in ids]
    print(f"{len(ids):>3} tokens | {s!r}")
    print(f"          ids    -> {ids}")
    print(f"          bytes  -> {pieces}")
