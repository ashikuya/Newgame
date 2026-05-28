from dotenv import load_dotenv
from pathlib import Path

ROOT_DIR = Path(__file__).parent
load_dotenv(ROOT_DIR / '.env')

from fastapi import FastAPI, APIRouter, HTTPException, Request, Response, Depends, UploadFile, File, Header, Query
from fastapi.responses import JSONResponse
from starlette.middleware.cors import CORSMiddleware
from motor.motor_asyncio import AsyncIOMotorClient
from pydantic import BaseModel, Field, EmailStr, ConfigDict
from typing import List, Optional, Dict, Any
from datetime import datetime, timezone, timedelta
from bson import ObjectId
import os
import logging
import bcrypt
import jwt
import secrets
import base64
import uuid
import requests
from emergentintegrations.llm.openai.image_generation import OpenAIImageGeneration
from emergentintegrations.payments.stripe.checkout import StripeCheckout, CheckoutSessionResponse, CheckoutStatusResponse, CheckoutSessionRequest

# MongoDB connection
mongo_url = os.environ['MONGO_URL']
client = AsyncIOMotorClient(mongo_url)
db = client[os.environ['DB_NAME']]

app = FastAPI()
api_router = APIRouter(prefix="/api")

JWT_ALGORITHM = "HS256"

# Auth helpers
def get_jwt_secret() -> str:
    return os.environ["JWT_SECRET"]

def hash_password(password: str) -> str:
    salt = bcrypt.gensalt()
    hashed = bcrypt.hashpw(password.encode("utf-8"), salt)
    return hashed.decode("utf-8")

def verify_password(plain_password: str, hashed_password: str) -> bool:
    return bcrypt.checkpw(plain_password.encode("utf-8"), hashed_password.encode("utf-8"))

def create_access_token(user_id: str, email: str) -> str:
    payload = {"sub": user_id, "email": email, "exp": datetime.now(timezone.utc) + timedelta(minutes=15), "type": "access"}
    return jwt.encode(payload, get_jwt_secret(), algorithm=JWT_ALGORITHM)

def create_refresh_token(user_id: str) -> str:
    payload = {"sub": user_id, "exp": datetime.now(timezone.utc) + timedelta(days=7), "type": "refresh"}
    return jwt.encode(payload, get_jwt_secret(), algorithm=JWT_ALGORITHM)

async def get_current_user(request: Request) -> dict:
    token = request.cookies.get("access_token")
    if not token:
        auth_header = request.headers.get("Authorization", "")
        if auth_header.startswith("Bearer "):
            token = auth_header[7:]
    if not token:
        raise HTTPException(status_code=401, detail="Not authenticated")
    try:
        payload = jwt.decode(token, get_jwt_secret(), algorithms=[JWT_ALGORITHM])
        if payload.get("type") != "access":
            raise HTTPException(status_code=401, detail="Invalid token type")
        user = await db.users.find_one({"_id": ObjectId(payload["sub"])})
        if not user:
            raise HTTPException(status_code=401, detail="User not found")
        user["id"] = str(user["_id"])
        user.pop("_id", None)
        user.pop("password_hash", None)
        return user
    except jwt.ExpiredSignatureError:
        raise HTTPException(status_code=401, detail="Token expired")
    except jwt.InvalidTokenError:
        raise HTTPException(status_code=401, detail="Invalid token")

# Models
class UserRegister(BaseModel):
    username: str
    email: EmailStr
    password: str

class UserLogin(BaseModel):
    email: EmailStr
    password: str

class UserResponse(BaseModel):
    id: str
    username: str
    email: str
    level: int
    taler: int
    created_at: str

class FleecyResponse(BaseModel):
    id: str
    name: str
    type: str
    image_url: str
    hunger: int
    cleanliness: int
    mood: int
    owner_id: str
    parent1_id: Optional[str] = None
    parent2_id: Optional[str] = None
    created_at: str

class BreedRequest(BaseModel):
    parent1_id: str
    parent2_id: str
    name: str

class CareRequest(BaseModel):
    action: str

class ActivityResponse(BaseModel):
    id: str
    username: str
    action_type: str
    description: str
    created_at: str

class PlayerResponse(BaseModel):
    username: str
    level: int
    fleecy_count: int

# Auth endpoints
@api_router.post("/auth/register")
async def register(user: UserRegister, response: Response):
    email_lower = user.email.lower()
    existing = await db.users.find_one({"email": email_lower})
    if existing:
        raise HTTPException(status_code=400, detail="Email already registered")
    
    existing_username = await db.users.find_one({"username": user.username})
    if existing_username:
        raise HTTPException(status_code=400, detail="Username already taken")
    
    password_hash = hash_password(user.password)
    user_doc = {
        "username": user.username,
        "email": email_lower,
        "password_hash": password_hash,
        "level": 1,
        "taler": 250,
        "created_at": datetime.now(timezone.utc).isoformat()
    }
    result = await db.users.insert_one(user_doc)
    user_id = str(result.inserted_id)
    
    # Create starter Fleecys (2 different ones so user can breed immediately)
    starter_fleecy1 = {
        "name": "Sonnenfussel",
        "type": "cyan_yellow",
        "image_url": "https://static.prod-images.emergentagent.com/jobs/edc8dc0d-0f1d-48c3-a1e9-ed57339a7793/images/390fcbb0ded7acd0a7eccaef2d9bfe3811c40a051bcd4fc0d105e49bbd3d6506.png",
        "hunger": 100,
        "cleanliness": 100,
        "mood": 100,
        "owner_id": user_id,
        "parent1_id": None,
        "parent2_id": None,
        "created_at": datetime.now(timezone.utc).isoformat()
    }
    starter_fleecy2 = {
        "name": "Beerenflausch",
        "type": "pink_purple",
        "image_url": "https://static.prod-images.emergentagent.com/jobs/edc8dc0d-0f1d-48c3-a1e9-ed57339a7793/images/b50692ef866cc06e81f6ee71275f39b775190b6bfe68c12e213d7f864ebac392.png",
        "hunger": 100,
        "cleanliness": 100,
        "mood": 100,
        "owner_id": user_id,
        "parent1_id": None,
        "parent2_id": None,
        "created_at": datetime.now(timezone.utc).isoformat()
    }
    await db.fleecys.insert_many([starter_fleecy1, starter_fleecy2])
    
    access_token = create_access_token(user_id, email_lower)
    refresh_token = create_refresh_token(user_id)
    
    response.set_cookie(key="access_token", value=access_token, httponly=True, secure=False, samesite="lax", max_age=900, path="/")
    response.set_cookie(key="refresh_token", value=refresh_token, httponly=True, secure=False, samesite="lax", max_age=604800, path="/")
    
    return {
        "id": user_id,
        "username": user.username,
        "email": email_lower,
        "level": 1,
        "taler": 250,
        "created_at": user_doc["created_at"]
    }

@api_router.post("/auth/login")
async def login(user: UserLogin, response: Response, request: Request):
    email_lower = user.email.lower()
    
    # Brute force check
    identifier = f"{request.client.host}:{email_lower}"
    attempt_doc = await db.login_attempts.find_one({"identifier": identifier})
    if attempt_doc and attempt_doc.get("count", 0) >= 5:
        lockout_until = attempt_doc.get("lockout_until")
        if lockout_until and lockout_until > datetime.now(timezone.utc):
            raise HTTPException(status_code=429, detail="Too many failed attempts. Try again later.")
    
    user_doc = await db.users.find_one({"email": email_lower})
    if not user_doc or not verify_password(user.password, user_doc["password_hash"]):
        # Increment failed attempts
        if attempt_doc:
            new_count = attempt_doc.get("count", 0) + 1
            lockout = datetime.now(timezone.utc) + timedelta(minutes=15) if new_count >= 5 else None
            await db.login_attempts.update_one(
                {"identifier": identifier},
                {"$set": {"count": new_count, "lockout_until": lockout}}
            )
        else:
            await db.login_attempts.insert_one({
                "identifier": identifier,
                "count": 1,
                "lockout_until": None
            })
        raise HTTPException(status_code=401, detail="Invalid email or password")
    
    # Clear failed attempts
    await db.login_attempts.delete_one({"identifier": identifier})
    
    user_id = str(user_doc["_id"])
    access_token = create_access_token(user_id, email_lower)
    refresh_token = create_refresh_token(user_id)
    
    response.set_cookie(key="access_token", value=access_token, httponly=True, secure=False, samesite="lax", max_age=900, path="/")
    response.set_cookie(key="refresh_token", value=refresh_token, httponly=True, secure=False, samesite="lax", max_age=604800, path="/")
    
    return {
        "id": user_id,
        "username": user_doc["username"],
        "email": user_doc["email"],
        "level": user_doc["level"],
        "taler": user_doc["taler"],
        "created_at": user_doc["created_at"]
    }

@api_router.post("/auth/logout")
async def logout(response: Response):
    response.delete_cookie(key="access_token", path="/")
    response.delete_cookie(key="refresh_token", path="/")
    return {"message": "Logged out successfully"}

@api_router.get("/auth/me")
async def get_me(request: Request):
    user = await get_current_user(request)
    return user

# Fleecy endpoints
@api_router.get("/fleecys")
async def get_fleecys(request: Request):
    user = await get_current_user(request)
    fleecys = await db.fleecys.find({"owner_id": user["id"]}).to_list(100)
    for fleecy in fleecys:
        fleecy["id"] = str(fleecy.pop("_id"))
    return fleecys

@api_router.post("/fleecys/breed")
async def breed_fleecys(breed_req: BreedRequest, request: Request):
    user = await get_current_user(request)
    
    # Verify ownership
    parent1 = await db.fleecys.find_one({"_id": ObjectId(breed_req.parent1_id), "owner_id": user["id"]})
    parent2 = await db.fleecys.find_one({"_id": ObjectId(breed_req.parent2_id), "owner_id": user["id"]})
    
    if not parent1 or not parent2:
        raise HTTPException(status_code=404, detail="Parent Fleecys not found")
    
    if breed_req.parent1_id == breed_req.parent2_id:
        raise HTTPException(status_code=400, detail="Cannot breed with itself")
    
    # Generate image using OpenAI
    try:
        image_gen = OpenAIImageGeneration(api_key=os.environ.get("EMERGENT_LLM_KEY"))
        prompt = f"A cute, fluffy, colorful fantasy creature with traits from both cyan-yellow and pink-purple colors. The creature should be adorable, round, and have big expressive eyes. Digital art, vibrant colors, playful style."
        images = await image_gen.generate_images(
            prompt=prompt,
            model="gpt-image-1",
            number_of_images=1
        )
        
        if images and len(images) > 0:
            image_base64 = base64.b64encode(images[0]).decode('utf-8')
            image_url = f"data:image/png;base64,{image_base64}"
        else:
            # Fallback image
            image_url = "https://static.prod-images.emergentagent.com/jobs/edc8dc0d-0f1d-48c3-a1e9-ed57339a7793/images/b50692ef866cc06e81f6ee71275f39b775190b6bfe68c12e213d7f864ebac392.png"
    except Exception as e:
        logging.error(f"Image generation failed: {e}")
        image_url = "https://static.prod-images.emergentagent.com/jobs/edc8dc0d-0f1d-48c3-a1e9-ed57339a7793/images/b50692ef866cc06e81f6ee71275f39b775190b6bfe68c12e213d7f864ebac392.png"
    
    # Create new Fleecy
    new_fleecy = {
        "name": breed_req.name,
        "type": "bred",
        "image_url": image_url,
        "hunger": 100,
        "cleanliness": 100,
        "mood": 100,
        "owner_id": user["id"],
        "parent1_id": breed_req.parent1_id,
        "parent2_id": breed_req.parent2_id,
        "created_at": datetime.now(timezone.utc).isoformat()
    }
    result = await db.fleecys.insert_one(new_fleecy)
    new_fleecy["id"] = str(result.inserted_id)
    new_fleecy.pop("_id", None)
    
    # Add activity
    activity = {
        "user_id": user["id"],
        "username": user["username"],
        "action_type": "breed",
        "description": f"{user['username']} hat ein neues Fleecy gezüchtet: {breed_req.name}!",
        "created_at": datetime.now(timezone.utc).isoformat()
    }
    await db.activities.insert_one(activity)
    
    # Update user taler and level
    await db.users.update_one(
        {"_id": ObjectId(user["id"])},
        {"$inc": {"taler": 10, "level": 0}}
    )
    
    return new_fleecy

@api_router.put("/fleecys/{fleecy_id}/care")
async def care_fleecy(fleecy_id: str, care_req: CareRequest, request: Request):
    user = await get_current_user(request)
    
    fleecy = await db.fleecys.find_one({"_id": ObjectId(fleecy_id), "owner_id": user["id"]})
    if not fleecy:
        raise HTTPException(status_code=404, detail="Fleecy not found")
    
    updates = {}
    action_text = ""
    
    if care_req.action == "feed":
        updates["hunger"] = min(100, fleecy.get("hunger", 0) + 30)
        action_text = "gefüttert"
    elif care_req.action == "clean":
        updates["cleanliness"] = min(100, fleecy.get("cleanliness", 0) + 30)
        action_text = "gesäubert"
    elif care_req.action == "pet":
        updates["mood"] = min(100, fleecy.get("mood", 0) + 30)
        action_text = "gestreichelt"
    else:
        raise HTTPException(status_code=400, detail="Invalid action")
    
    await db.fleecys.update_one({"_id": ObjectId(fleecy_id)}, {"$set": updates})
    
    # Add activity
    activity = {
        "user_id": user["id"],
        "username": user["username"],
        "action_type": "care",
        "description": f"{user['username']} hat {fleecy['name']} {action_text}!",
        "created_at": datetime.now(timezone.utc).isoformat()
    }
    await db.activities.insert_one(activity)
    
    updated_fleecy = await db.fleecys.find_one({"_id": ObjectId(fleecy_id)})
    updated_fleecy["id"] = str(updated_fleecy.pop("_id"))
    return updated_fleecy

@api_router.get("/community/players/{username}/fleecys")
async def get_player_fleecys(username: str, request: Request):
    await get_current_user(request)
    target_user = await db.users.find_one({"username": username})
    if not target_user:
        raise HTTPException(status_code=404, detail="Player not found")
    
    target_user_id = str(target_user["_id"])
    fleecys = await db.fleecys.find({"owner_id": target_user_id}).to_list(100)
    for fleecy in fleecys:
        fleecy["id"] = str(fleecy.pop("_id"))
    
    return {
        "username": target_user["username"],
        "level": target_user.get("level", 1),
        "fleecy_count": len(fleecys),
        "avatar_path": target_user.get("avatar_path", ""),
        "favorite_color": target_user.get("favorite_color", "#0ea5e9"),
        "bio": target_user.get("bio", ""),
        "fleecys": fleecys
    }

# Egg Shop
EGG_TYPES = {
    "common": {
        "id": "common",
        "name": "Gewöhnliches Ei",
        "price": 50,
        "rarity": "Gewöhnlich",
        "color": "#94a3b8",
        "description": "Ein einfaches Ei mit einem niedlichen Fleecy",
        "emoji": "🥚",
        "prompt": "A cute, fluffy, simple fantasy creature with soft pastel colors, big expressive eyes. Adorable, round, friendly. Digital art, vibrant playful style, white background."
    },
    "rare": {
        "id": "rare",
        "name": "Seltenes Ei",
        "price": 200,
        "rarity": "Selten",
        "color": "#3b82f6",
        "description": "Ein magisches Ei mit besonderen Eigenschaften",
        "emoji": "🪺",
        "prompt": "A cute, fluffy fantasy creature with sparkles, magical effects, vibrant blue and purple colors, big expressive eyes, glittering features. Adorable, round, friendly. Digital art, vibrant playful style, white background."
    },
    "epic": {
        "id": "epic",
        "name": "Episches Ei",
        "price": 500,
        "rarity": "Episch",
        "color": "#a855f7",
        "description": "Ein außergewöhnliches Ei mit edlen Materialien",
        "emoji": "💎",
        "prompt": "An extraordinary cute fluffy fantasy creature with gemstone-like features, crystal patterns, golden accents, cosmic glow, big sparkling eyes. Majestic but adorable, round, friendly. Digital art, vibrant playful style, white background."
    },
    "legendary": {
        "id": "legendary",
        "name": "Legendäres Ei",
        "price": 1000,
        "rarity": "Legendär",
        "color": "#f59e0b",
        "description": "Ein legendäres Ei mit kosmischen Kräften",
        "emoji": "🌟",
        "prompt": "A majestic legendary cute fluffy fantasy creature with cosmic effects, rainbow aura, ethereal wings, golden crown-like features, glowing patterns, divine appearance, big magical eyes. Awe-inspiring but adorable. Digital art, vibrant playful style, white background."
    }
}

class BuyEggRequest(BaseModel):
    egg_type: str
    name: str

@api_router.get("/shop/eggs")
async def get_eggs(request: Request):
    await get_current_user(request)
    return list(EGG_TYPES.values())

@api_router.post("/shop/buy-egg")
async def buy_egg(buy_req: BuyEggRequest, request: Request):
    user = await get_current_user(request)
    
    if buy_req.egg_type not in EGG_TYPES:
        raise HTTPException(status_code=400, detail="Ungültiger Ei-Typ")
    
    egg = EGG_TYPES[buy_req.egg_type]
    
    if user["taler"] < egg["price"]:
        raise HTTPException(status_code=400, detail=f"Nicht genug Taler! Du brauchst {egg['price']} Taler.")
    
    if not buy_req.name or len(buy_req.name.strip()) == 0:
        raise HTTPException(status_code=400, detail="Bitte gib einen Namen ein")
    
    # Generate image via OpenAI
    try:
        image_gen = OpenAIImageGeneration(api_key=os.environ.get("EMERGENT_LLM_KEY"))
        images = await image_gen.generate_images(
            prompt=egg["prompt"],
            model="gpt-image-1",
            number_of_images=1
        )
        
        if images and len(images) > 0:
            image_base64 = base64.b64encode(images[0]).decode('utf-8')
            image_url = f"data:image/png;base64,{image_base64}"
        else:
            image_url = "https://static.prod-images.emergentagent.com/jobs/edc8dc0d-0f1d-48c3-a1e9-ed57339a7793/images/390fcbb0ded7acd0a7eccaef2d9bfe3811c40a051bcd4fc0d105e49bbd3d6506.png"
    except Exception as e:
        logging.error(f"Image generation failed: {e}")
        image_url = "https://static.prod-images.emergentagent.com/jobs/edc8dc0d-0f1d-48c3-a1e9-ed57339a7793/images/390fcbb0ded7acd0a7eccaef2d9bfe3811c40a051bcd4fc0d105e49bbd3d6506.png"
    
    # Deduct taler
    await db.users.update_one(
        {"_id": ObjectId(user["id"])},
        {"$inc": {"taler": -egg["price"]}}
    )
    
    # Create fleecy
    new_fleecy = {
        "name": buy_req.name.strip(),
        "type": buy_req.egg_type,
        "rarity": egg["rarity"],
        "image_url": image_url,
        "hunger": 100,
        "cleanliness": 100,
        "mood": 100,
        "owner_id": user["id"],
        "parent1_id": None,
        "parent2_id": None,
        "created_at": datetime.now(timezone.utc).isoformat()
    }
    result = await db.fleecys.insert_one(new_fleecy)
    new_fleecy["id"] = str(result.inserted_id)
    new_fleecy.pop("_id", None)
    
    # Add activity
    activity = {
        "user_id": user["id"],
        "username": user["username"],
        "action_type": "hatch",
        "description": f"{user['username']} hat ein {egg['name']} ausgebrütet: {buy_req.name}!",
        "created_at": datetime.now(timezone.utc).isoformat()
    }
    await db.activities.insert_one(activity)
    
    return new_fleecy

# Community endpoints
@api_router.get("/community/players")
async def get_players(request: Request):
    await get_current_user(request)
    users = await db.users.find({}).to_list(50)
    
    players = []
    for u in users:
        user_id = str(u["_id"])
        fleecy_count = await db.fleecys.count_documents({"owner_id": user_id})
        players.append({
            "username": u["username"],
            "level": u.get("level", 1),
            "fleecy_count": fleecy_count,
            "avatar_path": u.get("avatar_path", ""),
            "favorite_color": u.get("favorite_color", "#0ea5e9")
        })
    
    return players

@api_router.get("/community/activities")
async def get_activities(request: Request):
    await get_current_user(request)
    activities = await db.activities.find({}).sort("created_at", -1).to_list(20)
    
    # Get usernames -> avatar mapping
    usernames = list(set([a.get("username", "") for a in activities if a.get("username")]))
    users = await db.users.find({"username": {"$in": usernames}}).to_list(100)
    avatar_map = {u["username"]: u.get("avatar_path", "") for u in users}
    
    for activity in activities:
        activity["id"] = str(activity.pop("_id"))
        activity["avatar_path"] = avatar_map.get(activity.get("username", ""), "")
    return activities

# Property endpoint
# Property/Hof Konstanten
UPGRADE_COSTS = {
    "wiese": 100,    # Wiese - für Fleecy Wachstum
    "scheune": 200,  # Scheune - für Lagerung
    "zaun": 150,     # Zaun - Schutz
    "weg": 50,       # Weg - Verbindungen
}

class UpgradeRequest(BaseModel):
    building: str

@api_router.get("/property")
async def get_property(request: Request):
    user = await get_current_user(request)
    fleecy_count = await db.fleecys.count_documents({"owner_id": user["id"]})
    
    # Get or create hof
    hof = await db.hofs.find_one({"owner_id": user["id"]})
    if not hof:
        hof_doc = {
            "owner_id": user["id"],
            "wiese_level": 1,
            "scheune_level": 1,
            "zaun_level": 1,
            "weg_level": 1,
            "land_size": 100,  # base m²
        }
        await db.hofs.insert_one(hof_doc)
        hof = hof_doc
    
    total_level = hof.get("wiese_level", 1) + hof.get("scheune_level", 1) + hof.get("zaun_level", 1) + hof.get("weg_level", 1)
    land_size = 100 + (total_level - 4) * 25  # 100 base + 25m² per upgrade
    free_land = max(0, land_size - fleecy_count * 5)
    
    return {
        "owner": user["username"],
        "land_size": land_size,
        "free_land": free_land,
        "fleecy_capacity": land_size // 5,
        "current_fleecys": fleecy_count,
        "wiese_level": hof.get("wiese_level", 1),
        "scheune_level": hof.get("scheune_level", 1),
        "zaun_level": hof.get("zaun_level", 1),
        "weg_level": hof.get("weg_level", 1),
        "upgrade_costs": UPGRADE_COSTS,
    }

@api_router.post("/property/upgrade")
async def upgrade_building(req: UpgradeRequest, request: Request):
    user = await get_current_user(request)
    
    if req.building not in UPGRADE_COSTS:
        raise HTTPException(status_code=400, detail="Ungültiges Gebäude")
    
    hof = await db.hofs.find_one({"owner_id": user["id"]})
    if not hof:
        await db.hofs.insert_one({
            "owner_id": user["id"],
            "wiese_level": 1,
            "scheune_level": 1,
            "zaun_level": 1,
            "weg_level": 1,
            "land_size": 100,
        })
        hof = await db.hofs.find_one({"owner_id": user["id"]})
    
    current_level = hof.get(f"{req.building}_level", 1)
    cost = UPGRADE_COSTS[req.building] * current_level
    
    if user["taler"] < cost:
        raise HTTPException(status_code=400, detail=f"Nicht genug Taler! Du brauchst {cost} Taler.")
    
    await db.users.update_one(
        {"_id": ObjectId(user["id"])},
        {"$inc": {"taler": -cost}}
    )
    
    await db.hofs.update_one(
        {"owner_id": user["id"]},
        {"$inc": {f"{req.building}_level": 1}}
    )
    
    # Activity
    building_names = {"wiese": "Wiese", "scheune": "Scheune", "zaun": "Zaun", "weg": "Weg"}
    await db.activities.insert_one({
        "user_id": user["id"],
        "username": user["username"],
        "action_type": "upgrade",
        "description": f"{user['username']} hat {building_names[req.building]} auf Level {current_level + 1} ausgebaut!",
        "created_at": datetime.now(timezone.utc).isoformat()
    })
    
    return {
        "success": True,
        "new_level": current_level + 1,
        "cost_paid": cost
    }

# Schwarzes Brett (News/Announcements)
@api_router.get("/board")
async def get_board(request: Request):
    await get_current_user(request)
    posts = await db.board.find({}).sort("created_at", -1).to_list(50)
    for post in posts:
        post["id"] = str(post.pop("_id"))
    return posts

class BoardPostRequest(BaseModel):
    title: str
    content: str

@api_router.post("/board")
async def create_board_post(post_req: BoardPostRequest, request: Request):
    user = await get_current_user(request)
    
    post = {
        "user_id": user["id"],
        "username": user["username"],
        "title": post_req.title.strip()[:100],
        "content": post_req.content.strip()[:1000],
        "created_at": datetime.now(timezone.utc).isoformat()
    }
    result = await db.board.insert_one(post)
    post["id"] = str(result.inserted_id)
    post.pop("_id", None)
    return post

# Profil
class ProfileUpdateRequest(BaseModel):
    bio: Optional[str] = None
    favorite_color: Optional[str] = None

@api_router.put("/profile")
async def update_profile(req: ProfileUpdateRequest, request: Request):
    user = await get_current_user(request)
    
    updates = {}
    if req.bio is not None:
        updates["bio"] = req.bio.strip()[:500]
    if req.favorite_color is not None:
        updates["favorite_color"] = req.favorite_color
    
    if updates:
        await db.users.update_one(
            {"_id": ObjectId(user["id"])},
            {"$set": updates}
        )
    
    updated_user = await db.users.find_one({"_id": ObjectId(user["id"])})
    return {
        "username": updated_user["username"],
        "level": updated_user.get("level", 1),
        "taler": updated_user.get("taler", 0),
        "bio": updated_user.get("bio", ""),
        "favorite_color": updated_user.get("favorite_color", "#0ea5e9"),
        "created_at": updated_user.get("created_at", "")
    }

@api_router.get("/profile")
async def get_profile(request: Request):
    user = await get_current_user(request)
    fleecy_count = await db.fleecys.count_documents({"owner_id": user["id"]})
    return {
        "username": user["username"],
        "level": user.get("level", 1),
        "taler": user.get("taler", 0),
        "bio": user.get("bio", ""),
        "favorite_color": user.get("favorite_color", "#0ea5e9"),
        "avatar_path": user.get("avatar_path", ""),
        "fleecy_count": fleecy_count,
        "created_at": user.get("created_at", "")
    }

# ============= OBJECT STORAGE (Avatar Upload) =============
STORAGE_URL = "https://integrations.emergentagent.com/objstore/api/v1/storage"
EMERGENT_KEY = os.environ.get("EMERGENT_LLM_KEY")
APP_NAME = os.environ.get("APP_NAME", "fleecys")
_storage_key = None

def init_storage():
    global _storage_key
    if _storage_key:
        return _storage_key
    try:
        resp = requests.post(f"{STORAGE_URL}/init", json={"emergent_key": EMERGENT_KEY}, timeout=30)
        resp.raise_for_status()
        _storage_key = resp.json()["storage_key"]
        return _storage_key
    except Exception as e:
        logging.error(f"Storage init failed: {e}")
        return None

def put_object(path: str, data: bytes, content_type: str) -> dict:
    key = init_storage()
    if not key:
        raise Exception("Storage not initialized")
    resp = requests.put(
        f"{STORAGE_URL}/objects/{path}",
        headers={"X-Storage-Key": key, "Content-Type": content_type},
        data=data, timeout=120
    )
    resp.raise_for_status()
    return resp.json()

def get_object(path: str):
    key = init_storage()
    if not key:
        raise Exception("Storage not initialized")
    resp = requests.get(
        f"{STORAGE_URL}/objects/{path}",
        headers={"X-Storage-Key": key}, timeout=60
    )
    resp.raise_for_status()
    return resp.content, resp.headers.get("Content-Type", "application/octet-stream")

ALLOWED_AVATAR_TYPES = {"image/jpeg", "image/png", "image/webp", "image/gif"}
MAX_AVATAR_SIZE = 5 * 1024 * 1024  # 5MB

@api_router.post("/profile/avatar")
async def upload_avatar(request: Request, file: UploadFile = File(...)):
    user = await get_current_user(request)
    
    if file.content_type not in ALLOWED_AVATAR_TYPES:
        raise HTTPException(status_code=400, detail="Nur JPG, PNG, WebP oder GIF Bilder erlaubt")
    
    data = await file.read()
    if len(data) > MAX_AVATAR_SIZE:
        raise HTTPException(status_code=400, detail="Bild ist zu groß (max 5MB)")
    
    ext = file.filename.split(".")[-1].lower() if "." in file.filename else "png"
    if ext not in ["jpg", "jpeg", "png", "webp", "gif"]:
        ext = "png"
    
    path = f"{APP_NAME}/avatars/{user['id']}/{uuid.uuid4()}.{ext}"
    
    try:
        result = put_object(path, data, file.content_type)
    except Exception as e:
        logging.error(f"Avatar upload failed: {e}")
        raise HTTPException(status_code=500, detail="Upload fehlgeschlagen")
    
    # Update user profile
    await db.users.update_one(
        {"_id": ObjectId(user["id"])},
        {"$set": {"avatar_path": result["path"], "avatar_content_type": file.content_type}}
    )
    
    return {"avatar_path": result["path"], "url": f"/api/files/{result['path']}"}

@api_router.get("/files/{path:path}")
async def download_file(path: str, request: Request):
    # Avatars are public (anyone logged in can see them)
    await get_current_user(request)
    
    try:
        data, content_type = get_object(path)
    except Exception as e:
        logging.error(f"Download failed for {path}: {e}")
        raise HTTPException(status_code=404, detail="Datei nicht gefunden")
    
    return Response(content=data, media_type=content_type)

# ============= STRIPE PREMIUM PAYMENTS =============
TALER_PACKAGES = {
    "small": {"taler": 500, "price_eur": 1.99, "name": "Flausch-Paket", "description": "500 Taler"},
    "medium": {"taler": 1500, "price_eur": 4.99, "name": "Kuschel-Paket", "description": "1.500 Taler + 100 Bonus"},
    "large": {"taler": 5000, "price_eur": 14.99, "name": "Premium-Paket", "description": "5.000 Taler + 500 Bonus"},
    "mega": {"taler": 15000, "price_eur": 39.99, "name": "Mega-Paket", "description": "15.000 Taler + 2.000 Bonus"},
}

class CheckoutRequest(BaseModel):
    package_id: str
    origin_url: str

@api_router.get("/payments/packages")
async def get_packages():
    return TALER_PACKAGES

@api_router.post("/payments/checkout/session")
async def create_checkout(req: CheckoutRequest, request: Request):
    user = await get_current_user(request)
    
    if req.package_id not in TALER_PACKAGES:
        raise HTTPException(status_code=400, detail="Ungültiges Paket")
    
    package = TALER_PACKAGES[req.package_id]
    amount = float(package["price_eur"])
    
    api_key = os.environ.get("STRIPE_API_KEY")
    if not api_key:
        raise HTTPException(status_code=500, detail="Stripe nicht konfiguriert")
    
    host_url = str(request.base_url).rstrip('/')
    webhook_url = f"{host_url}/api/webhook/stripe"
    stripe_checkout = StripeCheckout(api_key=api_key, webhook_url=webhook_url)
    
    success_url = f"{req.origin_url}/dashboard?session_id={{CHECKOUT_SESSION_ID}}"
    cancel_url = f"{req.origin_url}/dashboard"
    
    metadata = {
        "user_id": user["id"],
        "username": user["username"],
        "package_id": req.package_id,
        "taler": str(package["taler"])
    }
    
    checkout_request = CheckoutSessionRequest(
        amount=amount,
        currency="eur",
        success_url=success_url,
        cancel_url=cancel_url,
        metadata=metadata
    )
    
    session = await stripe_checkout.create_checkout_session(checkout_request)
    
    # Create transaction record
    await db.payment_transactions.insert_one({
        "session_id": session.session_id,
        "user_id": user["id"],
        "username": user["username"],
        "package_id": req.package_id,
        "amount": amount,
        "currency": "eur",
        "taler": package["taler"],
        "payment_status": "pending",
        "status": "initiated",
        "metadata": metadata,
        "created_at": datetime.now(timezone.utc).isoformat()
    })
    
    return {"url": session.url, "session_id": session.session_id}

@api_router.get("/payments/checkout/status/{session_id}")
async def get_payment_status(session_id: str, request: Request):
    user = await get_current_user(request)
    
    # Find transaction
    transaction = await db.payment_transactions.find_one({"session_id": session_id})
    if not transaction:
        raise HTTPException(status_code=404, detail="Transaction nicht gefunden")
    
    if transaction["user_id"] != user["id"]:
        raise HTTPException(status_code=403, detail="Nicht erlaubt")
    
    # If already processed, return cached
    if transaction.get("status") == "completed":
        return {
            "status": "complete",
            "payment_status": "paid",
            "amount_total": int(transaction["amount"] * 100),
            "currency": transaction["currency"],
            "taler_added": transaction["taler"]
        }
    
    api_key = os.environ.get("STRIPE_API_KEY")
    stripe_checkout = StripeCheckout(api_key=api_key, webhook_url="")
    
    checkout_status: CheckoutStatusResponse = await stripe_checkout.get_checkout_status(session_id)
    
    # Update transaction
    new_status = "completed" if checkout_status.payment_status == "paid" else checkout_status.status
    
    if checkout_status.payment_status == "paid" and transaction.get("status") != "completed":
        # Add taler to user (only once!)
        await db.users.update_one(
            {"_id": ObjectId(user["id"])},
            {"$inc": {"taler": transaction["taler"]}}
        )
        
        # Add activity
        await db.activities.insert_one({
            "user_id": user["id"],
            "username": user["username"],
            "action_type": "purchase",
            "description": f"{user['username']} hat {transaction['taler']} Taler gekauft! 💰",
            "created_at": datetime.now(timezone.utc).isoformat()
        })
    
    await db.payment_transactions.update_one(
        {"session_id": session_id},
        {"$set": {
            "status": new_status,
            "payment_status": checkout_status.payment_status,
            "updated_at": datetime.now(timezone.utc).isoformat()
        }}
    )
    
    return {
        "status": checkout_status.status,
        "payment_status": checkout_status.payment_status,
        "amount_total": checkout_status.amount_total,
        "currency": checkout_status.currency,
        "taler_added": transaction["taler"] if checkout_status.payment_status == "paid" else 0
    }

@api_router.post("/webhook/stripe")
async def stripe_webhook(request: Request):
    api_key = os.environ.get("STRIPE_API_KEY")
    stripe_checkout = StripeCheckout(api_key=api_key, webhook_url="")
    
    body = await request.body()
    signature = request.headers.get("Stripe-Signature", "")
    
    try:
        webhook_response = await stripe_checkout.handle_webhook(body, signature)
        
        if webhook_response.event_type == "checkout.session.completed":
            session_id = webhook_response.session_id
            transaction = await db.payment_transactions.find_one({"session_id": session_id})
            
            if transaction and transaction.get("status") != "completed":
                await db.users.update_one(
                    {"_id": ObjectId(transaction["user_id"])},
                    {"$inc": {"taler": transaction["taler"]}}
                )
                
                await db.payment_transactions.update_one(
                    {"session_id": session_id},
                    {"$set": {
                        "status": "completed",
                        "payment_status": "paid",
                        "updated_at": datetime.now(timezone.utc).isoformat()
                    }}
                )
        
        return {"status": "ok"}
    except Exception as e:
        logging.error(f"Webhook error: {e}")
        return {"status": "error"}

# Include router
app.include_router(api_router)

# CORS
app.add_middleware(
    CORSMiddleware,
    allow_origins=[os.environ.get("FRONTEND_URL", "http://localhost:3000")],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Startup event
@app.on_event("startup")
async def startup():
    await db.users.create_index("email", unique=True)
    await db.users.create_index("username", unique=True)
    await db.login_attempts.create_index("identifier")
    
    # Initialize object storage
    try:
        init_storage()
        logging.info("Storage initialized")
    except Exception as e:
        logging.error(f"Storage init failed: {e}")
    
    # Seed admin
    admin_email = os.environ.get("ADMIN_EMAIL", "admin@fleecys.de")
    admin_password = os.environ.get("ADMIN_PASSWORD", "FlauschAdmin2024!")
    existing = await db.users.find_one({"email": admin_email})
    if existing is None:
        hashed = hash_password(admin_password)
        await db.users.insert_one({
            "username": "Admin",
            "email": admin_email,
            "password_hash": hashed,
            "level": 99,
            "taler": 999999,
            "role": "admin",
            "created_at": datetime.now(timezone.utc).isoformat()
        })
    elif not verify_password(admin_password, existing["password_hash"]):
        await db.users.update_one(
            {"email": admin_email},
            {"$set": {"password_hash": hash_password(admin_password)}}
        )
    
    # Write test credentials
    Path("/app/memory").mkdir(exist_ok=True)
    with open("/app/memory/test_credentials.md", "w") as f:
        f.write("# Test Credentials\n\n")
        f.write("## Admin Account\n")
        f.write(f"Email: {admin_email}\n")
        f.write(f"Password: {admin_password}\n")
        f.write("Role: admin\n\n")
        f.write("## Auth Endpoints\n")
        f.write("- POST /api/auth/register\n")
        f.write("- POST /api/auth/login\n")
        f.write("- POST /api/auth/logout\n")
        f.write("- GET /api/auth/me\n")

@app.on_event("shutdown")
async def shutdown_db_client():
    client.close()

logging.basicConfig(level=logging.INFO, format='%(asctime)s - %(name)s - %(levelname)s - %(message)s')
logger = logging.getLogger(__name__)