# Tiny char-level trainer - Alpha Forge AI Lab, Lesson 19
#
# HOW TO RUN (CPU only - tested on CPU, about 15 seconds):
#   pip install torch        # CPU build is fine: https://pytorch.org
#   python tiny_train.py     (baseline)   DUPLICATE=1 python tiny_train.py (duplicate test)
# Tested locally on CPU with torch 2.14.1+cpu, 4 threads (Oct 2026).
# No GPU, no account, no internet needed after install.
# Validated on a local machine, not on Colab.
#
# WHAT THIS IS: a small teaching analogue of the loop used to train large
# models - predict the next character, measure the error, nudge the weights
# with gradient descent. The weights start as random numbers and are learned
# by training. This exact script is a toy, not how big labs train.
#
# THE TRAINING TEXT below is fictional and written for this course. You can
# replace it with your OWN writing: keep it non-sensitive, and only text that
# is yours and OK to learn from (Step 16 rules). If your text is too short,
# the script stops with a clear message.
#
# DUPLICATE EXPERIMENT (lab four): run  DUPLICATE=1 python tiny_train.py
# The first paragraph is then copied 8 extra times. Everything else is held
# fixed: same seed, same number of updates, same fixed check text, and the
# script verifies the vocabulary is unchanged. What duplication does to the
# samples is yours to observe - record what you see.
#
# WHAT THE NUMBERS MEAN:
# - Loss is the model's average surprise at the correct next character.
#   A UNIFORM guess over the vocabulary would score ln(vocab size); a
#   randomly-initialized model is not exactly uniform, so the starting
#   loss will be near that number, not equal to it.
# - The loss below is measured on a FIXED piece of the training text (this
#   corpus repeats its lines several times). Falling loss shows the model
#   is fitting this text - it is not a measure of generalization.
import math, os, time, torch, torch.nn as nn
from torch.nn import functional as F

torch.set_num_threads(4)   # tested setting; more threads may run faster

PARAS = [
 "Meera wrote letters to the river every morning.",
 "The river carried paper boats past the old bridge.",
 "Monsoon rain drummed on the tin roof of the school.",
 "Dev counted the boats and wrote the number in chalk.",
 "The teacher smiled and pinned the best letter on the wall.",
 "Every evening the bridge lamp flickered on at six.",
 "Paper boats, paper letters, paper promises to the river.",
 "The town slept early and woke with the temple bell.",
 "Meera kept a notebook of everything the river returned.",
 "When the rain stopped, the children raced their boats again.",
]
BASE_TEXT = "\n".join(PARAS) + "\n"
BASELINE_TEXT = BASE_TEXT * 8
DUP = os.environ.get("DUPLICATE") == "1"
# duplicate mode = the exact baseline corpus PLUS 8 extra copies of paragraph 1
TEXT = BASELINE_TEXT + (PARAS[0] + "\n") * 8 if DUP else BASELINE_TEXT

# fixed check text: a prefix of the shared BASE_TEXT, so it is identical in
# every mode - and it always exists in the vocabulary, even if you replace
# the corpus with your own writing
if len(BASE_TEXT) <= 65:  # BLOCK+1 (BLOCK is 64, defined below)
    raise SystemExit(
        f"your text is too short: {len(BASE_TEXT)} characters, need more than {BLOCK+1}. "
        "Add more of your own writing and run again.")
CHECK_TEXT = BASE_TEXT[:120]

# config: deliberately tiny so a CPU survives it
BLOCK = 64; N_EMBD = 64; N_HEAD = 2; N_LAYER = 2
STEPS = 400; BATCH = 32; LR = 3e-3
mode = "DUPLICATE" if DUP else "baseline"
SAVE_PATH = f"tiny_model_{mode}.pt"   # distinct per mode; refuses to overwrite

# separate random streams: training batches, sampling
g_train  = torch.Generator().manual_seed(42)
g_sample = torch.Generator()

chars = sorted(set(TEXT))
base_chars = sorted(set(BASE_TEXT))
if chars != base_chars:
    raise SystemExit("vocabulary changed between modes - use text with the same characters.")
stoi = {c:i for i,c in enumerate(chars)}; itos = {i:c for c,i in stoi.items()}
V = len(chars)
data = torch.tensor([stoi[c] for c in TEXT], dtype=torch.long)
if os.path.exists(SAVE_PATH):
    raise SystemExit(f"{SAVE_PATH} already exists - rename the existing file, then run again.")
print(f"mode: {mode} | corpus: {len(TEXT)} characters, vocab size {V}")
print(f"a uniform guess would score ln({V}) = {math.log(V):.2f} "
      "(a random init is only NEAR this, not equal)")

class Block(nn.Module):
    def __init__(self):
        super().__init__()
        self.attn = nn.MultiheadAttention(N_EMBD, N_HEAD, batch_first=True)
        self.ff = nn.Sequential(nn.Linear(N_EMBD, 4*N_EMBD), nn.GELU(), nn.Linear(4*N_EMBD, N_EMBD))
        self.ln1 = nn.LayerNorm(N_EMBD); self.ln2 = nn.LayerNorm(N_EMBD)
    def forward(self, x):
        T = x.size(1)
        mask = torch.triu(torch.ones(T, T, device=x.device), 1).bool()
        a,_ = self.attn(x, x, x, attn_mask=mask, need_weights=False)
        x = self.ln1(x + a)          # residual connection + normalization
        x = self.ln2(x + self.ff(x)) # feed-forward + residual + normalization
        return x

class TinyGPT(nn.Module):
    def __init__(self):
        super().__init__()
        self.tok = nn.Embedding(V, N_EMBD); self.pos = nn.Embedding(BLOCK, N_EMBD)
        self.blocks = nn.Sequential(*[Block() for _ in range(N_LAYER)])
        self.head = nn.Linear(N_EMBD, V)
    def forward(self, idx, targets=None):
        x = self.tok(idx) + self.pos(torch.arange(idx.size(1), device=idx.device))
        logits = self.head(self.blocks(x))
        loss = None
        if targets is not None:
            loss = F.cross_entropy(logits.view(-1, V), targets.view(-1))
        return logits, loss

def get_batch():
    ix = torch.randint(0, len(data)-BLOCK-1, (BATCH,), generator=g_train)
    x = torch.stack([data[i:i+BLOCK] for i in ix])
    y = torch.stack([data[i+1:i+BLOCK+1] for i in ix])
    return x, y

def sample(model, n=120):
    model.eval()
    g_sample.manual_seed(0)   # same draws before and after: a fair comparison
    idx = torch.zeros((1, 1), dtype=torch.long)
    with torch.no_grad():
        for _ in range(n):
            logits,_ = model(idx[:, -BLOCK:])
            p = F.softmax(logits[0, -1], dim=-1)
            idx = torch.cat([idx, torch.multinomial(p.unsqueeze(0), 1, generator=g_sample)], dim=1)
    model.train()
    return "".join(itos[i] for i in idx[0].tolist())

torch.manual_seed(42)   # seeds the initial weights - before model creation
model = TinyGPT()
n_params = sum(p.numel() for p in model.parameters())
print(f"model: {n_params:,} weights (FLAN-T5-small, for scale: about 80,000,000)")
opt = torch.optim.AdamW(model.parameters(), lr=LR)

# ONE fixed eval batch from CHECK_TEXT - the same text in every mode and run
ct = torch.tensor([stoi[c] for c in CHECK_TEXT], dtype=torch.long)
stride = max(1, (len(ct) - BLOCK - 1) // 7)
ex = torch.stack([ct[i:i+BLOCK] for i in range(0, len(ct)-BLOCK, stride)][:8])
ey = torch.stack([ct[i+1:i+BLOCK+1] for i in range(0, len(ct)-BLOCK, stride)][:8])
def eval_loss():
    model.eval()
    with torch.no_grad(): _, l = model(ex, ey)
    model.train(); return l.item()

print("\nbefore training (0 updates), the model writes noise:")
print(repr(sample(model)))
checkpoints = [0] + list(range(50, STEPS+1, 50))
losses = {0: eval_loss()}
t0 = time.time()
for step in range(1, STEPS+1):          # exactly 400 updates
    x, y = get_batch()
    _, loss = model(x, y)
    opt.zero_grad(); loss.backward(); opt.step()
    if step in checkpoints:
        losses[step] = eval_loss()
dt = time.time() - t0
print(f"\nloss on the fixed check text (training text, not held-out text):")
for s in checkpoints: print(f"  after {s:4d} updates: {losses[s]:.3f}")
print(f"\ntraining took {dt:.1f}s on CPU ({torch.get_num_threads()} threads) for {STEPS} updates")
print("\nafter training, the same sampler draws text with learned patterns:")
print(repr(sample(model)))
torch.save({"config": {"block": BLOCK, "n_embd": N_EMBD, "n_head": N_HEAD,
                       "n_layer": N_LAYER, "vocab": V},
            "stoi": stoi, "itos": itos,
            "state_dict": model.state_dict()}, SAVE_PATH)
print(f"\ncheckpoint saved to {SAVE_PATH} (weights + vocab + config) - the file stays on your machine; nothing is uploaded.")
