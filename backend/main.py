from fastapi import FastAPI, UploadFile, File, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from models import DatasetMetadata, PreprocessingRequest, SplitRequest, TrainRequest
from ml_service import ml_service
import shutil
import os

app = FastAPI(title="No-Code ML Pipeline API")

# Allow CORS for frontend
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],  # In production, specify the frontend URL
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

@app.get("/")
def read_root():
    return {"message": "Welcome to No-Code ML Pipeline API"}

@app.post("/upload")
async def upload_dataset(file: UploadFile = File(...)):
    try:
        # Check file extension
        if not file.filename.endswith(('.csv', '.xlsx')):
             raise HTTPException(status_code=400, detail="Invalid file type. Only CSV and Excel supported.")

        content = await file.read()
        filepath = ml_service.save_dataset(content, file.filename)
        metadata = ml_service.get_metadata(file.filename)
        preview = ml_service.get_preview(file.filename)
        
        return {
            "message": "File uploaded successfully",
            "metadata": metadata,
            "preview": preview
        }
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))

@app.get("/dataset/{filename}/preview")
def get_preview(filename: str):
    try:
        return ml_service.get_preview(filename)
    except FileNotFoundError:
        raise HTTPException(status_code=404, detail="Dataset not found")
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))

@app.post("/preprocess")
def preprocess_data(request: PreprocessingRequest):
    try:
        result = ml_service.preprocess_data(request.filename, request.columns, request.method)
        return result
    except FileNotFoundError:
        raise HTTPException(status_code=404, detail="Dataset not found")
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))

@app.post("/split")
def split_stats(request: SplitRequest):
    try:
        result = ml_service.split_data(request.filename, request.test_size)
        return result
    except FileNotFoundError:
         raise HTTPException(status_code=404, detail="Dataset not found")
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))

@app.post("/train")
def train_model(request: TrainRequest):
    try:
        # Defaults to 0.2 split if not persisted strictly, in this MVP we might want to pass it or store state better
        # For MVP, we'll assume a default or add it to request if needed. 
        # Making SplitRequest persist state in ml_service is better.
        # But efficiently, let's just pass it or use a default here for now.
        result = ml_service.train_model(request.filename, request.target_column, request.model_type)
        return result
    except FileNotFoundError:
        raise HTTPException(status_code=404, detail="Dataset not found")
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))
