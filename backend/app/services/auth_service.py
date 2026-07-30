from datetime import datetime, timedelta, timezone

from sqlalchemy.orm import Session
import secrets

from app.models.user import User
from app.models.team_invite import TeamInvite
from app.core.security import hash_password
from app.core.security import verify_password
from app.core.jwt import create_access_token, SECRET_KEY, ALGORITHM
from jose import jwt
from app.core.config import OWNER_EMAILS, OWNER_EMAIL
from app.core.config import FRONTEND_URL
from app.services.brevo_email_service import send_brevo_email


def login_user(
    db: Session,
    email: str,
    password: str,
):
    normalized_email = email.strip().lower()

    user = (
        db.query(User)
        .filter(User.email == normalized_email)
        .first()
    )

    if not user:
        return None

    if not verify_password(
        password,
        user.hashed_password,
    ):
        return None

    # Email verification is temporarily disabled.
    # if not user.email_verified:
    #     raise PermissionError("Email is not verified.")

    return user


def create_user(
    db: Session,
    full_name: str,
    email: str,
    password: str,
    plan_tier: str = "free",
):
    normalized_email = email.strip().lower()

    existing = (
        db.query(User)
        .filter(User.email == normalized_email)
        .first()
    )

    if existing:
        return None

    user = User(
        full_name=full_name,
        email=normalized_email,
        hashed_password=hash_password(password),
        plan_tier=plan_tier,
        account_role="OWNER" if normalized_email == OWNER_EMAIL else "USER",
        is_owner=normalized_email == OWNER_EMAIL,
        email_verified=False,
    )

    db.add(user)
    db.commit()
    db.refresh(user)

    return user


def get_user_by_email(
    db: Session,
    email: str,
):
    normalized_email = email.strip().lower()

    return (
        db.query(User)
        .filter(User.email == normalized_email)
        .first()
    )


def update_pending_user_signup(
    db: Session,
    user: User,
    full_name: str,
    password: str,
    plan_tier: str | None = None,
):
    user.full_name = full_name.strip() or user.full_name
    user.hashed_password = hash_password(password)
    user.email_verified = False

    if plan_tier:
        user.plan_tier = plan_tier

    user.email_verification_token = None
    user.email_verification_token_expires_at = None

    db.commit()
    db.refresh(user)

    return user


def set_email_verification_token(
    db: Session,
    user: User,
):
    expires_at = datetime.now(timezone.utc) + timedelta(hours=24)
    token = create_access_token(
        {
            "sub": user.email,
            "purpose": "email_verification",
        },
        expires_delta=timedelta(hours=24),
    )

    user.email_verification_token = token
    user.email_verification_token_expires_at = expires_at
    db.commit()
    db.refresh(user)
    return token


def send_email_verification_email(
    user: User,
    token: str,
) -> None:
    verification_link = f"{FRONTEND_URL}/verify-email?token={token}"
    subject = "Verify your Vector Compliance AI email"
    html_content = (
        f"<p>Hello {user.full_name},</p>"
        f"<p>Verify your email address to activate your account.</p>"
        f"<p><a href=\"{verification_link}\">Verify email</a></p>"
        f"<p>This link expires in 24 hours. If you did not sign up, you can ignore this email.</p>"
    )
    text_content = (
        f"Hello {user.full_name},\n\n"
        f"Verify your email address to activate your account.\n\n"
        f"Verify email: {verification_link}\n\n"
        f"This link expires in 24 hours. If you did not sign up, you can ignore this email."
    )
    send_brevo_email(
        to_email=user.email,
        to_name=user.full_name,
        subject=subject,
        html_content=html_content,
        text_content=text_content,
    )


def set_password_reset_token(
    db: Session,
    user: User,
):
    expires_at = datetime.now(timezone.utc) + timedelta(hours=1)
    token = create_access_token(
        {
            "sub": user.email,
            "purpose": "password_reset",
        },
        expires_delta=timedelta(hours=1),
    )

    user.password_reset_token = token
    user.password_reset_token_expires_at = expires_at
    db.commit()
    db.refresh(user)
    return token


def send_password_reset_email(
    user: User,
    token: str,
) -> None:
    reset_link = f"{FRONTEND_URL}/reset-password?token={token}"
    subject = "Reset your Vector Compliance AI password"
    html_content = (
        f"<p>Hello {user.full_name},</p>"
        f"<p>We received a request to reset your password.</p>"
        f"<p><a href=\"{reset_link}\">Reset your password</a></p>"
        f"<p>This link expires in 1 hour. If you did not request it, you can ignore this email.</p>"
    )
    text_content = (
        f"Hello {user.full_name},\n\n"
        f"Reset your password: {reset_link}\n\n"
        f"This link expires in 1 hour. If you did not request it, you can ignore this email."
    )
    send_brevo_email(
        to_email=user.email,
        to_name=user.full_name,
        subject=subject,
        html_content=html_content,
        text_content=text_content,
    )


def verify_email_token(
    db: Session,
    token: str,
):
    try:
        payload = jwt.decode(
            token,
            SECRET_KEY,
            algorithms=[ALGORITHM],
        )
    except Exception:
        return None

    if payload.get("purpose") != "email_verification":
        return None

    email = payload.get("sub")
    if not email:
        return None

    user = (
        db.query(User)
        .filter(
            User.email == email.strip().lower(),
            User.email_verification_token == token,
        )
        .first()
    )

    if not user:
        return None

    if (
        user.email_verification_token_expires_at
        and user.email_verification_token_expires_at < datetime.now(timezone.utc)
    ):
        return None

    user.email_verified = True
    user.email_verification_token = None
    user.email_verification_token_expires_at = None
    db.commit()
    db.refresh(user)
    return user


def reset_password_from_token(
    db: Session,
    token: str,
    new_password: str,
):
    try:
        payload = jwt.decode(
            token,
            SECRET_KEY,
            algorithms=[ALGORITHM],
        )
    except Exception:
        return None

    if payload.get("purpose") != "password_reset":
        return None

    email = payload.get("sub")
    if not email:
        return None

    user = (
        db.query(User)
        .filter(
            User.email == email.strip().lower(),
            User.password_reset_token == token,
        )
        .first()
    )

    if not user:
        return None

    if (
        user.password_reset_token_expires_at
        and user.password_reset_token_expires_at < datetime.now(timezone.utc)
    ):
        return None

    user.hashed_password = hash_password(new_password)
    user.password_reset_token = None
    user.password_reset_token_expires_at = None
    db.commit()
    db.refresh(user)
    return user


def update_user_profile(
    db: Session,
    current_user: User,
    full_name: str,
):
    current_user.full_name = full_name.strip() or current_user.full_name

    db.commit()
    db.refresh(current_user)

    return current_user


def require_owner_user(user: User) -> None:
    if user.email.strip().lower() != OWNER_EMAIL:
        raise PermissionError("Owner access required.")

    if not user.is_owner and user.account_role != "OWNER":
        raise PermissionError("Owner access required.")


def set_owner_status_from_env(db: Session, user: User) -> User:
    if user.email.strip().lower() == OWNER_EMAIL:
        user.account_role = "OWNER"
        user.is_owner = True
        db.commit()
        db.refresh(user)
    return user


def create_team_invite(
    db: Session,
    inviter: User,
    email: str,
    role: str,
) -> TeamInvite:
    require_owner_user(inviter)

    token = secrets.token_urlsafe(32)
    invite = TeamInvite(
        email=email.strip().lower(),
        role=role.upper(),
        token=token,
        status="PENDING",
        invited_by=inviter.id,
        expires_at=datetime.now(timezone.utc) + timedelta(days=7),
    )
    db.add(invite)
    db.commit()
    db.refresh(invite)
    return invite


def list_team_invites(db: Session):
    return (
        db.query(TeamInvite)
        .order_by(TeamInvite.created_at.desc())
        .all()
    )


def accept_team_invite(
    db: Session,
    token: str,
    user: User,
) -> TeamInvite | None:
    invite = (
        db.query(TeamInvite)
        .filter(
            TeamInvite.token == token,
            TeamInvite.status == "PENDING",
        )
        .first()
    )

    if invite is None:
        return None

    if invite.expires_at < datetime.now(timezone.utc):
        invite.status = "REVOKED"
        db.commit()
        return None

    invite.status = "ACCEPTED"
    invite.accepted_by = user.id
    invite.accepted_at = datetime.now(timezone.utc)
    user.account_role = invite.role
    db.commit()
    db.refresh(invite)
    db.refresh(user)
    return invite
