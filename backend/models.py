from pydantic import BaseModel
from typing import List, Optional, Union, Dict, Any

class DatasetMetadata(BaseModel):
    filename: str
    total_rows: int
    total_columns: int
    columns: List[str]
    dtypes: Dict[str, str]
    missing_values: Dict[str, int]

class PreprocessingRequest(BaseModel):
    filename: str
    columns: List[str]
    method: str  # "StandardScaler", "MinMaxScaler"

class SplitRequest(BaseModel):
    filename: str
    test_size: float  # 0.1 to 0.4

class TrainRequest(BaseModel):
    filename: str
    target_column: str
    model_type: str  # "LogisticRegression", "DecisionTree"
    hyperparameters: Optional[Dict[str, Any]] = {}

class ModelMetrics(BaseModel):
    accuracy: float
    confusion_matrix: List[List[int]]
    classification_report: Dict[str, Any]
    feature_importance: Optional[Dict[str, float]] = None

class PredictionRequest(BaseModel):
    filename: str # The dataset used for training (identifies the session/model context)
    data: Dict[str, Any] # Input features
