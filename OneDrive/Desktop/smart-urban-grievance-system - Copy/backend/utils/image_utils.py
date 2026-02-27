import os
import uuid

BASE_DIR = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))

UPLOAD_DIR = os.path.join(BASE_DIR, "data", "uploads")
VERIFIED_DIR = os.path.join(BASE_DIR, "data", "verified")

os.makedirs(UPLOAD_DIR, exist_ok=True)
os.makedirs(VERIFIED_DIR, exist_ok=True)


def save_after_image(complaint_id: int, file):
    ext = os.path.splitext(file.filename)[1]
    filename = f"{complaint_id}_{uuid.uuid4().hex}{ext}"
    filepath = os.path.join(VERIFIED_DIR, filename)

    with open(filepath, "wb") as buffer:
        buffer.write(file.file.read())

    return filename


def get_before_image_path(filename: str):
    if not filename:
        return None
    path = os.path.join(UPLOAD_DIR, filename)
    return path if os.path.exists(path) else None


def get_after_image_path(filename: str):
    if not filename:
        return None
    path = os.path.join(VERIFIED_DIR, filename)
    return path if os.path.exists(path) else None