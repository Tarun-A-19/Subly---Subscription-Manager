"""
Known Subscription Apps Database.
This is the SINGLE SOURCE OF TRUTH for matching detected apps/domains
to known subscription services. Every detection method queries this.
"""

KNOWN_SUBSCRIPTION_APPS = {
    "netflix": {
        "name": "Netflix",
        "category": "Entertainment",
        "avg_price_monthly": 15.99,
        "avg_price_monthly_inr": 199.00,
        "domains": ["netflix.com", "nflxvideo.net", "nflximg.net"],
        "process_names": ["Netflix.app", "netflix.exe", "Netflix"],
        "app_names": ["Netflix"],
    },
    "spotify": {
        "name": "Spotify",
        "category": "Entertainment",
        "avg_price_monthly": 9.99,
        "avg_price_monthly_inr": 119.00,
        "domains": ["spotify.com", "open.spotify.com", "spclient.wg.spotify.com"],
        "process_names": ["Spotify.app", "spotify.exe", "Spotify"],
        "app_names": ["Spotify"],
    },
    "adobe": {
        "name": "Adobe Creative Cloud",
        "category": "Creative",
        "avg_price_monthly": 54.99,
        "domains": ["adobe.com", "adobecc.com", "adobeid.com", "adobelogin.com"],
        "process_names": ["Adobe Creative Cloud.app", "Creative Cloud.exe", "Adobe Photoshop", "Adobe Illustrator", "Adobe Premiere Pro"],
        "app_names": ["Adobe Creative Cloud", "Adobe Photoshop", "Adobe Illustrator", "Adobe Premiere Pro", "Adobe After Effects", "Adobe Lightroom"],
    },
    "notion": {
        "name": "Notion",
        "category": "Productivity",
        "avg_price_monthly": 10.00,
        "domains": ["notion.so", "notion.com"],
        "process_names": ["Notion.app", "Notion.exe", "Notion"],
        "app_names": ["Notion"],
    },
    "zoom": {
        "name": "Zoom",
        "category": "Productivity",
        "avg_price_monthly": 14.99,
        "domains": ["zoom.us", "zoom.com", "zoomgov.com"],
        "process_names": ["zoom.us.app", "Zoom.exe", "zoom"],
        "app_names": ["zoom.us", "Zoom", "Zoom Meetings"],
    },
    "slack": {
        "name": "Slack",
        "category": "Productivity",
        "avg_price_monthly": 7.25,
        "domains": ["slack.com", "slack-edge.com", "slackb.com"],
        "process_names": ["Slack.app", "slack.exe", "Slack"],
        "app_names": ["Slack"],
    },
    "figma": {
        "name": "Figma",
        "category": "Creative",
        "avg_price_monthly": 12.00,
        "domains": ["figma.com", "figmadesign.com"],
        "process_names": ["Figma.app", "Figma.exe", "Figma"],
        "app_names": ["Figma"],
    },
    "github": {
        "name": "GitHub",
        "category": "Developer Tools",
        "avg_price_monthly": 4.00,
        "domains": ["github.com", "githubusercontent.com", "githubassets.com"],
        "process_names": ["GitHub Desktop.app", "GitHub Desktop.exe"],
        "app_names": ["GitHub Desktop", "GitHub"],
    },
    "dropbox": {
        "name": "Dropbox",
        "category": "Storage",
        "avg_price_monthly": 9.99,
        "domains": ["dropbox.com", "dropboxapi.com", "dropboxusercontent.com"],
        "process_names": ["Dropbox.app", "dropbox.exe", "Dropbox"],
        "app_names": ["Dropbox"],
    },
    "discord": {
        "name": "Discord",
        "category": "Entertainment",
        "avg_price_monthly": 9.99,
        "domains": ["discord.com", "discordapp.com", "discord.gg"],
        "process_names": ["Discord.app", "discord.exe", "Discord"],
        "app_names": ["Discord"],
    },
    "1password": {
        "name": "1Password",
        "category": "Security",
        "avg_price_monthly": 2.99,
        "domains": ["1password.com", "1passwordusercontent.com"],
        "process_names": ["1Password 7.app", "1Password.exe", "1Password"],
        "app_names": ["1Password 7 - Password Manager", "1Password"],
    },
    "lastpass": {
        "name": "LastPass",
        "category": "Security",
        "avg_price_monthly": 3.00,
        "domains": ["lastpass.com", "lastpass.eu"],
        "process_names": ["LastPass.app", "LastPass.exe"],
        "app_names": ["LastPass"],
    },
    "nordvpn": {
        "name": "NordVPN",
        "category": "Security",
        "avg_price_monthly": 11.99,
        "domains": ["nordvpn.com", "nordvpnteams.com"],
        "process_names": ["NordVPN.app", "NordVPN.exe", "NordVPN"],
        "app_names": ["NordVPN"],
    },
    "apple_music": {
        "name": "Apple Music",
        "category": "Entertainment",
        "avg_price_monthly": 10.99,
        "domains": ["music.apple.com", "itunes.apple.com"],
        "process_names": ["Music.app"],
        "app_names": ["Music"],
    },
    "youtube_premium": {
        "name": "YouTube Premium",
        "category": "Entertainment",
        "avg_price_monthly": 13.99,
        "avg_price_monthly_inr": 129.00,
        "domains": ["youtube.com", "youtu.be"],
        "process_names": ["YouTube.app"],
        "app_names": ["YouTube"],
        "app_store_ids": {
            "ios": "544007664",
            "android": "com.google.android.youtube"
        },
        "receipt_keywords": [
            "youtube premium", "youtube music premium",
            "youtube membership"
        ]
    },
    "disney_plus": {
        "name": "Disney+",
        "category": "Entertainment",
        "avg_price_monthly": 7.99,
        "domains": ["disneyplus.com", "disney-plus.net", "bamgrid.com"],
        "process_names": ["Disney+.app", "Disney+.exe"],
        "app_names": ["Disney+"],
    },
    "amazon_prime": {
        "name": "Amazon Prime Video",
        "category": "Entertainment",
        "avg_price_monthly": 8.99,
        "domains": ["primevideo.com", "atv-ps.amazon.com"],
        "process_names": ["Prime Video.app", "Amazon Prime Video.exe"],
        "app_names": ["Prime Video", "Amazon Prime Video"],
    },
    "hulu": {
        "name": "Hulu",
        "category": "Entertainment",
        "avg_price_monthly": 7.99,
        "domains": ["hulu.com", "hulustream.com"],
        "process_names": ["Hulu.app", "Hulu.exe"],
        "app_names": ["Hulu"],
    },
    "microsoft_365": {
        "name": "Microsoft 365",
        "category": "Productivity",
        "avg_price_monthly": 9.99,
        "domains": ["office.com", "microsoft365.com", "office365.com", "microsoftonline.com"],
        "process_names": ["Microsoft Word.app", "Microsoft Excel.app", "WINWORD.EXE", "EXCEL.EXE"],
        "app_names": ["Microsoft Word", "Microsoft Excel", "Microsoft PowerPoint", "Microsoft Outlook", "Microsoft Teams"],
    },
    "google_workspace": {
        "name": "Google Workspace",
        "category": "Productivity",
        "avg_price_monthly": 12.00,
        "avg_price_monthly_inr": 850.00,
        "domains": ["workspace.google.com", "admin.google.com"],
        "process_names": [],
        "app_names": ["Gmail", "Google Workspace"],
        "app_store_ids": {},
        "receipt_keywords": [
            "google workspace", "google apps", "g suite",
            "workspace business", "workspace starter"
        ]
    },
    "grammarly": {
        "name": "Grammarly",
        "category": "Productivity",
        "avg_price_monthly": 12.00,
        "domains": ["grammarly.com", "grammarly.io"],
        "process_names": ["Grammarly Desktop.app", "Grammarly.exe"],
        "app_names": ["Grammarly Desktop", "Grammarly"],
    },
    "canva": {
        "name": "Canva",
        "category": "Creative",
        "avg_price_monthly": 12.99,
        "domains": ["canva.com"],
        "process_names": ["Canva.app", "Canva.exe"],
        "app_names": ["Canva"],
    },
    "linear": {
        "name": "Linear",
        "category": "Developer Tools",
        "avg_price_monthly": 8.00,
        "domains": ["linear.app"],
        "process_names": ["Linear.app", "Linear.exe"],
        "app_names": ["Linear"],
    },
    "duolingo": {
        "name": "Duolingo",
        "category": "Education",
        "avg_price_monthly": 6.99,
        "domains": ["duolingo.com"],
        "process_names": ["Duolingo.app"],
        "app_names": ["Duolingo"],
    },
    "headspace": {
        "name": "Headspace",
        "category": "Health",
        "avg_price_monthly": 12.99,
        "domains": ["headspace.com"],
        "process_names": ["Headspace.app"],
        "app_names": ["Headspace"],
    },
    "calm": {
        "name": "Calm",
        "category": "Health",
        "avg_price_monthly": 14.99,
        "domains": ["calm.com"],
        "process_names": ["Calm.app"],
        "app_names": ["Calm"],
    },
    "audible": {
        "name": "Audible",
        "category": "Entertainment",
        "avg_price_monthly": 14.95,
        "domains": ["audible.com", "audible.co.uk"],
        "process_names": ["Audible.app"],
        "app_names": ["Audible"],
    },
    "strava": {
        "name": "Strava",
        "category": "Health",
        "avg_price_monthly": 5.00,
        "domains": ["strava.com", "strava.io"],
        "process_names": ["Strava.app"],
        "app_names": ["Strava"],
    },
    "gemini": {
        "name": "Google Gemini",
        "category": "AI Tools",
        "avg_price_monthly": 19.99,
        "avg_price_monthly_inr": 1950.00,
        "domains": ["gemini.google.com", "bard.google.com", "ai.google"],
        "process_names": [],
        "app_names": ["Gemini", "Google Gemini"],
        "app_store_ids": {
            "ios": "6477489729",
            "android": "com.google.android.apps.bard"
        },
        "receipt_keywords": [
            "gemini advanced", "gemini pro", "google gemini",
            "google one ai premium", "google ai", "gemini ultra",
            "google one premium", "google one ai"
        ]
    },
    "google_one": {
        "name": "Google One",
        "category": "Storage",
        "avg_price_monthly": 1.99,
        "avg_price_monthly_inr": 130.00,
        "domains": ["storage.googleapis.com", "one.google.com"],
        "process_names": [],
        "app_names": ["Google One"],
        "app_store_ids": {
            "ios": "1451040956",
            "android": "com.google.android.apps.subscriptions.red"
        },
        "receipt_keywords": [
            "google one", "google storage", "google 100 gb",
            "google 200 gb", "google 2 tb"
        ]
    },
    "google_play_pass": {
        "name": "Google Play Pass",
        "category": "Entertainment",
        "avg_price_monthly": 4.99,
        "avg_price_monthly_inr": 99.00,
        "domains": ["play.google.com"],
        "process_names": [],
        "app_names": ["Google Play", "Play Pass"],
        "app_store_ids": {"android": "com.android.vending"},
        "receipt_keywords": ["play pass", "google play pass"]
    },
}


def match_app_name(name: str) -> dict | None:
    """Match any app name string to a known subscription service."""
    if not name:
        return None
    name_lower = name.lower().strip()
    for key, service in KNOWN_SUBSCRIPTION_APPS.items():
        if key in name_lower:
            return service
        for pn in service["process_names"]:
            if pn.lower() in name_lower or name_lower in pn.lower():
                return service
        for an in service["app_names"]:
            if an.lower() in name_lower or name_lower in an.lower():
                return service
    return None


def match_domain(url: str) -> dict | None:
    """Match a URL/domain to a known subscription service."""
    if not url:
        return None
    url_lower = url.lower()
    for key, service in KNOWN_SUBSCRIPTION_APPS.items():
        for domain in service["domains"]:
            if domain in url_lower:
                return service
    return None


KNOWN_BROWSERS = [
    "chrome.exe", "msedge.exe", "firefox.exe", "brave.exe", "safari", "opera.exe", "browser", "chrome", "edge"
]

BROWSER_KEYWORD_MAPPINGS = {
    "gemini": "Google Gemini",
    "claude": "Claude",
    "groq": "Groq",
    "prime video": "Amazon Prime Video",
    "prime": "Amazon Prime Video",
    "tv shows": "Amazon Prime Video",
    "spotify": "Spotify",
    "netflix": "Netflix",
    "chatgpt": "ChatGPT Plus"
}

MOBILE_PACKAGE_MAPPINGS = {
    "com.spotify.music": "Spotify",
    "com.amazon.avod.thirdpartyclient": "Amazon Prime Video",
    "com.netflix.mediaclient": "Netflix",
    "com.disney.disneyplus": "Disney+",
    "com.hulu.plus": "Hulu",
    "com.google.android.youtube": "YouTube Premium",
    "com.openai.chatgpt": "ChatGPT Plus"
}

def match_process_to_service(process_name: str, window_title: str = None) -> str | None:
    """Helper function to map common desktop process names (or browser titles) to parent services."""
    if not process_name:
        return None
    process_lower = process_name.lower().strip()
    
    # 1. Check if the process is a mobile Android package
    if process_lower in MOBILE_PACKAGE_MAPPINGS:
        return MOBILE_PACKAGE_MAPPINGS[process_lower]
        
    # 2. Check if the process is a browser
    if any(browser in process_lower for browser in KNOWN_BROWSERS):
        if window_title:
            title_lower = window_title.lower()
            for keyword, service in BROWSER_KEYWORD_MAPPINGS.items():
                if keyword in title_lower:
                    return service
        # If it is a browser but no title matches, do not fall through to generic apps
        return None

    # 2. Exact mapping check for specific apps requested
    hardcoded_map = {
        "code.exe": "GitHub Copilot",
        "visual studio code": "GitHub Copilot",
        "photoshop.exe": "Adobe Creative Cloud",
        "illustrator.exe": "Adobe Creative Cloud",
        "figma.exe": "Figma",
        "slack.exe": "Slack"
    }
    
    if process_lower in hardcoded_map:
        return hardcoded_map[process_lower]

    # 3. Fallback to generic known apps
    for key, service in KNOWN_SUBSCRIPTION_APPS.items():
        for pn in service["process_names"]:
            if pn.lower() in process_lower or process_lower in pn.lower():
                return service["name"]
        for an in service["app_names"]:
            if an.lower() in process_lower or process_lower in an.lower():
                return service["name"]
    return None


def match_receipt_keywords(text: str) -> dict | None:
    """Match email subject or body text against known receipt keywords."""
    text_lower = text.lower()
    for key, service in KNOWN_SUBSCRIPTION_APPS.items():
        keywords = service.get("receipt_keywords", [])
        for keyword in keywords:
            if keyword in text_lower:
                return service
    return None


def get_all_known_apps() -> list:
    """Return list of all known subscription apps for frontend display."""
    return [
        {"key": k, "name": v["name"], "category": v["category"],
         "avg_price_monthly": v["avg_price_monthly"]}
        for k, v in KNOWN_SUBSCRIPTION_APPS.items()
    ]
