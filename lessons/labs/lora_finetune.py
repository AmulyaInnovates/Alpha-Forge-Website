# LoRA fine-tune of a small open model - Alpha Forge AI Lab, Lesson 21
#
# HOW TO RUN (CPU, no GPU):
#   pip install torch transformers peft
#   python lora_finetune.py
# Tested locally with torch 2.14.1+cpu, transformers 5.20.2, peft 0.21.2
# (Oct 2026). Validated on a local machine, not on Colab.
#
# NEEDS (honest list, not guarantees): internet for pip install and for the
# ONE-TIME download of the base model (about 350 MB on disk for the MODEL
# ALONE - the installed libraries need additional disk); roughly 2 GB
# free RAM was observed on the test machine; that machine had 1 CPU core and
# the full run took about 1 minute there - your machine will differ.
#
# THE BASE MODEL: distilgpt2 (81.9M weights), from
#   https://huggingface.co/distilgpt2
# At test time its model page listed the Apache-2.0 license, and this script
# downloads it WITHOUT an account or token - access terms can change, so
# check the model page yourself. The download is a pinned revision and a
# safetensors file (no arbitrary code is executed from the repo).
#
# THE TASK: teach the model one fixed output format - normalizing a messy
# (invented, fictional) address into "line | city | state | pin".
# All addresses below are invented for this course and name no real person.
# 20 pairs are used for training. Four new addresses are held out: the
# first three were used while developing this script (exploratory), and the
# fourth is a RESERVED check, evaluated once at the end - do not tune on it.
#
# HONEST NOTES:
# - A tiny demonstration on a small base model, not a production recipe.
# - Fine-tuning can change some behaviors and leave (or worsen) others;
#   the held-out comparison matters more than any loss number. The printed
#   "last-batch loss" is the loss of the final training batch, not a
#   measured overall score.
import os, time, torch
from transformers import AutoModelForCausalLM, AutoTokenizer
from peft import LoraConfig, get_peft_model

torch.set_num_threads(4)
torch.manual_seed(42)

BASE = "distilgpt2"
REVISION = "2290a62682d06624634c1f46a6ad5be0f47f38aa"  # pinned, tested
PAIRS = [  # (messy input, fixed output) - ALL FICTIONAL, exactly 4 fields each
 ("h.no 12 near old banyan, rampur, UP - 244001", "12, Near Old Banyan | Rampur | Uttar Pradesh | 244001"),
 ("flat 3b, sunrise aptts, sector 9, belapur navi mumbai 400614", "Flat 3B, Sunrise Apartments, Sector 9, Belapur | Navi Mumbai | Maharashtra | 400614"),
 ("88 gandhi marg, jaipur raj 302001", "88, Gandhi Marg | Jaipur | Rajasthan | 302001"),
 ("plot 7, lake view rd, bhopal MP, 462003", "Plot 7, Lake View Road | Bhopal | Madhya Pradesh | 462003"),
 ("no. 45, 2nd cross, malleshwaram, bangalore - 560003", "45, 2nd Cross, Malleshwaram | Bengaluru | Karnataka | 560003"),
 ("h 22, ashok nagar, patna, bihar, 800001", "H-22, Ashok Nagar | Patna | Bihar | 800001"),
 ("shop 4, station road, thrissur kl 680001", "Shop 4, Station Road | Thrissur | Kerala | 680001"),
 ("301 green heights, viman nagar, pune 411014 MH", "301, Green Heights, Viman Nagar | Pune | Maharashtra | 411014"),
 ("village kheda, post rampura, distt sitapur up 261001", "Village Kheda, Post Rampura | Sitapur | Uttar Pradesh | 261001"),
 ("9, temple street, mylapore chennai tn 600004", "9, Temple Street, Mylapore | Chennai | Tamil Nadu | 600004"),
 ("quarter no 5, railway colony, bilaspur cg 495001", "Quarter 5, Railway Colony | Bilaspur | Chhattisgarh | 495001"),
 ("d-18 model town, ludhiana, punjab, 141002", "D-18, Model Town | Ludhiana | Punjab | 141002"),
 ("house 77, rajaji salai, guwahati, assam 781001", "House 77, Rajaji Salai | Guwahati | Assam | 781001"),
 ("f.no 2, silver oak, baner road pune, maharashtra 411045", "F-2, Silver Oak, Baner Road | Pune | Maharashtra | 411045"),
 ("33 park circus, kolkata wb 700017", "33, Park Circus | Kolkata | West Bengal | 700017"),
 ("ward 6, main bazaar, gangtok, sk 737101", "Ward 6, Main Bazaar | Gangtok | Sikkim | 737101"),
 ("room 11, youth hostel rd, shimla hp 171001", "Room 11, Youth Hostel Road | Shimla | Himachal Pradesh | 171001"),
 ("b 9 nehru enclave, bhopal, mp - 462011", "B-9, Nehru Enclave | Bhopal | Madhya Pradesh | 462011"),
 ("plot 101, mg road, indore MP 452001", "Plot 101, MG Road | Indore | Madhya Pradesh | 452001"),
 ("k-3 civil lines, kanpur, uttar pradesh 208001", "K-3, Civil Lines | Kanpur | Uttar Pradesh | 208001"),
]
EXPLORE = [  # held out from training; used while developing this script
 "g 14, lake colony, udaipur raj 313001",
 "no 28, beach road, pondicherry py 605001",
 "h.no 56, orchard lane, shillong, meghalaya 793001",
]
RESERVED = ["flat 12c, river view apt, varanasi UP 221001"]  # evaluated ONCE, at the end
OFF_DIST = "write a short poem about the monsoon"  # one fixed off-distribution prompt
EPOCHS = 12; LR = 2e-4; MAXTOK = 96
OUT = "address_adapter"
if os.path.exists(OUT):
    raise SystemExit(f"{OUT}/ already exists - rename it, then run again.")

# data sanity checks - loud failures, no silent skipping
for m, f in PAIRS:
    assert f.count(" | ") == 3, f"target must have exactly 4 fields: {f!r}"

def prompt_of(messy): return f"normalize: {messy}\nfixed:"
def target_of(fixed): return f" {fixed}" + tok.eos_token

print(f"loading {BASE} @ {REVISION[:8]} (safetensors, pinned revision)...")
tok = AutoTokenizer.from_pretrained(BASE, revision=REVISION, trust_remote_code=False)
tok.pad_token = tok.eos_token
base = AutoModelForCausalLM.from_pretrained(BASE, revision=REVISION,
                                          use_safetensors=True, trust_remote_code=False)

def generate(model, prompt, n=48):
    # greedy decoding, capped at n new tokens (a cap, not a forced length);
    # generation stops early if the model emits the end-of-text token
    model.eval()
    ids = tok(prompt, return_tensors="pt").input_ids
    with torch.no_grad():
        out = model.generate(ids, max_new_tokens=n, do_sample=False,
                             pad_token_id=tok.eos_token_id)
    return tok.decode(out[0][ids.shape[1]:], skip_special_tokens=True)

print("\n=== BEFORE fine-tuning (base model; 3 exploratory held-out inputs) ===")
for h in EXPLORE:
    print(f"  input:  {h}\n  output:{generate(base, prompt_of(h))!r}\n")
print("--- off-distribution probe (ONE fixed prompt, before) ---")
print(f"  input:  {OFF_DIST!r}\n  output:{generate(base, OFF_DIST)!r}\n")
print("--- RESERVED final check, base side (computed BEFORE wrapping/tuning) ---")
RESERVED_BASE = generate(base, prompt_of(RESERVED[0]))
print(f"  base:  {RESERVED_BASE!r}")

cfg = LoraConfig(r=8, lora_alpha=16, target_modules=["c_attn"],
                 lora_dropout=0.0, bias="none", task_type="CAUSAL_LM")
model = get_peft_model(base, cfg)
model.print_trainable_parameters()
model.train()
opt = torch.optim.AdamW(model.parameters(), lr=LR)

# each example = prompt + answer in one sequence; the loss is computed ONLY
# on the answer tokens (prompt token positions are masked out with -100)
examples = [(prompt_of(m), target_of(f)) for m, f in PAIRS]
for p, t in examples:
    n = tok(p, return_tensors="pt").input_ids.shape[1] + tok(t, return_tensors="pt").input_ids.shape[1]
    assert n <= MAXTOK, f"example too long ({n} tokens): {p!r} - shorten it"
t0 = time.time(); step = 0
for ep in range(EPOCHS):
    order = torch.randperm(len(examples), generator=torch.Generator().manual_seed(100+ep)).tolist()
    for i in order:
        p, t = examples[i]
        pid = tok(p, return_tensors="pt").input_ids
        tid = tok(t, return_tensors="pt").input_ids
        ids = torch.cat([pid, tid], dim=1)
        labels = ids.clone(); labels[0, :pid.shape[1]] = -100
        loss = model(ids, labels=labels).loss
        opt.zero_grad(); loss.backward(); opt.step()
        step += 1
    print(f"  epoch {ep+1}/{EPOCHS}: last-batch loss {loss.item():.3f}")
dt = time.time() - t0
print(f"\ntraining: {step} steps in {dt:.1f}s on CPU ({torch.get_num_threads()} threads)")

print("\n=== AFTER fine-tuning (same 3 exploratory held-out inputs, greedy) ===")
for h in EXPLORE:
    print(f"  input:  {h}\n  output:{generate(model, prompt_of(h))!r}\n")
print("--- off-distribution probe (same ONE prompt, after) ---")
print(f"  input:  {OFF_DIST!r}\n  output:{generate(model, OFF_DIST)!r}\n")
print("NOTE: one off-distribution prompt is an observation, not a verdict on")
print("general ability. Compare yours with the base model's and describe it.")

print("\n=== RESERVED final check (tuned side evaluated ONCE, never tuned on) ===")
print(f"  base:  {RESERVED_BASE!r}  (from before training)")
print(f"  tuned: {generate(model, prompt_of(RESERVED[0]))!r}")

model.save_pretrained(OUT)
adapter_bytes = sum(os.path.getsize(os.path.join(OUT, f)) for f in os.listdir(OUT))
from huggingface_hub import hf_hub_download
model_file = hf_hub_download(BASE, "model.safetensors", revision=REVISION)
model_bytes = os.path.getsize(model_file)
print(f"\nadapter files on disk: {adapter_bytes:,} bytes")
print(f"base model file on disk (model.safetensors): {model_bytes:,} bytes")
print("reminder: results vary by machine and library version; the held-out")
print("before/after comparison matters more than any single number here.")
