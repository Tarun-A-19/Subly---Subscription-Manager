import re
import os
from datetime import datetime, timedelta
from typing import Optional
from .known_apps import match_domain, KNOWN_SUBSCRIPTION_APPS

async def scan_gmail_receipts(user_id: int, db) -> list[dict]:
    """
    Scan user's Gmail for subscription receipts.
    Reads 12 months of email history.
    Returns ONLY real matches — empty list if nothing found or not connected.
    """
    from ..models import User
    from sqlalchemy import select

    # Get user's Gmail credentials
    result = await db.execute(select(User).where(User.id == user_id))
    user = result.scalar_one_or_none()

    if not user or not user.gmail_connected or not user.gmail_refresh_token:
        return []  # Not connected — return empty, never fake

    try:
        from google.oauth2.credentials import Credentials
        from google.auth.transport.requests import Request
        from googleapiclient.discovery import build

        # Rebuild credentials from stored tokens
        creds = Credentials(
            token=user.gmail_access_token,
            refresh_token=user.gmail_refresh_token,
            token_uri="https://oauth2.googleapis.com/token",
            client_id=os.getenv("GOOGLE_CLIENT_ID"),
            client_secret=os.getenv("GOOGLE_CLIENT_SECRET"),
        )

        # Refresh if expired
        if creds.expired and creds.refresh_token:
            creds.refresh(Request())
            # Save refreshed token
            user.gmail_access_token = creds.token
            await db.commit()

        service = build('gmail', 'v1', credentials=creds)

        # Search 12 months back
        twelve_months_ago = (datetime.now() - timedelta(days=365)).strftime('%Y/%m/%d')

        # Search query — broad to catch all receipt types
        query = (
            f'after:{twelve_months_ago} '
            f'(subject:"receipt" OR subject:"invoice" OR subject:"payment" OR '
            f'subject:"subscription" OR subject:"billing" OR subject:"charged" OR '
            f'subject:"renewal" OR subject:"order confirmation" OR '
            f'subject:"your subscription" OR subject:"payment confirmation" OR '
            f'subject:"thank you for your purchase" OR subject:"order receipt" OR '
            f'subject:"Google Play Order Receipt") '
            f'-is:spam -is:trash'
        )

        detected = []
        seen_services = set()
        page_token = None

        # Paginate through ALL matching emails
        while True:
            list_args = {
                'userId': 'me',
                'q': query,
                'maxResults': 500,
            }
            if page_token:
                list_args['pageToken'] = page_token

            results = service.users().messages().list(**list_args).execute()
            messages = results.get('messages', [])

            for msg in messages:
                try:
                    # Fetch metadata only — faster than full message
                    detail = service.users().messages().get(
                        userId='me',
                        id=msg['id'],
                        format='metadata',
                        metadataHeaders=['From', 'Subject', 'Date']
                    ).execute()

                    headers = {
                        h['name'].lower(): h['value']
                        for h in detail.get('payload', {}).get('headers', [])
                    }

                    sender = headers.get('from', '')
                    subject = headers.get('subject', '')
                    date_str = headers.get('date', '')

                    # Skip if no sender
                    if not sender:
                        continue

                    snippet = detail.get('snippet', '')
                    search_text = f"{subject} {snippet}".lower()

                    # Try to extract email domain from sender
                    email_match = re.search(r'@([\w.-]+)', sender)
                    if not email_match:
                        continue

                    sender_domain = email_match.group(1).lower()

                    # Match sender domain to known subscription
                    service_match = match_domain(sender_domain)

                    if not service_match:
                        # Also try full sender string and subject
                        service_match = match_domain(sender.lower())

                    if not service_match:
                        # Try matching service names in subject/snippet
                        for key, svc in KNOWN_SUBSCRIPTION_APPS.items():
                            if key in search_text:
                                service_match = svc
                                break
                    
                    if not service_match:
                        # Try receipt_keywords match on subject+snippet
                        from .known_apps import match_receipt_keywords
                        service_match = match_receipt_keywords(search_text)

                    if not service_match:
                        continue

                    # Skip duplicates
                    if service_match['name'] in seen_services:
                        continue

                    seen_services.add(service_match['name'])

                    # Extract price from subject line
                    price = None
                    price_patterns = [
                        r'\$\s*(\d+\.?\d*)',          # $9.99
                        r'USD\s*(\d+\.?\d*)',          # USD 9.99
                        r'(\d+\.?\d*)\s*USD',          # 9.99 USD
                        r'charged\s+\$(\d+\.?\d*)',    # charged $9.99
                        r'amount[:\s]+\$?(\d+\.?\d*)', # amount: 9.99
                    ]
                    for pattern in price_patterns:
                        m = re.search(pattern, subject, re.IGNORECASE)
                        if m:
                            price = float(m.group(1))
                            if price > 0:
                                break

                    # Use average price if not found in subject
                    if not price:
                        if getattr(user, 'preferred_currency', 'USD') == 'INR':
                            price = service_match.get('avg_price_monthly_inr', service_match.get('avg_price_monthly', 0) * 83)
                        else:
                            price = service_match.get('avg_price_monthly', 0)

                    detected.append({
                        "name": service_match["name"],
                        "price": price,
                        "confidence": 0.90,
                        "source": "gmail",
                        "category": service_match.get("category", "Other"),
                        "sender": sender_domain,
                        "last_receipt": date_str
                    })

                except Exception as e:
                    continue  # Skip individual message errors, keep scanning

            # Check for next page
            page_token = results.get('nextPageToken')
            if not page_token:
                break  # No more pages

        return detected

    except Exception as e:
        print(f"[Gmail Scanner] Error for user {user_id}: {e}")
        return []
