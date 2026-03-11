from pydantic import BaseModel
from typing import Optional
from uuid import UUID
from datetime import datetime

class PropertyBase(BaseModel):
    title: str
    description: Optional[str] = None
    price: float
    city: str

class PropertyCreate(PropertyBase):
    agent_id: UUID
    is_published: bool = False

class PropertyUpdate(BaseModel):
    title: Optional[str] = None
    description: Optional[str] = None
    price: Optional[float] = None
    city: Optional[str] = None
    is_published: Optional[bool] = None

class PropertyResponse(PropertyBase):
    id: UUID
    agent_id: UUID
    is_published: bool
    created_at: datetime

    class Config:
        from_attributes = True
