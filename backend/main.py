from fastapi import FastAPI, Depends
from sqlalchemy import select
from sqlalchemy.orm import Session

from database import get_db
from models import Place

app = FastAPI()


@app.get("/api/places")
def list_places(db: Session = Depends(get_db)):
    query = select(Place).where(Place.is_active.is_(True))

    return db.scalars(query).all()