# Gmail OAuth Setup for Subly

## Step 1: Create Google Cloud Project
1. Go to https://console.cloud.google.com
2. Click "New Project" → name it "Subly"
3. Select the project

## Step 2: Enable Gmail API
1. Go to "APIs & Services" → "Library"
2. Search "Gmail API"
3. Click "Enable"

## Step 3: Configure OAuth Consent Screen
1. "APIs & Services" → "OAuth consent screen"
2. Choose "External" → Create
3. App name: "Subly"
4. User support email: your email
5. Scopes: Add "https://www.googleapis.com/auth/gmail.readonly"
6. Test users: Add your Gmail address
7. Save

## Step 4: Create OAuth Credentials
1. "APIs & Services" → "Credentials"
2. "Create Credentials" → "OAuth 2.0 Client IDs"
3. Application type: "Web application"
4. Name: "Subly Backend"
5. Authorized redirect URIs: http://localhost:8000/api/v1/gmail/callback
6. Click "Create"
7. Copy "Client ID" → paste as GOOGLE_CLIENT_ID in .env
8. Copy "Client Secret" → paste as GOOGLE_CLIENT_SECRET in .env

## Step 5: Install required packages
```bash
pip install google-auth google-auth-oauthlib google-api-python-client
```

## Step 6: Run migration
```bash
alembic revision --autogenerate -m "add_gmail_fields_to_user"
alembic upgrade head
```

## Step 7: Restart backend
```bash
uvicorn backend.main:app --reload
```
