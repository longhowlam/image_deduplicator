# Image Deduplicator

A modern web application to deduplicate images using **Semantic Hashing ([semhash](https://github.com/MinishLab/semhash))**. Built with a FastAPI backend and a React frontend.

## Features
- **Folder Drag & Drop**: Easy batch processing of images.
- **AI-Powered Deduplication**: Uses CLIP embeddings to find duplicates even if resolution or format differs.
- **Adjustable Threshold**: Fine-tune how "similar" images must be to be considered duplicates.
- **Representative Images**: Automatically identifies the best examples from your collection.
- **Efficient Management**: View and delete duplicate images directly from the UI.

## Tech Stack
- **Frontend**: React (Vite), Axios, Lucide React, Framer Motion.
- **Backend**: FastAPI (Python), semhash, Pillow, Sentence Transformers.

## Setup Instructions

### Backend
1. Navigate to the backend directory:
   ```bash
   cd backend
   ```
2. Install dependencies:
   ```bash
   pip install -r requirements.txt
   ```
3. Start the server:
   ```bash
   python main.py
   ```
   The API will run on `http://localhost:8000`.

### Frontend
1. Navigate to the frontend directory:
   ```bash
   cd frontend
   ```
2. Install dependencies:
   ```bash
   npm install
   ```
3. Start the development server:
   ```bash
   npm run dev
   ```
   The app will be available at `http://localhost:5173`.

## Usage
1. Drag a folder of images into the upload zone.
2. Adjust the threshold slider if needed (default `0.90`).
3. Click **Deduplicate Images**.
4. Review results:
   - **Representative Images**: The best shots.
   - **Unique Gallery**: Your cleaned collection.
   - **Identified Duplicates**: Redundant images you can delete.
