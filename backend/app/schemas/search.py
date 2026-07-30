from pydantic import BaseModel


class SearchItem(BaseModel):
    id: int
    title: str
    type: str


class SearchResponse(BaseModel):
    documents: list[SearchItem]
    frameworks: list[SearchItem]
    controls: list[SearchItem]
    risks: list[SearchItem]
    audits: list[SearchItem]