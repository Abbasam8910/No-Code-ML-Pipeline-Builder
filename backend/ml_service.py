import pandas as pd
import os
from sklearn.preprocessing import StandardScaler, MinMaxScaler
from sklearn.model_selection import train_test_split
from sklearn.linear_model import LogisticRegression
from sklearn.tree import DecisionTreeClassifier
from sklearn.metrics import accuracy_score, confusion_matrix, classification_report
import io
from typing import Dict, Any

UPLOAD_DIR = "uploads"
if not os.path.exists(UPLOAD_DIR):
    os.makedirs(UPLOAD_DIR)

class MLService:
    def __init__(self):
        self.datasets: Dict[str, pd.DataFrame] = {}
        self.models: Dict[str, Any] = {}

    def save_dataset(self, file_content: bytes, filename: str) -> str:
        filepath = os.path.join(UPLOAD_DIR, filename)
        with open(filepath, "wb") as f:
            f.write(file_content)
        
        # Load into memory for session
        if filename.endswith('.csv'):
            df = pd.read_csv(filepath)
        elif filename.endswith('.xlsx'):
            df = pd.read_excel(filepath)
        else:
            raise ValueError("Unsupported file format")
            
        self.datasets[filename] = df
        return filepath

    def get_preview(self, filename: str) -> Dict[str, Any]:
        df = self.datasets.get(filename)
        if df is None:
             # Try reloading from disk if not in memory
            filepath = os.path.join(UPLOAD_DIR, filename)
            if os.path.exists(filepath):
                 if filename.endswith('.csv'):
                    df = pd.read_csv(filepath)
                 elif filename.endswith('.xlsx'):
                    df = pd.read_excel(filepath)
                 self.datasets[filename] = df
            else:
                raise FileNotFoundError("Dataset not found")
        
        # Replace NaN with None for JSON compatibility
        preview_df = df.head(10).where(pd.notnull(df), None)
        return preview_df.to_dict(orient="records")

    def get_metadata(self, filename: str) -> Dict[str, Any]:
        df = self.datasets.get(filename)
        if df is None:
             raise FileNotFoundError("Dataset not found")
        
        return {
            "filename": filename,
            "total_rows": len(df),
            "total_columns": len(df.columns),
            "columns": list(df.columns),
            "dtypes": {k: str(v) for k, v in df.dtypes.items()},
            "missing_values": df.isnull().sum().to_dict()
        }

    def preprocess_data(self, filename: str, columns: list, method: str) -> Dict[str, Any]:
        df = self.datasets.get(filename)
        if df is None:
            raise FileNotFoundError("Dataset not found")

        stats_before = df[columns].describe().to_dict()

        if method == "StandardScaler":
            scaler = StandardScaler()
            df[columns] = scaler.fit_transform(df[columns])
        elif method == "MinMaxScaler":
            scaler = MinMaxScaler()
            df[columns] = scaler.fit_transform(df[columns])
        
        self.datasets[filename] = df # Update state
        stats_after = df[columns].describe().to_dict()
        
        return {
            "stats_before": stats_before,
            "stats_after": stats_after
        }
    
    def split_data(self, filename: str, test_size: float):
         df = self.datasets.get(filename)
         if df is None:
             raise FileNotFoundError("Dataset not found")
         
         # Just returning stats, actual split happens during training for simplicity in this session-based app
         # In a real app we might save split indices
         train_size = int(len(df) * (1 - test_size))
         test_n = len(df) - train_size
         
         return {
             "train_size": train_size,
             "test_size": test_n
         }

    def train_model(self, filename: str, target_column: str, model_type: str, test_size: float = 0.2):
        df = self.datasets.get(filename)
        if df is None:
            raise FileNotFoundError("Dataset not found")
            
        X = df.drop(columns=[target_column])
        # simple handling for non-numeric features: drop them for now (MVP)
        # Improvement: Auto-encode categorical variables
        X = X.select_dtypes(include=['number']) 
        
        y = df[target_column]
        
        X_train, X_test, y_train, y_test = train_test_split(X, y, test_size=test_size, random_state=42)
        
        if model_type == "LogisticRegression":
            model = LogisticRegression(max_iter=1000)
        elif model_type == "DecisionTree":
            model = DecisionTreeClassifier()
        else:
            raise ValueError("Unsupported model type")
            
        model.fit(X_train, y_train)
        y_pred = model.predict(X_test)
        
        acc = accuracy_score(y_test, y_pred)
        cm = confusion_matrix(y_test, y_pred).tolist()
        report = classification_report(y_test, y_pred, output_dict=True)
        
        feature_importance = {}
        if model_type == "DecisionTree":
            feature_importance = dict(zip(X.columns, model.feature_importances_))
        elif model_type == "LogisticRegression":
            # Taking absolute value of coefficients for importance approximation
            feature_importance = dict(zip(X.columns, abs(model.coef_[0])))

        self.models[filename] = model
        
        return {
            "accuracy": acc,
            "confusion_matrix": cm,
            "classification_report": report,
            "feature_importance": feature_importance
        }

ml_service = MLService()
