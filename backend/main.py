from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from routes import properties

app = FastAPI(title="ImmoBase API")

# Configure CORS
app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:3000"], # Next.js default port
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

app.include_router(properties.router)

@app.get("/")
async def health_check():
    return {"status": "ok", "message": "ImmoBase API is running"}
