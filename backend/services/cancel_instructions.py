"""
Cancellation instructions database for popular services.
Step-by-step guides for users to cancel their subscriptions.
"""

CANCELLATION_INSTRUCTIONS = {
    "netflix": {
        "steps": [
            "Go to netflix.com and sign in",
            "Click your profile icon (top right) → Account",
            "Scroll to 'Membership & Billing' section",
            "Click 'Cancel Membership'",
            "Follow the prompts to confirm cancellation"
        ],
        "url": "https://www.netflix.com/cancelplan",
        "refund_policy": "Access continues until end of billing period. No refunds for partial months.",
        "difficulty": "easy",
        "estimated_minutes": 2
    },
    "spotify": {
        "steps": [
            "Go to spotify.com/account",
            "Log in with your credentials",
            "Scroll to 'Your plan' section",
            "Click 'Change plan'",
            "Scroll down and click 'Cancel Premium'",
            "Confirm cancellation"
        ],
        "url": "https://www.spotify.com/account/subscription/",
        "refund_policy": "Access continues until end of billing period. No partial refunds.",
        "difficulty": "easy",
        "estimated_minutes": 2
    },
    "amazon prime": {
        "steps": [
            "Go to amazon.in/prime",
            "Click 'Manage Membership'",
            "Click 'End Membership'",
            "Choose to end immediately or at the end of billing period",
            "Confirm cancellation"
        ],
        "url": "https://www.amazon.in/gp/primecentral",
        "refund_policy": "Partial refund available if you haven't used Prime benefits.",
        "difficulty": "easy",
        "estimated_minutes": 3
    },
    "disney+ hotstar": {
        "steps": [
            "Open the Hotstar app or go to hotstar.com",
            "Go to your Account page",
            "Tap on 'Subscription'",
            "Select 'Cancel Subscription'",
            "Confirm cancellation"
        ],
        "url": "https://www.hotstar.com/account",
        "refund_policy": "No refunds. Access continues until end of billing period.",
        "difficulty": "easy",
        "estimated_minutes": 2
    },
    "youtube premium": {
        "steps": [
            "Go to youtube.com/paid_memberships",
            "Click 'Manage membership'",
            "Click 'Deactivate' or 'Cancel membership'",
            "Select a reason and confirm"
        ],
        "url": "https://www.youtube.com/paid_memberships",
        "refund_policy": "Access continues until end of billing period.",
        "difficulty": "easy",
        "estimated_minutes": 2
    },
    "apple tv": {
        "steps": [
            "Open the Settings app on your iPhone/iPad",
            "Tap your name → Subscriptions",
            "Find Apple TV+ and tap it",
            "Tap 'Cancel Subscription'",
            "Confirm"
        ],
        "url": "https://support.apple.com/en-in/HT202039",
        "refund_policy": "Access continues until end of billing period.",
        "difficulty": "easy",
        "estimated_minutes": 2
    },
    "github": {
        "steps": [
            "Go to github.com/settings/billing",
            "Under 'Current plan', click 'Edit'",
            "Click 'Downgrade to Free'",
            "Review the list of features you'll lose",
            "Confirm the downgrade"
        ],
        "url": "https://github.com/settings/billing/plans",
        "refund_policy": "No refunds for remaining billing period.",
        "difficulty": "easy",
        "estimated_minutes": 3
    },
    "notion": {
        "steps": [
            "Open Notion → Settings & Members",
            "Click 'Billing' in the left sidebar",
            "Click 'Downgrade' under your plan",
            "Confirm the downgrade"
        ],
        "url": "https://www.notion.so/pricing",
        "refund_policy": "You'll keep access until end of billing period.",
        "difficulty": "easy",
        "estimated_minutes": 2
    },
    "adobe creative cloud": {
        "steps": [
            "Go to account.adobe.com",
            "Click 'Plans & Products'",
            "Select the plan to cancel",
            "Click 'Cancel Plan'",
            "Choose a reason and complete the cancellation",
            "Note: Early termination fee may apply for annual plans"
        ],
        "url": "https://account.adobe.com/plans",
        "refund_policy": "Early cancellation of annual plans may incur a 50% fee on remaining months.",
        "difficulty": "medium",
        "estimated_minutes": 5
    },
    "google one": {
        "steps": [
            "Go to one.google.com",
            "Click the Settings gear icon",
            "Click 'Cancel membership'",
            "Follow the prompts to confirm"
        ],
        "url": "https://one.google.com/settings",
        "refund_policy": "Refund available within 15 days of purchase in some regions.",
        "difficulty": "easy",
        "estimated_minutes": 2
    },
    "jio": {
        "steps": [
            "Jio prepaid plans expire automatically after validity ends",
            "For postpaid: Open MyJio app",
            "Go to Account → My Plan",
            "Select 'Switch to Prepaid' or call 198",
            "Confirm the switch"
        ],
        "url": "https://www.jio.com/selfcare",
        "refund_policy": "No refunds on prepaid. Postpaid bills must be cleared.",
        "difficulty": "medium",
        "estimated_minutes": 5
    },
    "airtel": {
        "steps": [
            "Airtel prepaid plans expire automatically",
            "For postpaid: Visit nearest Airtel store with ID proof",
            "OR call Airtel customer care at 121",
            "Request postpaid cancellation / port-out",
            "Clear any outstanding bills"
        ],
        "url": "https://www.airtel.in/myaccount",
        "refund_policy": "Outstanding bills must be paid. Security deposit may be refunded.",
        "difficulty": "medium",
        "estimated_minutes": 10
    },
    "vi": {
        "steps": [
            "Vi prepaid plans expire automatically",
            "For postpaid: Call 199 from your Vi number",
            "OR visit a Vi store with ID proof",
            "Request plan cancellation",
            "Clear outstanding dues"
        ],
        "url": "https://www.myvi.in/",
        "refund_policy": "Outstanding bills must be cleared.",
        "difficulty": "medium",
        "estimated_minutes": 10
    },
    "zee5": {
        "steps": [
            "Open the ZEE5 app or go to zee5.com",
            "Go to Settings → My Subscription",
            "Click 'Cancel Subscription'",
            "Confirm cancellation"
        ],
        "url": "https://www.zee5.com/myaccount/subscription",
        "refund_policy": "No refunds. Access until end of billing period.",
        "difficulty": "easy",
        "estimated_minutes": 2
    },
    "sony liv": {
        "steps": [
            "Open SonyLIV app or website",
            "Go to My Account → Subscription",
            "Click 'Cancel Subscription'",
            "Confirm"
        ],
        "url": "https://www.sonyliv.com/account",
        "refund_policy": "No refunds. Access until end of billing period.",
        "difficulty": "easy",
        "estimated_minutes": 2
    },
}


def get_cancel_instructions(service_name: str) -> dict | None:
    """Get cancellation instructions for a service by name (fuzzy match)."""
    name_lower = service_name.lower().strip()

    # Direct match
    if name_lower in CANCELLATION_INSTRUCTIONS:
        return {
            "service": service_name,
            **CANCELLATION_INSTRUCTIONS[name_lower]
        }

    # Fuzzy match
    for key, data in CANCELLATION_INSTRUCTIONS.items():
        if key in name_lower or name_lower in key:
            return {"service": service_name, **data}

    # Generic fallback
    return {
        "service": service_name,
        "steps": [
            f"Go to the {service_name} website or app",
            "Navigate to Account Settings or Billing",
            "Look for 'Cancel Subscription' or 'Downgrade'",
            "Follow the prompts to confirm cancellation",
            "Check your email for cancellation confirmation"
        ],
        "url": f"https://www.google.com/search?q=cancel+{service_name.replace(' ', '+')}+subscription",
        "refund_policy": "Check the service's refund policy for details.",
        "difficulty": "unknown",
        "estimated_minutes": 5
    }
