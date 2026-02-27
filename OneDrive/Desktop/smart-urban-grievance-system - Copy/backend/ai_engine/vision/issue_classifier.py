import os

try:
    from transformers import pipeline
    from PIL import Image
    _image_classifier = None

    def get_image_classifier():
        global _image_classifier
        if _image_classifier is None:
            _image_classifier = pipeline("image-classification", model="google/vit-base-patch16-224")
        return _image_classifier
except ImportError:
    get_image_classifier = None

def detect_department_from_image(image_path: str) -> str:
    if get_image_classifier is None or not image_path:
        return None
    try:
        classifier = get_image_classifier()
        image = Image.open(image_path)
        result = classifier(image)
        # map imagenet labels to departments
        top_label = result[0]['label'].lower()
        if any(w in top_label for w in ["street", "road", "pothole", "car"]):
            return "Roads & Highways"
        if any(w in top_label for w in ["water", "pipe", "fountain"]):
            return "Water Supply"
        if any(w in top_label for w in ["trash", "garbage", "waste"]):
            return "Sanitation"
        return "General"
    except Exception as e:
        print(f"Vision AI error: {e}")
        return None
