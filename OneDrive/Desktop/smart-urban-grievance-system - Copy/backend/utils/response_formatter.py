def success_response(message: str = "Success", data=None):
    return {
        "success": True,
        "message": message,
        "data": data
    }


def error_response(message: str = "Something went wrong"):
    return {
        "success": False,
        "message": message,
        "data": None
    }


def list_response(items, message: str = "Fetched successfully"):
    return {
        "success": True,
        "message": message,
        "count": len(items),
        "data": items
    }