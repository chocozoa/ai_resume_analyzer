from pydantic import BaseModel
from typing import Any, Dict


class ProcessRequest(BaseModel):
    passed_url: str
    my_url: str


class RetryRequest(BaseModel):
    my_answer: Dict[str, Any]
    passed_answer: str


class ProcessResponse(BaseModel):
    result: Any
    passedAnswer: Any
