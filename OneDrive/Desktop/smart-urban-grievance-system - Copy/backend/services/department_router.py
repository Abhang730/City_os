from ai_engine.nlp.intent_classifier import detect_department_from_text
from ai_engine.vision.issue_classifier import detect_department_from_image


TEXT_WEIGHT = 0.6
IMAGE_WEIGHT = 0.4


def route_department(description: str, image_path: str):
    """
    Combines NLP and Vision detection with weighted fusion.
    """

    text_result = detect_department_from_text(description)
    image_result = detect_department_from_image(image_path)

    if not text_result and not image_result:
        return "General"

    if not image_result:
        return text_result

    if not text_result:
        return image_result

    # If both agree → strong confidence
    if text_result == image_result:
        return text_result

    # Weighted decision (simple majority logic)
    return text_result if TEXT_WEIGHT >= IMAGE_WEIGHT else image_result