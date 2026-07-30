from __future__ import annotations

from functools import lru_cache
import re

import dns.resolver


EMAIL_REGEX = re.compile(
    r"^[^@\s]+@[^@\s]+\.[^@\s]+$"
)


def is_valid_email_format(email: str) -> bool:
    return bool(EMAIL_REGEX.match(email.strip()))


@lru_cache(maxsize=512)
def domain_has_mx_record(domain: str) -> bool:
    try:
        answers = dns.resolver.resolve(domain, "MX")
        return len(list(answers)) > 0
    except Exception:
        return False


def is_internet_reachable_email(email: str) -> bool:
    """
    Best-effort check that the email domain is configured to receive mail.

    This does not prove the mailbox exists.
    """
    email = email.strip().lower()

    if not is_valid_email_format(email):
        return False

    domain = email.split("@", 1)[1]
    return domain_has_mx_record(domain)
