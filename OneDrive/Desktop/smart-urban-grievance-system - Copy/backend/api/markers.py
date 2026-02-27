from fastapi import APIRouter, Depends
from sqlalchemy.orm import Session
from fastapi.responses import HTMLResponse
import folium
from folium.plugins import HeatMap

from database.db import get_db
from models.complaint_model import Complaint

router = APIRouter(tags=["Map"])

@router.get("/markers", response_class=HTMLResponse)
def get_city_map(db: Session = Depends(get_db)):
    center = [20.91, 77.77]
    # Use dark theme tiles
    city_map = folium.Map(location=center, zoom_start=12, tiles='CartoDB dark_matter')

    complaints = db.query(Complaint).all()
    heat_data = []

    for c in complaints:
        color = {
            "LOW": "blue",
            "MODERATE": "orange",
            "HIGH": "red",
            "CRITICAL": "darkred"
        }.get(c.priority.upper(), "gray")

        folium.Marker(
            location=[c.latitude, c.longitude],
            popup=f"{c.category} - {c.status}",
            icon=folium.Icon(color=color)
        ).add_to(city_map)
        
        heat_data.append([c.latitude, c.longitude])

    if heat_data:
        HeatMap(heat_data, radius=15).add_to(city_map)

    # Return HTML representation of the map
    return city_map._repr_html_()

@router.get("/analytics")
def get_analytics(db: Session = Depends(get_db)):
    complaints = db.query(Complaint).all()
    
    # Simple aggregations
    status_counts = {}
    category_counts = {}
    
    for c in complaints:
        status_counts[c.status] = status_counts.get(c.status, 0) + 1
        category_counts[c.category] = category_counts.get(c.category, 0) + 1
        
    return {
        "status_data": [{"name": k, "value": v} for k, v in status_counts.items()],
        "category_data": [{"name": k, "value": v} for k, v in category_counts.items()]
    }