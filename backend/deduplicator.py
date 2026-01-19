import os
from PIL import Image, ImageOps
from semhash import SemHash
from sentence_transformers import SentenceTransformer
from typing import List, Dict, Any

# Load the vision model once at module level
model = SentenceTransformer('clip-ViT-B-32')

def deduplicate_images(image_paths: List[str], threshold: float = 0.90, rep_size: int = 3) -> Dict[str, Any]:
    records = []
    
    for file_path in image_paths:
        try:
            img = Image.open(file_path)
            img = ImageOps.exif_transpose(img)
            img = img.convert("RGB")
            records.append({"img": img, "path": file_path})
        except Exception as e:
            print(f"Skipping {file_path}: {e}")

    if not records:
        return {
            "deduplicated": [],
            "duplicates": [],
            "representatives": [],
            "duplicate_ratio": 0.0,
            "exact_duplicate_ratio": 0.0
        }

    # Use semhash for deduplication
    semhash_obj = SemHash.from_records(records, columns=["img", "path"], model=model)
    
    # Get deduplicated results
    dedup_results = semhash_obj.self_deduplicate(threshold=threshold)
    selected_records = dedup_results.selected
    removed_records = dedup_results.filtered
    
    # Find representative images
    rep_size = min(max(1, rep_size), len(selected_records))
    representatives = semhash_obj.self_find_representative(selection_size=rep_size).selected

    print(f"number of deduplicated: {len(selected_records)}  photos out of {len(records)}.")
    print(f"number of representative: {len(representatives)}  photos out of {len(records)}.")
    print(dedup_results.duplicate_ratio)
    print(dedup_results.exact_duplicate_ratio)
    
    # Map paths for easy UI consumption
    def map_record(rec):
        # res.filtered items are DuplicateRecord objects, others are dicts
        actual_record = getattr(rec, "record", rec)
        return {
            "filename": os.path.basename(actual_record["path"]),
            "path": actual_record["path"]
        }

    return {
        "deduplicated": [map_record(r) for r in selected_records],
        "duplicates": [map_record(r) for r in removed_records],
        "representatives": [map_record(r) for r in representatives],
        "duplicate_ratio": float(dedup_results.duplicate_ratio),
        "exact_duplicate_ratio": float(dedup_results.exact_duplicate_ratio)
    }
