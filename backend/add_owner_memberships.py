from app.db.database import SessionLocal
from app.models.company import Company
from app.models.company_member import CompanyMember


def main():
    db = SessionLocal()
    created = 0

    try:
        companies = db.query(Company).all()

        for company in companies:
            existing = (
                db.query(CompanyMember)
                .filter(
                    CompanyMember.company_id
                    == company.id,
                    CompanyMember.user_id
                    == company.owner_id,
                )
                .first()
            )

            if existing:
                continue

            db.add(
                CompanyMember(
                    company_id=company.id,
                    user_id=company.owner_id,
                    role="OWNER",
                    status="ACTIVE",
                )
            )

            created += 1

        db.commit()

        print(
            f"Created {created} owner memberships"
        )

    except Exception as error:
        db.rollback()
        print("Migration failed:", repr(error))
        raise

    finally:
        db.close()


if __name__ == "__main__":
    main()