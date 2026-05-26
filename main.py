from fastapi import FastAPI, Depends
from fastapi.staticfiles import StaticFiles
from fastapi.responses import FileResponse
from sqlalchemy.orm import Session
from sqlalchemy import func
from typing import List
import models
import schemas
from database import engine, get_db
import os

models.Base.metadata.create_all(bind=engine)

app = FastAPI(title="Global Crisis Tracker API")

# 🟢 CRITICAL ADDITION: This tells FastAPI to open up the 'static' folder 
# so the browser can read style.css and app.js inside it!
app.mount("/static", StaticFiles(directory="static"), name="static")

# Route 1: Serve the index.html template on the absolute root path index
@app.get("/")
def serve_dashboard():
    return FileResponse(os.path.join("static", "index.html"))

# Route 2: Fetch raw incident database rows for map markers
@app.get("/api/incidents", response_model=List[schemas.IncidentResponse])
def get_all_incidents(db: Session = Depends(get_db)):
    incidents = db.query(models.Incident).all()
    return incidents

# Route 3: Aggregates counts by category for Chart.js
@app.get("/api/analytics")
def get_analytics_data(db: Session = Depends(get_db)):
    data = db.query(models.Incident.category, func.count(models.Incident.id)).group_by(models.Incident.category).all()
    analytics_dict = {category: count for category, count in data}
    return analytics_dict

# Route 4: Manual creation path for posting updates
@app.post("/api/incidents", response_model=schemas.IncidentResponse)
def create_incident(incident: schemas.IncidentCreate, db: Session = Depends(get_db)):
    db_incident = models.Incident(
        title=incident.title,
        category=incident.category,
        latitude=incident.latitude,
        longitude=incident.longitude,
        description=incident.description,
        source_url=incident.source_url
    )
    db.add(db_incident)
    db.commit()
    db.refresh(db_incident)
    return db_incident