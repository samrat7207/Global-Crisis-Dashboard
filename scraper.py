import feedparser
import requests
from sqlalchemy.orm import Session
from database import SessionLocal
import models

def fetch_and_store_live_incidents():
    print("🛰️ Connecting to Global Incident Alert Feeds...")
    
    # URL for GDACS Real-time Global Major Incidents feed
    FEED_URL = "https://www.gdacs.org/xml/rss.xml"
    
    # Parse the live remote web data feed
    feed = feedparser.parse(FEED_URL)
    
    # Establish a temporary connection to our local database
    db: Session = SessionLocal()
    
    saved_counter = 0

    print(f"📋 Found {len(feed.entries)} ongoing global developments. Processing...")

    for entry in feed.entries:
        title = entry.get("title", "Unknown Incident")
        description = entry.get("description", "No description provided.")
        link = entry.get("link", "")
        
        # Pull geospatial metadata tags built into GDACS fields
        # GDACS uses the standard geo namespace format (geo:lat and geo:long)
        lat = entry.get("geo_lat", None)
        lon = entry.get("geo_long", None)
        
        # If the incident doesn't have clear coordinates, skip it (we can't map it)
        if not lat or not lon:
            continue
            
        # Check database deduplication: Don't add the same story twice!
        already_exists = db.query(models.Incident).filter(models.Incident.title == title).first()
        
        if not already_exists:
            # Create database entry row mapped to our schemas
            new_incident = models.Incident(
                title=title,
                category="Crisis/Alert",
                latitude=float(lat),
                longitude=float(lon),
                description=description[:500], # Keep description clipped to 500 characters
                source_url=link
            )
            db.add(new_incident)
            saved_counter += 1

    # Save changes permanently and close connection cleanly
    db.commit()
    db.close()
    print(f"✅ Synced! Added {saved_counter} brand new live incidents to your database map layer.")

if __name__ == "__main__":
    fetch_and_store_live_incidents()