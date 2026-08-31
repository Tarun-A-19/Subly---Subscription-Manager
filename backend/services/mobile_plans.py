"""
Comprehensive Indian Telecom Plan Database
Covers: Jio, Airtel, Vi (Vodafone Idea), BSNL
Plans are scraped/maintained here — update monthly.
"""

MOBILE_PLANS = {
    "jio": {
        "name": "Jio",
        "logo": "jio",
        "color": "#0066CC",
        "plans": [
            {
                "id": "jio_149",
                "price": 149,
                "validity_days": 28,
                "data": "1 GB/day",
                "data_gb_per_day": 1.0,
                "calls": "Unlimited",
                "sms": "100/day",
                "type": "prepaid",
                "ott_included": [],
                "other_benefits": ["Jio Apps"],
                "category": "basic",
                "5g": False
            },
            {
                "id": "jio_239",
                "price": 239,
                "validity_days": 28,
                "data": "1.5 GB/day",
                "data_gb_per_day": 1.5,
                "calls": "Unlimited",
                "sms": "100/day",
                "type": "prepaid",
                "ott_included": [],
                "other_benefits": ["Jio Apps"],
                "category": "basic",
                "5g": False
            },
            {
                "id": "jio_299",
                "price": 299,
                "validity_days": 28,
                "data": "2 GB/day",
                "data_gb_per_day": 2.0,
                "calls": "Unlimited",
                "sms": "100/day",
                "type": "prepaid",
                "ott_included": ["JioCinema"],
                "other_benefits": ["Jio Apps", "Jio Cloud 5GB"],
                "category": "popular",
                "5g": False
            },
            {
                "id": "jio_349",
                "price": 349,
                "validity_days": 28,
                "data": "2 GB/day",
                "data_gb_per_day": 2.0,
                "calls": "Unlimited",
                "sms": "100/day",
                "type": "prepaid",
                "ott_included": ["JioCinema", "JioHotstar"],
                "other_benefits": ["Jio Apps", "Jio Cloud 5GB"],
                "category": "popular",
                "5g": False
            },
            {
                "id": "jio_449",
                "price": 449,
                "validity_days": 28,
                "data": "3 GB/day",
                "data_gb_per_day": 3.0,
                "calls": "Unlimited",
                "sms": "100/day",
                "type": "prepaid",
                "ott_included": ["JioCinema Premium", "JioHotstar"],
                "other_benefits": ["Jio Apps", "Netflix Mobile"],
                "category": "premium",
                "5g": True
            },
            {
                "id": "jio_533",
                "price": 533,
                "validity_days": 28,
                "data": "2 GB/day + 20GB extra",
                "data_gb_per_day": 2.0,
                "extra_data_gb": 20,
                "calls": "Unlimited",
                "sms": "100/day",
                "type": "prepaid",
                "ott_included": [
                    "JioCinema Premium", "JioHotstar",
                    "Amazon Prime Video Mobile"
                ],
                "other_benefits": ["Jio Apps", "Jio Cloud 5GB"],
                "category": "premium",
                "5g": True
            },
            {
                "id": "jio_601",
                "price": 601,
                "validity_days": 84,
                "data": "1.5 GB/day",
                "data_gb_per_day": 1.5,
                "calls": "Unlimited",
                "sms": "100/day",
                "type": "prepaid",
                "ott_included": ["JioCinema"],
                "other_benefits": ["Jio Apps"],
                "category": "long_validity",
                "5g": False
            },
            {
                "id": "jio_1001",
                "price": 1001,
                "validity_days": 84,
                "data": "2 GB/day",
                "data_gb_per_day": 2.0,
                "calls": "Unlimited",
                "sms": "100/day",
                "type": "prepaid",
                "ott_included": [
                    "JioCinema Premium", "JioHotstar",
                    "Amazon Prime Video Mobile", "Netflix Mobile"
                ],
                "other_benefits": ["Jio Apps", "Jio Cloud 5GB"],
                "category": "long_validity_premium",
                "5g": True
            },
            {
                "id": "jio_unlimited_pg",
                "price": 399,
                "validity_days": 30,
                "data": "Unlimited 5G",
                "data_gb_per_day": 999,
                "calls": "Unlimited",
                "sms": "100/day",
                "type": "postpaid",
                "ott_included": ["JioCinema Premium", "JioHotstar"],
                "other_benefits": ["International Roaming", "Family Plan add-ons"],
                "category": "postpaid",
                "5g": True
            },
        ]
    },
    "airtel": {
        "name": "Airtel",
        "logo": "airtel",
        "color": "#EE0000",
        "plans": [
            {
                "id": "airtel_179",
                "price": 179,
                "validity_days": 28,
                "data": "1 GB/day",
                "data_gb_per_day": 1.0,
                "calls": "Unlimited",
                "sms": "100/day",
                "type": "prepaid",
                "ott_included": [],
                "other_benefits": ["Airtel Thanks rewards"],
                "category": "basic",
                "5g": False
            },
            {
                "id": "airtel_265",
                "price": 265,
                "validity_days": 28,
                "data": "1.5 GB/day",
                "data_gb_per_day": 1.5,
                "calls": "Unlimited",
                "sms": "100/day",
                "type": "prepaid",
                "ott_included": ["Amazon Prime Video Mobile"],
                "other_benefits": ["Airtel Thanks", "Free Hellotunes"],
                "category": "popular",
                "5g": False
            },
            {
                "id": "airtel_319",
                "price": 319,
                "validity_days": 28,
                "data": "2 GB/day",
                "data_gb_per_day": 2.0,
                "calls": "Unlimited",
                "sms": "100/day",
                "type": "prepaid",
                "ott_included": ["Amazon Prime Video Mobile"],
                "other_benefits": [
                    "Airtel Thanks", "Wynk Music 3 months",
                    "Free Hellotunes"
                ],
                "category": "popular",
                "5g": False
            },
            {
                "id": "airtel_449",
                "price": 449,
                "validity_days": 28,
                "data": "2.5 GB/day",
                "data_gb_per_day": 2.5,
                "calls": "Unlimited",
                "sms": "100/day",
                "type": "prepaid",
                "ott_included": [
                    "Amazon Prime Video Mobile",
                    "Disney+ Hotstar Mobile"
                ],
                "other_benefits": [
                    "Airtel Thanks Premium",
                    "Wynk Music", "Free Hellotunes"
                ],
                "category": "premium",
                "5g": True
            },
            {
                "id": "airtel_509",
                "price": 509,
                "validity_days": 28,
                "data": "3 GB/day",
                "data_gb_per_day": 3.0,
                "calls": "Unlimited",
                "sms": "100/day",
                "type": "prepaid",
                "ott_included": [
                    "Amazon Prime Video Mobile",
                    "Disney+ Hotstar Mobile",
                    "Airtel Xstream Premium"
                ],
                "other_benefits": [
                    "Airtel Thanks Premium",
                    "Wynk Music Premium"
                ],
                "category": "premium",
                "5g": True
            },
            {
                "id": "airtel_839",
                "price": 839,
                "validity_days": 84,
                "data": "2 GB/day",
                "data_gb_per_day": 2.0,
                "calls": "Unlimited",
                "sms": "100/day",
                "type": "prepaid",
                "ott_included": [
                    "Amazon Prime Video Mobile",
                    "Disney+ Hotstar Mobile"
                ],
                "other_benefits": ["Airtel Thanks Premium"],
                "category": "long_validity",
                "5g": True
            },
        ]
    },
    "vi": {
        "name": "Vi (Vodafone Idea)",
        "logo": "vi",
        "color": "#E31837",
        "plans": [
            {
                "id": "vi_179",
                "price": 179,
                "validity_days": 28,
                "data": "1 GB/day",
                "data_gb_per_day": 1.0,
                "calls": "Unlimited",
                "sms": "100/day",
                "type": "prepaid",
                "ott_included": [],
                "other_benefits": ["Vi Movies & TV"],
                "category": "basic",
                "5g": False
            },
            {
                "id": "vi_299",
                "price": 299,
                "validity_days": 28,
                "data": "2 GB/day",
                "data_gb_per_day": 2.0,
                "calls": "Unlimited",
                "sms": "100/day",
                "type": "prepaid",
                "ott_included": ["Disney+ Hotstar Mobile"],
                "other_benefits": [
                    "Vi Movies & TV",
                    "Weekend Data Rollover"
                ],
                "category": "popular",
                "5g": False
            },
            {
                "id": "vi_479",
                "price": 479,
                "validity_days": 28,
                "data": "3 GB/day",
                "data_gb_per_day": 3.0,
                "calls": "Unlimited",
                "sms": "100/day",
                "type": "prepaid",
                "ott_included": [
                    "Disney+ Hotstar Premium",
                    "Amazon Prime Video Mobile"
                ],
                "other_benefits": [
                    "Vi Movies & TV",
                    "Binge All Night",
                    "Weekend Data Rollover"
                ],
                "category": "premium",
                "5g": False
            },
        ]
    },
    "bsnl": {
        "name": "BSNL",
        "logo": "bsnl",
        "color": "#00529B",
        "plans": [
            {
                "id": "bsnl_107",
                "price": 107,
                "validity_days": 28,
                "data": "1 GB/day",
                "data_gb_per_day": 1.0,
                "calls": "Unlimited",
                "sms": "100/day",
                "type": "prepaid",
                "ott_included": [],
                "other_benefits": [],
                "category": "basic",
                "5g": False
            },
            {
                "id": "bsnl_197",
                "price": 197,
                "validity_days": 28,
                "data": "2 GB/day",
                "data_gb_per_day": 2.0,
                "calls": "Unlimited",
                "sms": "100/day",
                "type": "prepaid",
                "ott_included": [],
                "other_benefits": ["BSNL Tunes"],
                "category": "popular",
                "5g": False
            },
            {
                "id": "bsnl_247",
                "price": 247,
                "validity_days": 28,
                "data": "3 GB/day",
                "data_gb_per_day": 3.0,
                "calls": "Unlimited",
                "sms": "100/day",
                "type": "prepaid",
                "ott_included": [],
                "other_benefits": ["BSNL Tunes", "50 Paisa/min STD"],
                "category": "value",
                "5g": False
            },
        ]
    }
}


def get_all_plans(carrier: str = None) -> list:
    """Return all plans, optionally filtered by carrier."""
    if carrier:
        carrier_data = MOBILE_PLANS.get(carrier.lower())
        if not carrier_data:
            return []
        return [
            {**p, "carrier": carrier_data["name"], "carrier_key": carrier.lower()}
            for p in carrier_data["plans"]
        ]

    all_plans = []
    for key, carrier_data in MOBILE_PLANS.items():
        for plan in carrier_data["plans"]:
            all_plans.append({
                **plan,
                "carrier": carrier_data["name"],
                "carrier_key": key
            })
    return all_plans


def get_plan_by_id(plan_id: str) -> dict | None:
    """Look up a specific plan by its unique ID."""
    for key, carrier_data in MOBILE_PLANS.items():
        for plan in carrier_data["plans"]:
            if plan["id"] == plan_id:
                return {
                    **plan,
                    "carrier": carrier_data["name"],
                    "carrier_key": key
                }
    return None


def find_better_plans(
    current_price: float,
    current_carrier: str,
    current_data_gb_per_day: float,
    current_ott: list,
    user_streaming_subs: list,
    budget_flexibility: float = 1.3
) -> list:
    """
    AI-powered plan recommendation engine.

    Finds plans that offer better value than the user's current plan by:
    1. Checking all plans within budget_flexibility × current_price
    2. Scoring each plan: data value + bundled OTT savings + 5G bonus
    3. Ranking by score descending
    4. Highlighting plans that bundle subscriptions user already pays for

    Returns top 5 better plans with explanation of why they're better.
    """
    max_budget = current_price * budget_flexibility
    candidates = []
    all_plans = get_all_plans()

    # Calculate value score for current plan
    current_score = _score_plan({
        "price": current_price,
        "data_gb_per_day": current_data_gb_per_day,
        "ott_included": current_ott,
        "5g": False
    }, user_streaming_subs)

    for plan in all_plans:
        if plan["price"] > max_budget:
            continue

        score = _score_plan(plan, user_streaming_subs)
        if score <= current_score and plan["price"] >= current_price:
            continue  # Not better, skip

        # Calculate how much user saves by bundling OTT
        ott_savings = _calculate_ott_savings(
            plan.get("ott_included", []), user_streaming_subs
        )

        # Build reasons why this plan is better
        reasons = []
        if plan["data_gb_per_day"] > current_data_gb_per_day:
            extra = plan["data_gb_per_day"] - current_data_gb_per_day
            reasons.append(f"+{extra:.1f} GB/day more data")
        if ott_savings > 0:
            reasons.append(f"Saves ₹{ott_savings:.0f}/mo on streaming")
        if plan.get("5g") and not current_price > 400:
            reasons.append("5G included")
        new_ott = [o for o in plan.get("ott_included", []) if o not in current_ott]
        if new_ott:
            reasons.append(f"Adds: {', '.join(new_ott[:2])}")

        if not reasons and plan["price"] < current_price:
            reasons.append(f"Saves ₹{current_price - plan['price']:.0f}/mo")

        total_cost_with_savings = plan["price"] - ott_savings
        value_vs_current = (
            ((score - current_score) / max(current_score, 1)) * 100
        )

        candidates.append({
            **plan,
            "score": score,
            "ott_savings_per_month": ott_savings,
            "effective_price": max(0, total_cost_with_savings),
            "value_improvement_pct": round(value_vs_current, 1),
            "reasons": reasons,
            "is_same_carrier": (
                plan.get("carrier_key", "").lower() == current_carrier.lower()
            )
        })

    # Sort by score descending, then effective price ascending
    candidates.sort(key=lambda x: (-x["score"], x["effective_price"]))
    return candidates[:5]


def _score_plan(plan: dict, user_streaming_subs: list) -> float:
    """Score a plan based on data, OTT bundling, and 5G."""
    score = 0.0

    # Data score: 10 points per GB/day
    score += plan.get("data_gb_per_day", 0) * 10

    # OTT score: 15 points per bundled service user already pays for
    bundled_ott = plan.get("ott_included", [])
    for ott in bundled_ott:
        for sub in user_streaming_subs:
            if sub.lower() in ott.lower() or ott.lower() in sub.lower():
                score += 15
                break

    # 5G bonus
    if plan.get("5g"):
        score += 5

    # Value score: points per rupee (efficiency bonus)
    price = plan.get("price", 999)
    if price > 0:
        score += (score / price) * 20

    return score


def _calculate_ott_savings(bundled_ott: list, user_subs: list) -> float:
    """Calculate how much a user saves by having OTT bundled in a plan."""
    OTT_PRICES = {
        "amazon prime": 179,
        "amazon prime video": 179,
        "amazon prime video mobile": 179,
        "netflix": 149,
        "netflix mobile": 149,
        "disney+ hotstar": 149,
        "disney+ hotstar mobile": 149,
        "disney+ hotstar premium": 299,
        "jiohotstar": 149,
        "sony liv": 399,
        "zee5": 99,
        "youtube premium": 189,
        "jiocinema premium": 29,
        "jiocinema": 29,
        "airtel xstream premium": 149,
    }

    savings = 0.0
    matched_subs = set()

    for ott in bundled_ott:
        ott_lower = ott.lower()
        for sub_name in user_subs:
            sub_lower = sub_name.lower()
            if sub_lower in matched_subs:
                continue
            if sub_lower in ott_lower or ott_lower in sub_lower:
                # Find the price for this OTT
                for k, v in OTT_PRICES.items():
                    if k in ott_lower:
                        savings += v
                        matched_subs.add(sub_lower)
                        break
                break

    return savings
