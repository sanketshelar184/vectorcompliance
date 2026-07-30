from fastapi import APIRouter, Depends
from sqlalchemy.orm import Session

from app.db.database import get_db
from app.schemas.framework import (
    FrameworkCreate,
    FrameworkUpdate,
    FrameworkResponse,
)
from app.schemas.control import (
    ControlCreate,
    ControlResponse,
)

from app.services.framework_service import (
    get_framework_controls,
    create_control,
)
from app.services.framework_service import (
    get_frameworks,
    get_framework,
    create_framework,
    update_framework,
    deactivate_framework,
)

router = APIRouter(
    prefix="/frameworks",
    tags=["Frameworks"],
)


@router.get(
    "",
    response_model=list[FrameworkResponse],
)
def list_frameworks(
    db: Session = Depends(get_db),
):
    return get_frameworks(db)


@router.get(
    "/{framework_id}",
    response_model=FrameworkResponse,
)
def framework_details(
    framework_id: int,
    db: Session = Depends(get_db),
):
    return get_framework(
        db,
        framework_id,
    )


@router.post(
    "",
    response_model=FrameworkResponse,
    status_code=201,
)
def create_new_framework(
    framework: FrameworkCreate,
    db: Session = Depends(get_db),
):
    return create_framework(
        db,
        framework,
    )


@router.put(
    "/{framework_id}",
    response_model=FrameworkResponse,
)
def edit_framework(
    framework_id: int,
    data: FrameworkUpdate,
    db: Session = Depends(get_db),
):
    return update_framework(
        db,
        framework_id,
        data,
    )


@router.delete(
    "/{framework_id}",
    response_model=FrameworkResponse,
)
def delete_framework(
    framework_id: int,
    db: Session = Depends(get_db),
):
    return deactivate_framework(
        db,
        framework_id,
    )
    
@router.get(
    "/{framework_id}/controls",
    response_model=list[ControlResponse],
)
def list_controls(
    framework_id: int,
    db: Session = Depends(get_db),
):
    return get_framework_controls(
        db,
        framework_id,
    )


@router.post(
    "/{framework_id}/controls",
    response_model=ControlResponse,
)
def create_new_control(
    framework_id: int,
    control: ControlCreate,
    db: Session = Depends(get_db),
):
    return create_control(
        db,
        framework_id,
        control,
    )    