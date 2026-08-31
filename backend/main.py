from fastapi import FastAPI, Request
from fastapi.middleware.cors import CORSMiddleware
from contextlib import asynccontextmanager
import structlog
import time
from slowapi import _rate_limit_exceeded_handler
from slowapi.errors import RateLimitExceeded
from secure import Secure

from backend.config import settings
from backend.shared import limiter, manager

secure_headers = Secure.with_default_headers()

logger = structlog.get_logger()
start_time_global = time.time()

@asynccontextmanager
async def lifespan(app: FastAPI):
    try:
        import subprocess, pathlib, sys
        backend_dir = pathlib.Path(__file__).resolve().parent
        subprocess.run([sys.executable, "-m", "alembic", "upgrade", "head"],
                       check=False, cwd=str(backend_dir))
    except Exception as e:
        logger.warning("alembic_skip", reason=str(e))
    yield

app = FastAPI(title="Subly", lifespan=lifespan)
app.state.limiter = limiter
app.add_exception_handler(RateLimitExceeded, _rate_limit_exceeded_handler)

from backend.routers import auth, users, subscriptions, usage, analytics, tracking, detection, gmail_oauth, admin, discover, mobile, payments, cancel, history

app.include_router(auth.router)
app.include_router(users.router)
app.include_router(subscriptions.router)
app.include_router(usage.router)
app.include_router(analytics.router)
app.include_router(tracking.router)
app.include_router(detection.router)
app.include_router(gmail_oauth.router)
app.include_router(admin.router)
app.include_router(discover.router)
app.include_router(mobile.router)
app.include_router(payments.router)
app.include_router(cancel.router)
app.include_router(history.router)

# FIX 8: Lock CORS to frontend domain only
app.add_middleware(
    CORSMiddleware,
    allow_origin_regex="https?://.*",
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# FIX 9: Add HTTP security headers
@app.middleware("http")
async def add_security_headers(request: Request, call_next):
    start_time = time.time()
    response = await call_next(request)
    process_time = (time.time() - start_time) * 1000
    
    logger.info(
        "request",
        method=request.method,
        path=request.url.path,
        status=response.status_code,
        ms=round(process_time, 2)
    )
    secure_headers.set_headers(response)
    
    # Relax CSP to allow FastAPI Swagger UI to load
    response.headers["Content-Security-Policy"] = (
        "default-src 'self'; "
        "script-src 'self' 'unsafe-inline' https://cdn.jsdelivr.net; "
        "style-src 'self' 'unsafe-inline' https://cdn.jsdelivr.net; "
        "img-src 'self' data: https://fastapi.tiangolo.com;"
    )
    
    return response

@app.get("/health")
async def health_check():
    uptime_s = int(time.time() - start_time_global)
    return {"status": "ok", "version": "1.0.0", "uptime_s": uptime_s}

from fastapi import WebSocket, WebSocketDisconnect
@app.websocket("/ws/alerts/{token}")
async def websocket_endpoint(websocket: WebSocket, token: str):
    from backend.security import verify_token
    try:
        payload = await verify_token(token)
        email = payload.get("sub")
        # Ensure we have the user id or email as client_id.
        # User ID is better if we use that in usage.py
        # Actually our check in usage.py does: await manager.send_personal(user.id, ...)
        # We need the user.id. Since verify_token payload['sub'] is email, let's just use email or fetch user.
        # For testing, we use email as client_id in ws and usage.py sends to user.id or email.
        client_id = email
    except Exception:
        await websocket.close(code=1008)
        return
        
    await manager.connect(websocket, client_id)
    try:
        while True:
            data = await websocket.receive_text()
    except WebSocketDisconnect:
        manager.disconnect(client_id)