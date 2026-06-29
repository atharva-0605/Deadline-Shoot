import os
import sys
import urllib.parse
import certifi
# pyrefly: ignore [missing-import]
from dotenv import load_dotenv
# pyrefly: ignore [missing-import]
from motor.motor_asyncio import AsyncIOMotorClient
# pyrefly: ignore [missing-import]
from schemas import LifeSaverPlan

# Force-load the .env configuration file immediately at the top of the file
load_dotenv()

mongodb_client = None
db = None

async def connect_db():
    global mongodb_client, db
    raw_uri = os.getenv("MONGODB_URI")
    if not raw_uri or raw_uri == "your_mongodb_uri_here":
        print("❌ LifeSaver DB Connection Failure: MONGODB_URI environment variable is missing or contains placeholder. Database running in fallback offline mode.")
        mongodb_client = None
        db = None
        return

    try:
        # 1. AUTO-ESCAPE SPECIAL CHARACTERS
        if "://" in raw_uri and "@" in raw_uri:
            # Split the prefix (mongodb+srv:// or mongodb://) from the rest
            prefix, rest = raw_uri.split("://", 1)
            # Split credentials from host address at the LAST '@' marker before cluster
            creds, host = rest.rsplit("@", 1)
            
            if ":" in creds:
                username, password = creds.split(":", 1)
                # URL encode the password to safely escape special characters like '@' or '#'
                safe_password = urllib.parse.quote_plus(password)
                parsed_uri = f"{prefix}://{username}:{safe_password}@{host}"
            else:
                parsed_uri = raw_uri
        else:
            parsed_uri = raw_uri

        # 2. Explicitly ensure target database instance is 'lifesaver'
        if "mongodb.net/" in parsed_uri:
            parts = parsed_uri.split("mongodb.net/")
            if len(parts) == 2:
                path_params = parts[1]
                if not path_params.startswith("lifesaver"):
                    if path_params.startswith("?"):
                        parsed_uri = f"{parts[0]}mongodb.net/lifesaver{path_params}"
                    else:
                        if "?" in path_params:
                            db_name, query = path_params.split("?", 1)
                            parsed_uri = f"{parts[0]}mongodb.net/lifesaver?{query}"
                        else:
                            parsed_uri = f"{parts[0]}mongodb.net/lifesaver"
        elif "localhost" in parsed_uri or "127.0.0.1" in parsed_uri:
            if parsed_uri.endswith("/"):
                parsed_uri = f"{parsed_uri}lifesaver"
            elif "/?" in parsed_uri:
                parsed_uri = parsed_uri.replace("/?", "/lifesaver?")
            elif "localhost:27017" in parsed_uri and "/" not in parsed_uri.split("localhost:27017")[1]:
                parsed_uri = f"{parsed_uri}/lifesaver"

        mongodb_client = AsyncIOMotorClient(parsed_uri, tlsCAFile=certifi.where())
        db = mongodb_client['lifesaver']
        
        # Ping the database to verify active connection
        await mongodb_client.admin.command('ping')
        
        nodes = mongodb_client.nodes
        host_info = list(nodes)[0][0] if nodes else "localhost"
        print(f"🚀 LifeSaver Cloud DB Connected: {host_info}")
    except Exception as e:
        print(f"❌ LifeSaver DB Connection Failure: {str(e)}")
        mongodb_client = None
        db = None

async def close_db():
    global mongodb_client
    if mongodb_client:
        try:
            mongodb_client.close()
            print("🔌 LifeSaver DB Connection Closed.")
        except Exception as e:
            print(f"⚠️ Error closing DB: {str(e)}")

async def save_plan(plan: LifeSaverPlan, text: str):
    global db
    if db is None:
        print("⚠️ Database offline. Skipping save to DB.")
        return
    try:
        plan_dict = plan.model_dump()
        plan_dict['input_text'] = text
        # Save into proper cloud cluster collection
        await db.plans.insert_one(plan_dict)
        print("💾 LifeSaver Plan saved to Cloud DB collection.")
    except Exception as e:
        print(f"⚠️ Failed to save plan to DB: {str(e)}")
