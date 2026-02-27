import os

try:
    from transformers import pipeline
    _classifier = None

    def get_classifier():
        global _classifier
        if _classifier is None:
            # Using a smaller model for faster downloads
            _classifier = pipeline("zero-shot-classification", model="typeform/distilbert-base-uncased-mnli")
        return _classifier
except ImportError:
    get_classifier = None

def detect_department_from_text(description: str) -> str:
    if get_classifier is None:
        # Fallback keyword matching
        description = description.lower()
        if any(word in description for word in ["water", "leak", "pipe"]):
            return "Water Supply"
        if any(word in description for word in ["road", "pothole", "street"]):
            return "Roads & Highways"
        if any(word in description for word in ["garbage", "trash", "waste"]):
            return "Sanitation"
        if any(word in description for word in ["light", "electricity", "power"]):
            return "Electricity"
        return "General"
    
    candidate_labels = ["Water Supply", "Roads & Highways", "Sanitation", "Electricity", "General City Maintenance"]
    try:
        classifier = get_classifier()
        result = classifier(description, candidate_labels)
        return result['labels'][0]
    except Exception as e:
        print(f"Error during NLP classification: {e}")
        return "General"
