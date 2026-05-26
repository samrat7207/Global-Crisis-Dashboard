from pydantic import BaseModel
from typing import Optional
from datetime import datetime

# This schema defines what data we EXPECT to receive when creating an incident
class IncidentCreate(BaseModel):
    title: str
    category: str
    latitude: float
    longitude: float
    description: Optional[str] = None
    source_url: Optional[str] = None

# This schema defines what data we SEND BACK to the user (includes database fields like ID and timestamp)
class IncidentResponse(BaseModel):
    id: int
    title: str
    category: str
    latitude: float
    longitude: float
    description: Optional[str] = None
    source_url: Optional[str] = None
    timestamp: datetime

    class Config:
        from_attributes = True