import os
import csv
from supabase import create_client, Client
from dotenv import load_dotenv

# Charger les variables d'environnement
load_dotenv(dotenv_path='../.env.local')

url: str = os.environ.get("NEXT_PUBLIC_SUPABASE_URL")
key: str = os.environ.get("NEXT_PUBLIC_SUPABASE_PUBLISHABLE_DEFAULT_KEY")

if not url or not key:
    print("Erreur: Les variables d'environnement NEXT_PUBLIC_SUPABASE_URL et NEXT_PUBLIC_SUPABASE_ANON_KEY doivent être définies.")
    exit(1)

supabase: Client = create_client(url, key)

def export_published_properties():
    print("Récupération des biens publiés...")
    
    # Récupérer les données
    response = supabase.table("properties") \
        .select("id, title, price, city, agent_id") \
        .eq("is_published", True) \
        .execute()
    
    properties = response.data
    
    if not properties:
        print("Aucun bien publié trouvé.")
        return

    filename = "properties_export.csv"
    
    # Exporter en CSV
    keys = properties[0].keys()
    with open(filename, 'w', newline='', encoding='utf-8') as output_file:
        dict_writer = csv.DictWriter(output_file, fieldnames=keys)
        dict_writer.writeheader()
        dict_writer.writerows(properties)
        
    print(f"Exportation réussie : {filename} ({len(properties)} biens exportés)")

if __name__ == "__main__":
    export_published_properties()
