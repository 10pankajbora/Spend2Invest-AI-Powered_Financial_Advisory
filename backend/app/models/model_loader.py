from pathlib import Path
import joblib

BASE_DIR = Path(__file__).resolve().parent.parent.parent
MODEL_DIR = BASE_DIR / "models"

clf_model = joblib.load(MODEL_DIR / "finance_classifier_model.pkl")
reg_model = joblib.load(MODEL_DIR / "savings_regression_model.pkl")
label_encoder = joblib.load(MODEL_DIR / "label_encoder.pkl")
