import os
from supabase import create_client, Client
from dotenv import load_dotenv

load_dotenv(dotenv_path='../.env.local')

def get_supabase() -> Client:
    url = os.getenv("NEXT_PUBLIC_SUPABASE_URL")
    key = os.getenv("NEXT_PUBLIC_SUPABASE_PUBLISHABLE_DEFAULT_KEY")
    if not url or not key:
        raise ValueError("Supabase environment variables are missing")
    return create_client(url, key)

def get_authenticated_client(token: str) -> Client:
    url = os.getenv("NEXT_PUBLIC_SUPABASE_URL")
    key = os.getenv("NEXT_PUBLIC_SUPABASE_PUBLISHABLE_DEFAULT_KEY")
    client = create_client(url, key)
    # This sets the Authorization header for Postgrest requests
    client.postgrest.auth(token)
    return client

supabase = get_supabase()
