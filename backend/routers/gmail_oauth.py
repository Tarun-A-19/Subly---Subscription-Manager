from fastapi import APIRouter, Depends, HTTPException, Request
from fastapi.responses import RedirectResponse
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy import select
import os
import logging
import httpx
from urllib.parse import urlencode

# CRITICAL: Must be set BEFORE any google OAuth import for localhost dev
os.environ['OAUTHLIB_INSECURE_TRANSPORT'] = '1'

from ..dependencies import get_current_user, get_db
from ..models import User
from ..config import settings

logger = logging.getLogger(__name__)
router = APIRouter(prefix="/api/v1/gmail", tags=["gmail"])

GOOGLE_CLIENT_ID = settings.google_client_id
GOOGLE_CLIENT_SECRET = settings.google_client_secret
REDIRECT_URI = settings.gmail_redirect_uri
FRONTEND_URL = settings.frontend_url

# Gmail OAuth scopes — READ ONLY
SCOPES = [
    "https://www.googleapis.com/auth/gmail.readonly",
]

GOOGLE_AUTH_URL = "https://accounts.google.com/o/oauth2/v2/auth"
GOOGLE_TOKEN_URL = "https://oauth2.googleapis.com/token"


@router.get("/debug-config")
async def debug_gmail_config():
    """Temporary debug endpoint — remove before production."""
    missing = []
    for pkg in ['google.auth', 'google_auth_oauthlib', 'googleapiclient']:
        try:
            __import__(pkg)
        except ImportError:
            missing.append(pkg)

    return {
        "client_id_set": bool(GOOGLE_CLIENT_ID),
        "client_secret_set": bool(GOOGLE_CLIENT_SECRET),
        "redirect_uri": REDIRECT_URI,
        "frontend_url": FRONTEND_URL,
        "client_id_preview": GOOGLE_CLIENT_ID[:20] + "..." if GOOGLE_CLIENT_ID else "EMPTY",
        "oauthlib_insecure": os.environ.get('OAUTHLIB_INSECURE_TRANSPORT', 'NOT SET'),
        "missing_packages": missing,
    }


@router.get("/authorize")
async def start_gmail_oauth(user=Depends(get_current_user)):
    """
    Step 1: Build the Google OAuth URL manually (no oauthlib Flow).
    This avoids PKCE code_verifier issues entirely.
    """
    if not GOOGLE_CLIENT_ID or not GOOGLE_CLIENT_SECRET:
        raise HTTPException(
            status_code=400,
            detail={
                "error": "Gmail OAuth not configured",
                "message": "GOOGLE_CLIENT_ID and GOOGLE_CLIENT_SECRET are not set in .env",
                "docs": "https://console.cloud.google.com/apis/credentials",
            }
        )

    params = {
        "client_id": GOOGLE_CLIENT_ID,
        "redirect_uri": REDIRECT_URI,
        "response_type": "code",
        "scope": " ".join(SCOPES),
        "access_type": "offline",
        "prompt": "consent",
        "state": str(user.id),
    }
    auth_url = f"{GOOGLE_AUTH_URL}?{urlencode(params)}"

    logger.info(f"Gmail OAuth initiated for user {user.id}, redirect_uri={REDIRECT_URI}")
    return {"auth_url": auth_url}


@router.get("/callback")
async def gmail_oauth_callback(
    request: Request,
    db: AsyncSession = Depends(get_db),
    code: str = None,
    state: str = None,
    error: str = None,
):
    """
    Step 2: Google redirects here after user grants/denies permission.
    Exchange the authorization code for tokens using a direct HTTP POST
    to Google's token endpoint — bypasses oauthlib/PKCE entirely.
    """
    logger.info(f"Gmail callback received. code={bool(code)}, state={state}, error={error}")

    # User denied access
    if error:
        logger.warning(f"Gmail OAuth denied by user: {error}")
        return RedirectResponse(f"{FRONTEND_URL}/settings?gmail=denied&msg={error}")

    # Missing code
    if not code:
        logger.error("Gmail callback: no code received from Google")
        return RedirectResponse(f"{FRONTEND_URL}/settings?gmail=error&msg=no_code_received")

    # Missing state (user_id)
    if not state:
        logger.error("Gmail callback: no state received")
        return RedirectResponse(f"{FRONTEND_URL}/settings?gmail=error&msg=no_state")

    try:
        user_id = int(state)
    except ValueError:
        logger.error(f"Gmail callback: invalid state value: {state}")
        return RedirectResponse(f"{FRONTEND_URL}/settings?gmail=error&msg=invalid_state")

    try:
        # Exchange authorization code for tokens using direct HTTP POST
        # This completely bypasses oauthlib and its PKCE code_verifier requirement
        async with httpx.AsyncClient() as client:
            token_response = await client.post(
                GOOGLE_TOKEN_URL,
                data={
                    "code": code,
                    "client_id": GOOGLE_CLIENT_ID,
                    "client_secret": GOOGLE_CLIENT_SECRET,
                    "redirect_uri": REDIRECT_URI,
                    "grant_type": "authorization_code",
                },
                headers={"Content-Type": "application/x-www-form-urlencoded"},
            )

        token_data = token_response.json()

        if "error" in token_data:
            error_desc = token_data.get("error_description", token_data["error"])
            logger.error(f"Google token exchange failed: {error_desc}")
            return RedirectResponse(
                f"{FRONTEND_URL}/settings?gmail=error&msg={token_data['error']}"
            )

        access_token = token_data.get("access_token")
        refresh_token = token_data.get("refresh_token")

        if not access_token:
            logger.error(f"No access_token in Google response: {token_data}")
            return RedirectResponse(
                f"{FRONTEND_URL}/settings?gmail=error&msg=no_access_token"
            )

        logger.info(
            f"Gmail tokens obtained for user {user_id}. "
            f"Has refresh_token: {bool(refresh_token)}"
        )

        # Load user from DB
        result = await db.execute(select(User).where(User.id == user_id))
        user = result.scalar_one_or_none()

        if not user:
            logger.error(f"Gmail callback: user {user_id} not found in DB")
            return RedirectResponse(
                f"{FRONTEND_URL}/settings?gmail=error&msg=user_not_found"
            )

        # Store tokens
        user.gmail_connected = True
        user.gmail_access_token = access_token
        user.gmail_refresh_token = refresh_token or user.gmail_refresh_token
        await db.commit()

        logger.info(f"Gmail connected successfully for user {user_id}")
        return RedirectResponse(f"{FRONTEND_URL}/detected?gmail=connected&scan=true")

    except Exception as e:
        import traceback
        logger.error(f"Gmail callback exception for user {state}: {type(e).__name__}: {e}")
        with open("gmail_oauth_error.log", "w") as f:
            f.write(traceback.format_exc())
        error_msg = type(e).__name__
        return RedirectResponse(f"{FRONTEND_URL}/settings?gmail=error&msg={error_msg}")


@router.get("/status")
async def gmail_status(user=Depends(get_current_user)):
    """Check if Gmail is connected for this user."""
    return {
        "connected": bool(getattr(user, 'gmail_connected', False)),
        "configured": bool(GOOGLE_CLIENT_ID and GOOGLE_CLIENT_SECRET),
    }


@router.delete("/disconnect")
async def disconnect_gmail(
    user=Depends(get_current_user),
    db: AsyncSession = Depends(get_db),
):
    """Revoke Gmail access and clear stored tokens."""
    user.gmail_access_token = None
    user.gmail_refresh_token = None
    user.gmail_connected = False
    await db.commit()
    return {"disconnected": True}
