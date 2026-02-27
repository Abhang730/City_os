import folium
from folium.plugins import HeatMap
from sqlalchemy.orm import Session

from models.complaint_model import Complaint


def generate_city_map(db: Session):
    center = [20.91, 77.77]

    city_map = folium.Map(location=center, zoom_start=13)

    complaints = db.query(Complaint).all()

    for c in complaints:
        color = {
            "LOW": "blue",
            "MEDIUM": "orange",
            "HIGH": "red",
            "CRITICAL": "darkred"
        }.get(c.priority, "gray")

        folium.Marker(
            location=[c.latitude, c.longitude],
            popup=f"{c.category} - {c.status}",
            icon=folium.Icon(color=color)
        ).add_to(city_map)

    return city_map._repr_html_()


def generate_heatmap(db: Session):
    center = [20.91, 77.77]
    heat_map = folium.Map(location=center, zoom_start=13)

    complaints = db.query(Complaint).all()

    heat_data = [
        [c.latitude, c.longitude]
        for c in complaints
    ]

    HeatMap(heat_data).add_to(heat_map)

    return heat_map._repr_html_()