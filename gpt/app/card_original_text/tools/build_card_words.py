"""Build the compact UI-only index from confirmed original card wording."""
import json
from pathlib import Path

source = Path(__file__).resolve().parents[1]
app = source.parent
load = lambda p: json.loads(p.read_text(encoding="utf-8"))
manifest = load(source / "direct_review/manifest.json")
cards = load(app.parent.parent / "engine/data/cards.json")
words = {}

def add(card_id, text):
    if card_id in words:
        raise ValueError(f"Duplicate: {card_id}")
    if text is not None and (not isinstance(text, str) or not text.strip()):
        raise ValueError(f"Invalid wording: {card_id}")
    # These two verified legacy records have the author's printed credit
    # embedded in the prose. Preserve the review files; omit the credit only
    # in the UI wording, as is already done for the other reviewed cards.
    for cid, suffix in (("U02889", "By-제마쭈니"), ("U08564", " BY-신짱님.")):
        if card_id == cid and text and text.endswith(suffix):
            text = text[:-len(suffix)]
    words[card_id] = text

for key, record in load(source / "verified_text.json").items():
    assert record["review_status"] == "manually_verified", key
    add(key, record["verified_original_text"])
for shard in sorted((source / "direct_review").glob("review_*.json")):
    for key, record in load(shard).items():
        result = record["review_result"]
        if result == "verified":
            add(key, record["verified_original_text"])
        elif result == "no_printed_lore":
            add(key, None)
        else:
            raise ValueError(f"Unconfirmed wording: {key}")
assert set(words) == set(cards), "Card ID mismatch"
assert len(words) == manifest["target"] == manifest["checked"]
assert sum(v is None for v in words.values()) == manifest["review_result_counts"]["no_printed_lore"]
assert sum(v is not None for v in words.values()) == manifest["review_result_counts"]["verified"]
# One record per line, no review metadata or OCR candidates.
out = "{\n" + ",\n".join(json.dumps(k, ensure_ascii=False)+":"+json.dumps(v, ensure_ascii=False) for k,v in sorted(words.items())) + "\n}\n"
(app / "card_words.json").write_text(out, encoding="utf-8")
print(f"{len(words)} card IDs; {sum(v is not None for v in words.values())} confirmed texts")
