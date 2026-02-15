"""
Qdrant Vector Store Module
Handles resume storage and semantic search using Qdrant Cloud
"""

import os
from typing import Dict, List, Optional
from dotenv import load_dotenv
from qdrant_client import QdrantClient
from qdrant_client.http import models
from qdrant_client.http.models import Distance, VectorParams, PointStruct
from sentence_transformers import SentenceTransformer
import hashlib

load_dotenv()

QDRANT_URL = os.getenv("QDRANT_URL")
QDRANT_API_KEY = os.getenv("QDRANT_API_KEY")
COLLECTION_NAME = "resumes"
EMBEDDING_MODEL = "all-MiniLM-L6-v2"
VECTOR_SIZE = 384


class VectorStore:
    def __init__(self):
        self.client = None
        self.encoder = None
        self._initialized = False
        
    def initialize(self) -> bool:
        try:
            self.client = QdrantClient(url=QDRANT_URL, api_key=QDRANT_API_KEY, timeout=30)
            self.client.get_collections()
            print("[OK] Connected to Qdrant Cloud")
            self.encoder = SentenceTransformer(EMBEDDING_MODEL)
            print(f"[OK] Loaded embedding model: {EMBEDDING_MODEL}")
            self._ensure_collection()
            self._initialized = True
            return True
        except Exception as e:
            print(f"[ERROR] Qdrant init failed: {e}")
            return False
    
    def _ensure_collection(self):
        collections = self.client.get_collections().collections
        exists = any(c.name == COLLECTION_NAME for c in collections)
        if not exists:
            self.client.create_collection(
                collection_name=COLLECTION_NAME,
                vectors_config=VectorParams(size=VECTOR_SIZE, distance=Distance.COSINE)
            )
            print(f"[OK] Created collection: {COLLECTION_NAME}")
        else:
            print(f"[OK] Collection exists: {COLLECTION_NAME}")
    
    def _generate_id(self, text: str) -> str:
        return hashlib.md5(text.encode()).hexdigest()
    
    def _create_embedding(self, text: str) -> List[float]:
        return self.encoder.encode(text).tolist()
    
    def _build_resume_text(self, data: Dict) -> str:
        parts = []
        for key in ["name", "email", "phone", "summary"]:
            if data.get(key):
                parts.append(f"{key}: {data[key]}")
        if data.get("skills") and isinstance(data["skills"], list):
            parts.append(f"Skills: {', '.join(data['skills'])}")
        if data.get("experience"):
            parts.append(f"Experience: {data['experience']} years")
        if data.get("education") and isinstance(data["education"], list):
            parts.append(f"Education: {', '.join(str(e) for e in data['education'][:3])}")
        return "\n".join(parts)
    
    def store_resume(self, data: Dict) -> Optional[str]:
        if not self._initialized and not self.initialize():
            return None
        try:
            text = self._build_resume_text(data)
            rid = self._generate_id(f"{data.get('name','')}-{data.get('email','')}")
            emb = self._create_embedding(text)
            self.client.upsert(
                collection_name=COLLECTION_NAME,
                points=[PointStruct(id=rid, vector=emb, payload={
                    "name": data.get("name", ""),
                    "email": data.get("email", ""),
                    "phone": data.get("phone", ""),
                    "skills": data.get("skills", []),
                    "experience": data.get("experience", 0),
                    "education": data.get("education", []),
                    "summary": data.get("summary", ""),
                    "work_history": data.get("work_history", []),
                    "certifications": data.get("certifications", []),
                    "projects": data.get("projects", []),
                    "resume_text": text,
                    "confidence_scores": data.get("confidence_scores", {})
                })]
            )
            print(f"[OK] Stored: {data.get('name','Unknown')}")
            return rid
        except Exception as e:
            print(f"[ERROR] Store failed: {e}")
            return None
    
    def search(self, query: str, limit: int = 5) -> List[Dict]:
        if not self._initialized and not self.initialize():
            return []
        try:
            emb = self._create_embedding(query)
            results = self.client.search(collection_name=COLLECTION_NAME, query_vector=emb, limit=limit)
            return [{"id": r.id, "score": r.score, **r.payload} for r in results]
        except Exception as e:
            print(f"[ERROR] Search failed: {e}")
            return []
    
    def get_all_resumes(self, limit: int = 100) -> List[Dict]:
        if not self._initialized and not self.initialize():
            return []
        try:
            results = self.client.scroll(collection_name=COLLECTION_NAME, limit=limit, with_payload=True)
            return [{"id": p.id, **p.payload} for p in results[0]]
        except Exception as e:
            print(f"[ERROR] Get all failed: {e}")
            return []
    
    def get_stats(self) -> Dict:
        if not self._initialized and not self.initialize():
            return {}
        try:
            info = self.client.get_collection(COLLECTION_NAME)
            return {"total_resumes": info.points_count, "status": str(info.status)}
        except:
            return {}


vector_store = VectorStore()

def init_vector_store(): return vector_store.initialize()
def store_resume(data): return vector_store.store_resume(data)
def search_resumes(query, limit=5): return vector_store.search(query, limit)
def get_all_resumes(limit=100): return vector_store.get_all_resumes(limit)
def get_stats(): return vector_store.get_stats()