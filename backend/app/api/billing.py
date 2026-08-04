from fastapi import APIRouter, Depends, HTTPException
from pydantic import BaseModel
from sqlalchemy.orm import Session
from datetime import datetime, timezone
from urllib import request as urllib_request
from urllib.error import HTTPError, URLError
import base64
import hashlib
import hmac
import json

from app.db.database import get_db
from app.dependencies.auth import get_current_user
from app.models.user import User
from app.services.plan_service import get_plan_limits
from app.core.config import (
    RAZORPAY_CURRENCY,
    RAZORPAY_KEY_ID,
    RAZORPAY_KEY_SECRET,
)

router = APIRouter(prefix="/billing", tags=["Billing"])


class PlanUpdate(BaseModel):
    plan_tier: str


class RazorpayOrderRequest(BaseModel):
    plan_tier: str


class RazorpayVerifyRequest(BaseModel):
    plan_tier: str
    razorpay_order_id: str
    razorpay_payment_id: str
    razorpay_signature: str


PLAN_PRICES_MINOR_UNITS = {
    "INR": {
        "free": 0,
        "starter": 263000,
        "pro": 716500,
        "enterprise": 0,
    },
    "USD": {
        "free": 0,
        "starter": 2900,
        "pro": 7900,
        "enterprise": 0,
    },
}


def _read_http_error_detail(exc: HTTPError) -> str:
    try:
        payload = exc.read().decode("utf-8")
    except Exception:
        payload = ""

    if not payload:
        return str(exc)

    try:
        data = json.loads(payload)
    except json.JSONDecodeError:
        return payload

    if isinstance(data, dict):
        error_payload = data.get("error")

        if isinstance(error_payload, dict):
            detail = (
                error_payload.get("description")
                or error_payload.get("reason")
                or error_payload.get("code")
            )
        else:
            detail = error_payload or data.get("detail") or data.get("message")

        if detail:
            return str(detail)

    return payload


@router.get("/plan")
def get_plan(
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    return {
        "plan_tier": current_user.plan_tier,
        "limits": get_plan_limits(current_user.plan_tier),
    }


@router.put("/plan")
def update_plan(
    payload: PlanUpdate,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    allowed = {"free", "starter", "pro", "enterprise"}

    if payload.plan_tier not in allowed:
        raise HTTPException(
            status_code=400,
            detail="Invalid plan tier",
        )

    current_user.plan_tier = payload.plan_tier
    db.commit()
    db.refresh(current_user)
    return {
        "plan_tier": current_user.plan_tier,
        "limits": get_plan_limits(current_user.plan_tier),
    }


@router.post("/razorpay/order")
def create_razorpay_order(
    payload: RazorpayOrderRequest,
    current_user: User = Depends(get_current_user),
):
    if not RAZORPAY_KEY_ID or not RAZORPAY_KEY_SECRET:
        raise HTTPException(status_code=500, detail="Razorpay is not configured")

    prices = PLAN_PRICES_MINOR_UNITS.get(RAZORPAY_CURRENCY)
    if prices is None:
        raise HTTPException(
            status_code=500,
            detail=f"Unsupported Razorpay currency: {RAZORPAY_CURRENCY}",
        )

    amount = prices.get(payload.plan_tier)
    if amount is None:
        raise HTTPException(status_code=400, detail="Invalid plan tier")

    if amount <= 0:
        raise HTTPException(status_code=400, detail="This plan does not require payment")

    body = json.dumps({
        "amount": amount,
        "currency": RAZORPAY_CURRENCY,
        "receipt": f"plan-{current_user.id}-{payload.plan_tier}-{int(datetime.now(timezone.utc).timestamp())}",
        "notes": {
            "user_id": str(current_user.id),
            "email": current_user.email,
            "plan_tier": payload.plan_tier,
        },
    }).encode("utf-8")

    credentials = f"{RAZORPAY_KEY_ID}:{RAZORPAY_KEY_SECRET}".encode("utf-8")
    auth_header = base64.b64encode(credentials).decode("utf-8")
    req = urllib_request.Request(
        "https://api.razorpay.com/v1/orders",
        data=body,
        headers={
            "Content-Type": "application/json",
            "Authorization": f"Basic {auth_header}",
        },
        method="POST",
    )

    try:
        with urllib_request.urlopen(req, timeout=30) as response:
            data = json.loads(response.read().decode("utf-8"))
            return {
                "order_id": data["id"],
                "amount": data["amount"],
                "currency": data["currency"],
                "key_id": RAZORPAY_KEY_ID,
            }
    except (HTTPError, URLError) as exc:
        if isinstance(exc, HTTPError):
            detail = _read_http_error_detail(exc)

            if exc.code != 401:
                raise HTTPException(
                    status_code=502,
                    detail=f"Razorpay order creation failed: {detail}",
                ) from exc

            raise HTTPException(
                status_code=502,
                detail=(
                    "Razorpay authentication failed. "
                    "Check RAZORPAY_KEY_ID and RAZORPAY_KEY_SECRET. "
                    f"Upstream response: {detail}"
                ),
            ) from exc

        raise HTTPException(
            status_code=502,
            detail=f"Razorpay order creation failed: {exc}",
        ) from exc


@router.post("/razorpay/verify")
def verify_razorpay_payment(
    payload: RazorpayVerifyRequest,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    if not RAZORPAY_KEY_SECRET:
        raise HTTPException(status_code=500, detail="Razorpay is not configured")

    expected = hmac.new(
        RAZORPAY_KEY_SECRET.encode("utf-8"),
        f"{payload.razorpay_order_id}|{payload.razorpay_payment_id}".encode("utf-8"),
        hashlib.sha256,
    ).hexdigest()

    if expected != payload.razorpay_signature:
        raise HTTPException(status_code=400, detail="Invalid payment signature")

    allowed = {"free", "starter", "pro", "enterprise"}
    if payload.plan_tier not in allowed:
        raise HTTPException(status_code=400, detail="Invalid plan tier")

    current_user.plan_tier = payload.plan_tier
    db.commit()
    db.refresh(current_user)

    return {
        "plan_tier": current_user.plan_tier,
        "limits": get_plan_limits(current_user.plan_tier),
    }
