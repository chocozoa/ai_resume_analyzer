from fastapi import APIRouter, UploadFile, File, Form
from app.schemas import ProcessRequest, ProcessResponse, RetryRequest
from app.services.resume_analyzer import ResumeAnalyzer
from app.services.web_scraper import WebScraper
import asyncio, re

router = APIRouter()

resume_analyzer = ResumeAnalyzer()
web_scraper = WebScraper()


@router.post("/analyze", response_model=ProcessResponse)
async def process_passed_and_my_resume(
    passedUrl: str = Form(...), myResumeFile: UploadFile = File(...)
):
    # passed_url로 합격 자소서 크롤링
    passed_resume = await web_scraper.get_content_for_passed_resume(passedUrl)

    # 내 자소서 파일(txt) 읽기
    my_resume_content = await myResumeFile.read()
    my_resume = my_resume_content.decode("utf-8")

    # 자소서 문항 분리
    passed_question_list_task = resume_analyzer.extract_question_list_from_resume(
        passed_resume
    )
    my_question_list_task = resume_analyzer.extract_question_list_from_resume(my_resume)

    passed_question_list, my_question_list = await asyncio.gather(
        passed_question_list_task, my_question_list_task
    )

    # 합격 자소서 질문 의도 파악
    passed_question_list_with_purpose = await resume_analyzer.get_question_purposes(
        passed_question_list
    )

    print("합격자소서 질문의도 분석 완료", passed_question_list_with_purpose)

    # 내 자소서 질문 의도 파악
    my_question_list_with_purpose = await resume_analyzer.get_my_question_purposes(
        my_question_list, passed_question_list_with_purpose
    )
    print("내 자소서 질문의도 분석 완료", my_question_list_with_purpose)

    # 각 질문에 대해 한 줄 답변 만들기
    my_question_list_with_one_line_answer = await resume_analyzer.get_one_line_answer(
        my_question_list_with_purpose
    )

    print(
        "내 자소서 질문에 대한 답을 한 줄로 만들기 완료",
        my_question_list_with_one_line_answer,
    )

    # 한 줄 답변 바탕으로 설득력 있는 문장 구조 만들기
    my_question_list_with_structure = await resume_analyzer.get_structure(
        my_question_list_with_one_line_answer
    )

    print(
        "내 자소서 질문에 대한 답의 설득력 있는 문장 구조 만들기 완료",
        my_question_list_with_structure,
    )

    # 구조에 맞춰 내용 매칭
    my_question_list_with_matched_activity = await resume_analyzer.match_activity(
        my_question_list_with_structure
    )

    print(
        "내용 매칭 시키기",
        my_question_list_with_matched_activity,
    )

    # 실제 글 작성
    rewrited_my_resume = await resume_analyzer.get_rewrited_resume(
        my_question_list_with_matched_activity
    )

    print("실제 글 생성완료", rewrited_my_resume)

    # 합격 자소서의 표현 스타일을 내 자소서에 적용
    styled_my_resume = await resume_analyzer.apply_style_to_my_answer_list(
        rewrited_my_resume, passed_question_list
    )

    print("합격 자소서의 표현 스타일을 내 자소서에 적용 완료", styled_my_resume)

    styled_my_resume = convert_keys_to_camel(styled_my_resume)
    passed_question_list = convert_keys_to_camel(passed_question_list)

    return {"result": styled_my_resume, "passedAnswer": passed_question_list}


@router.post("/retry", response_model=ProcessResponse)
async def retry_rewrite(myAnswer: str = Form(...), passedAnswer: str = Form(...)):
    resume_analyzer = ResumeAnalyzer()

    # fix_my_resume를 통해 기존 답변 재구성
    result = await resume_analyzer.fix_my_resume(myAnswer, passedAnswer)

    return {"result": convert_keys_to_camel(result)}


def snake_to_camel(snake_str):
    components = snake_str.split("_")
    return components[0] + "".join(x.title() for x in components[1:])


def convert_keys_to_camel(obj):
    if isinstance(obj, list):
        return [convert_keys_to_camel(item) for item in obj]
    elif isinstance(obj, dict):
        new_obj = {}
        for key, value in obj.items():
            new_key = snake_to_camel(key)
            new_obj[new_key] = convert_keys_to_camel(value)
        return new_obj
    else:
        return obj
