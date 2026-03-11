from fastapi import APIRouter, HTTPException, Header
from typing import List, Optional
from supabase_client import supabase, get_authenticated_client
from models import PropertyCreate, PropertyUpdate, PropertyResponse
from uuid import UUID

router = APIRouter(prefix="/properties", tags=["properties"])

@router.get("/", response_model=List[PropertyResponse])
async def get_published_properties():
    response = supabase.table("properties").select("*").eq("is_published", True).order("created_at", desc=True).execute()
    return response.data

@router.get("/my", response_model=List[PropertyResponse])
async def get_my_properties(user_id: UUID, authorization: Optional[str] = Header(None)):
    if not authorization or not authorization.startswith("Bearer "):
        raise HTTPException(status_code=401, detail="Missing or invalid token")
    
    token = authorization.split(" ")[1]
    auth_client = get_authenticated_client(token)
    
    response = auth_client.table("properties").select("*").eq("agent_id", str(user_id)).order("created_at", desc=True).execute()
    return response.data

@router.post("/", response_model=PropertyResponse)
async def create_property(property: PropertyCreate, authorization: Optional[str] = Header(None)):
    if not authorization or not authorization.startswith("Bearer "):
        raise HTTPException(status_code=401, detail="Missing or invalid token")
    
    token = authorization.split(" ")[1]
    auth_client = get_authenticated_client(token)
    
    response = auth_client.table("properties").insert(property.model_dump(mode='json')).execute()
    if not response.data:
        raise HTTPException(status_code=400, detail="Failed to create property")
    return response.data[0]

@router.patch("/{property_id}", response_model=PropertyResponse)
async def update_property(property_id: UUID, property: PropertyUpdate, authorization: Optional[str] = Header(None)):
    if not authorization or not authorization.startswith("Bearer "):
        raise HTTPException(status_code=401, detail="Missing or invalid token")
    
    token = authorization.split(" ")[1]
    auth_client = get_authenticated_client(token)
    
    response = auth_client.table("properties").update(property.model_dump(mode='json', exclude_unset=True)).eq("id", str(property_id)).execute()
    if not response.data:
        raise HTTPException(status_code=404, detail="Property not found")
    return response.data[0]
