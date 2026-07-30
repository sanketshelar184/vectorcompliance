from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session

from app.db.database import get_db
from app.schemas.auth import UserRegister
from app.services.auth_service import create_user
from app.services.auth_service import update_user_profile
from app.schemas.auth import LoginRequest
from app.services.auth_service import login_user
from app.core.jwt import create_access_token
from app.schemas.auth import UserProfile
from app.schemas.auth import UserProfileUpdate
from app.dependencies.auth import get_current_user
from app.models.user import User
from app.services.auth_service import set_owner_status_from_env
from app.schemas.auth import ForgotPasswordRequest, ResetPasswordRequest
from app.services.auth_service import (
    get_user_by_email,
    reset_password_from_token,
    send_email_verification_email,
    send_password_reset_email,
    set_email_verification_token,
    set_password_reset_token,
    verify_email_token,
)

router = APIRouter(prefix="/auth", tags=["Authentication"])


@router.post("/register")
def register(user: UserRegister, db: Session = Depends(get_db)):
    created = create_user(
        db,
        user.full_name,
        user.email,
        user.password,
        user.plan_tier or "free",
    )

    if created is None:
        raise HTTPException(
            status_code=400,
            detail="Email already registered"
        )

    token = set_email_verification_token(db, created)
    send_email_verification_email(created, token)

    return {
        "message": "User created successfully. Please check your email to verify your account.",
        "user_id": created.id,
    }
@router.post("/login")
def login(
    request: LoginRequest,
    db: Session = Depends(get_db),
):
    user = login_user(
        db,
        request.email,
        request.password,
    )

    if not user:
        raise HTTPException(
            status_code=401,
            detail="Invalid credentials",
        )

    token = create_access_token(
        {
            "sub": user.email,
            "plan_tier": user.plan_tier,
            "account_role": user.account_role,
            "is_owner": user.is_owner,
        }
    )

    return {
        "access_token": token,
        "token_type": "bearer",
    }


@router.post("/forgot-password")
def forgot_password(
    request: ForgotPasswordRequest,
    db: Session = Depends(get_db),
):
    user = get_user_by_email(db, request.email)

    if user is None:
        return {
            "message": "If an account exists for that email, a reset link has been sent."
        }

    token = set_password_reset_token(db, user)
    send_password_reset_email(user, token)

    return {
        "message": "If an account exists for that email, a reset link has been sent."
    }


@router.post("/reset-password")
def reset_password(
    request: ResetPasswordRequest,
    db: Session = Depends(get_db),
):
    user = reset_password_from_token(
        db,
        request.token,
        request.new_password,
    )

    if user is None:
        raise HTTPException(
            status_code=400,
            detail="Invalid or expired reset link",
        )

    return {
        "message": "Password updated successfully."
    }


@router.get("/verify-email")
def verify_email(
    token: str,
    db: Session = Depends(get_db),
):
    user = verify_email_token(db, token)

    if user is None:
        raise HTTPException(
            status_code=400,
            detail="Invalid or expired verification link",
        )

    return {
        "message": "Email verified successfully."
    }


@router.get("/me", response_model=UserProfile)
def me(
    current_user=Depends(get_current_user),
):
    return {
        "id": current_user.id,
        "full_name": current_user.full_name,
        "email": current_user.email,
        "plan_tier": current_user.plan_tier,
        "account_role": current_user.account_role,
        "is_owner": current_user.is_owner,
    }


@router.put("/me", response_model=UserProfile)
def update_me(
    payload: UserProfileUpdate,
    db: Session = Depends(get_db),
    current_user=Depends(get_current_user),
):
    updated = update_user_profile(
        db=db,
        current_user=current_user,
        full_name=payload.full_name,
    )
    updated = set_owner_status_from_env(db, updated)

    return {
        "id": updated.id,
        "full_name": updated.full_name,
        "email": updated.email,
        "plan_tier": updated.plan_tier,
        "account_role": updated.account_role,
        "is_owner": updated.is_owner,
    }
