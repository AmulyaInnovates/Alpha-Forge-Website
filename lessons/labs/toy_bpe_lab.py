# Toy BPE lab - Alpha Forge AI Lab, Lesson 17
#
# HOW TO RUN (on your own computer, CPU, finishes in seconds):
#   pip install tokenizers tiktoken
# Part 4 needs internet twice: for pip install, and for the FIRST download
# of each tiktoken encoding file. Tokenization itself then runs locally.
#   python toy_bpe_lab.py
# Tested locally with tokenizers 0.23.3 and tiktoken 0.14.0 (Oct 2026).
# Validated on a local machine, not on Colab. The tiktoken section at the
# bottom is optional - the toy training above it needs only `tokenizers`.
#
# All training text below is fictional and written for this course.
#
# READ THIS BEFORE CHANGING THINGS:
# - This toy tokenizer sets unk_token="[UNK]" and has NO byte fallback.
#   A character the training corpus never contained becomes [UNK] - that is
#   LOST information, not compression. A lower token count is not better
#   when it hides [UNK] pieces.
# - The NFD normalizer below can change how characters are represented
#   (it decomposes combined marks). Normalization choices matter, and they
#   matter a lot for scripts like Devanagari.
from tokenizers import Tokenizer
from tokenizers.models import BPE
from tokenizers.trainers import BpeTrainer
from tokenizers.pre_tokenizers import Whitespace
from tokenizers import normalizers
from tokenizers.normalizers import NFD

CORPUS = [
 "The monsoon arrived over the small town before sunrise.",
 "Meera wrote letters to the river every morning.",
 "The river carried paper boats past the old bridge.",
 "A paper boat is a small promise made of folds.",
 "Meera folded the paper while the rain tapped the window.",
 "The bridge keeper counted the boats every morning.",
 "Every morning the town woke to the smell of wet earth.",
 "The river remembered every promise the town made.",
 "Paper boats do not travel far, but they travel bravely.",
 "The monsoon returned every year, and so did the letters.",
 "A fold, a promise, a boat, a river, a morning.",
 "The town measured time in monsoons and letters.",
 "Meera kept a list of boats that reached the bridge.",
 "The keeper kept a list of promises the river returned.",
 "Rain on the roof is the town's oldest song.",
 "The river sang back in folds and ripples.",
]
HINDI = [
 "मीरा हर सुबह नदी को पत्र लिखती थी।",
 "नदी कागज़ की नावें पुराने पुल तक ले जाती थी।",
]

def train(vocab_size, corpus):
    tok = Tokenizer(BPE(unk_token="[UNK]"))
    tok.normalizer = normalizers.Sequence([NFD()])
    tok.pre_tokenizer = Whitespace()
    trainer = BpeTrainer(vocab_size=vocab_size,
                         special_tokens=["[UNK]", "[PAD]", "[EOS]"])
    tok.train_from_iterator(corpus, trainer=trainer)
    return tok

TESTS = [
 "Meera folded a paper boat every morning.",
 "The keeper counted paper promises on the river.",
 "An invented sentence with the word zanzibarification.",
 "मीरा नदी को पत्र लिखती है।",
]

print("=== PART 1: requested vs achieved vocabulary size ===")
for size in (50, 200, 1000):
    tok = train(size, CORPUS)
    print(f"requested {size} -> achieved {tok.get_vocab_size()}")

print("\n=== PART 2: pieces at vocab 200 ===")
tok = train(200, CORPUS)
for t in TESTS[:3]:
    enc = tok.encode(t)
    print(f"{len(enc.ids):2d} tokens: {enc.tokens}")

print("\n=== PART 3: coverage is a data decision ===")
tok_no = train(200, CORPUS)
tok_yes = train(200, CORPUS + HINDI * 4)
for name, tk in (("english-only corpus", tok_no), ("corpus with Hindi", tok_yes)):
    enc = tk.encode("मीरा नदी को पत्र लिखती है।")
    print(f"{name}: Hindi sentence -> {len(enc.ids)} tokens, "
          f"[UNK] x{enc.tokens.count('[UNK]')}")
print("(every [UNK] is information the tokenizer cannot represent)")

# === PART 4 (optional): compare with OpenAI's published vocabularies ===
# Runs on YOUR machine: no account, and no text is pasted into a website.
# Needs: pip install tiktoken   (tested with tiktoken 0.14.0)
# These are RAW-TEXT counts for each named encoding version - not chat
# request counts, and token IDs are only meaningful inside one vocabulary.
# enc.encode(...) by default refuses special-token text; that default is
# left unchanged here.
try:
    import tiktoken
except ImportError:
    print("\n(part 4 skipped: pip install tiktoken to enable it)")
    raise SystemExit
print("\n=== PART 4: published vocabularies, measured locally ===")
SAMPLES = ["strawberry",
           "मीरा नदी को पत्र लिखती है।",
           "Meera writes letters to the river."]
for enc_name in ("cl100k_base", "o200k_base"):
    enc = tiktoken.get_encoding(enc_name)
    print(f"-- encoding: {enc_name}")
    for s in SAMPLES:
        ids = enc.encode(s)
        pieces = [enc.decode([i]) for i in ids]
        raw = [enc.decode_single_token_bytes(i) for i in ids]
        print(f"   input {s!r}\n   {len(ids)} tokens:")
        print(f"      ids:    {ids}")
        print(f"      pieces: {pieces}")
        print(f"      bytes:  {raw}")
        # A token can hold only PART of a Unicode character, so decoding one
        # token alone may show a replacement symbol - the raw bytes are exact.
