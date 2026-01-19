import os
import shutil
import uuid
from typing import List
from fastapi import FastAPI, UploadFile, File, Form, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from fastapi.staticfiles import StaticFiles
from pydantic import BaseModel
import uvicorn

from deduplicator import deduplicate_images

app = FastAPI(title="Image Deduplicator API")

# Enable CORS for frontend
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_methods=["*"],
    allow_headers=["*"],
)

UPLOAD_DIR = "uploads"
os.makedirs(UPLOAD_DIR, exist_ok=True)

# Serve uploaded images as static files
app.mount("/images", StaticFiles(directory=UPLOAD_DIR), name="images")

class DeleteRequest(BaseModel):
    filenames: List[str]

@app.post("/deduplicate")
async def deduplicate(
    files: List[UploadFile] = File(...), 
    threshold: float = Form(0.90),
    representative_size: int = Form(3)
):
    # Clear upload directory for a clean state each run (optional, but good for this demo)
    # Be careful not to delete during concurrent runs if scaled
    # shutil.rmtree(UPLOAD_DIR)
    # os.makedirs(UPLOAD_DIR, exist_ok=True)
    
    saved_paths = []
    for file in files:
        if not file.filename.lower().endswith(('.png', '.jpg', '.jpeg', '.webp', '.heic')):
            continue
            
        file_extension = os.path.splitext(file.filename)[1]
        # Use content hash or UUID to avoid filename collisions if multiple users upload same name
        unique_filename = f"{uuid.uuid4()}{file_extension}"
        file_path = os.path.join(UPLOAD_DIR, unique_filename)
        print(file_path)
        with open(file_path, "wb") as buffer:
            shutil.copyfileobj(file.file, buffer)
        
        saved_paths.append(file_path)

    if not saved_paths:
        raise HTTPException(status_code=400, detail="No valid images uploaded")

    results = deduplicate_images(saved_paths, threshold=threshold, rep_size=representative_size)
    print(results)
    # Adjust paths in results to be URLs
    def to_url(res_list):
        for item in res_list:
            item["url"] = f"/images/{os.path.basename(item['path'])}"
        return res_list

    results["deduplicated"] = to_url(results["deduplicated"])
    results["duplicates"] = to_url(results["duplicates"])
    results["representatives"] = to_url(results["representatives"])

    return results

@app.post("/delete")
async def delete_files(request: DeleteRequest):
    deleted = []
    errors = []
    for filename in request.filenames:
        file_path = os.path.join(UPLOAD_DIR, filename)
        try:
            if os.path.exists(file_path):
                os.remove(file_path)
                deleted.append(filename)
            else:
                errors.append(f"{filename} not found")
        except Exception as e:
            errors.append(f"Error deleting {filename}: {str(e)}")
    
    return {"deleted": deleted, "errors": errors}

if __name__ == "__main__":
    uvicorn.run(app, host="0.0.0.0", port=8000)
