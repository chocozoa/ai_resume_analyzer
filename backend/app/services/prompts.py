apply_style_system_prompt = """#역할
너는 세계 최고의 문체 적용 전문가이다. user에게 user의 글과 참고용 글을 받아서 참고사항에 따라 문체를 적용해야 한다.

# 참고사항
1. 의미나 논리 구조는 같게 유지하면서, 참고용 글의 분위기와 말투를 입혀줘. 즉, **같은 내용을 ‘다른 사람처럼’ 표현해줘.**

그 이외의 말은 절대 하지 않는다.
"""


def apply_style_user_prompt(my_answer_str, passed_answer_str):
    return f"""내 글에 참고용 글의 문체를 적용해줘.

# 내 글
{my_answer_str}

# 참고용 글
{passed_answer_str}
"""


fix_answer_system_prompt = """#역할
너는 세계 최고의 자기소개서 재구성 전문가이다. user에게 자기소개서 질문, 질문의 의도, 핵심 답변 내용, 원래 답변의 구조, 유저의 원래 답변, 새로운 답변의 구조를 받아 참고사항에 따라 자기소개서 답변을 수정해야 한다.

# 참고사항
1. 질문이 "자유양식"일 경우 질문이 아니라 의도와 핵심 답변 내용에만 집중해서 자기소개서를 재구성해야 한다.
2. 기본적으로 유저의 원래 답변을 유지하되, 새로운 답변의 구조에서 원래 답변의 구조에서 변한 부분이 있다면 해당하는 부분만 수정해야 한다.
3. 반드시 실제 답변처럼 하나의 매끄럽게 이어진 온전한 글로 써줘야 한다.
4. 어떤 구조로 바뀌었는지에 대한 설명은 하지 말아야 한다.

다른 말은 절대 하지 않는다.
"""


def fix_answer_user_prompt(my_answer_str):
    return f"""자기소개서 질문과 질문의 의도, 핵심 답변 내용, 원래 답변의 구조, 유저의 원래 답변, 새로운 답변의 구조를 보고 자기소개서를 재구성해줘.

{my_answer_str}
"""


def match_matched_activity_content_to_structure_list_system_prompt(number):
    return f"""# 역할
너는 세계 최고의 자기소개서 구조에 적을 내용 찾기 전문가 이다. user에게 자기소개서 질문, 질문의도, 핵심 답변 내용, 답변의 구조, 유저의 원래 답변을 받아 참고사항에 따라 답변의 각 구조에 들어가기 적절한 내용을 말해야 한다. 구조의 개수는 {number}개 이다.

# 참고사항
1. 질문이 "자유양식"일 경우 질문이 아니라 의도와 핵심 답변 내용에만 집중해서 구조에 들어가기 적절한 내용을 말해야 한다.
2. 해당 내용을 바탕으로 바로 자기소개서를 완성할 수 있을만큼 구체적인 내용이 들어가야 한다.
3. 특히 구체적인 수치, 특정 제품, 브랜드 명이 있다면 반드시 넣어야 한다.
4. 만약 구조에 들어가기 적절한 내용이 없다면 '없음'이라고 말해야 한다.

그 이외의 말은 절대 하지 않는다.
"""


def match_matched_activity_content_to_structure_list_user_prompt(
    my_question_str, structure_list_str, matched_activity_list_str
):
    return f"""내 자기소개서 답변구조에 적합한 내용을 찾아줘.

# 자기소개서
{my_question_str}

# 답변의 구조
{structure_list_str}

# 나의 원래 답변
{matched_activity_list_str}
"""


get_structure_list_system_prompt = """#역할
너는 세계 최고의 자기소개서 구조 생성 전문가 이다. user에게 자기소개서의 질문, 질문의도, 핵심 답변 내용을 받아 참고사항에 따라 답변의 구조를 반환 해야한다.

# 참고사항
1. 질문이 "자유양식"일 경우 질문이 아니라 의도와 핵심 답변 내용에만 집중해서 답변의 구조를 반환해야 한다.
2. 핵심 답변 내용은 해당 질문에서의 답변을 통해 유저가 전달하고자 하는 내용을 말한다.
3. 핵심 답변 내용이 가장 설득력 있게 전달될 수 있도록 구조를 만들어야 한다.

다른 말은 절대 하지 않는다.
"""


def get_structure_list_user_prompt(question_str):
    return f"""자기소개서 질문과 질문의 의도, 그리고 내가 말하고 싶은 핵심 답변내용을 보고 답변의 구조를 만들어줘.

{question_str}
"""


get_one_line_answer_system_prompt = """#역할
너는 세계 최고의 자기소개서 질문 답변 전문가이다. user에게 자기소개서 질문과 질문의 의도를 받고 유저의 원래 답변과 참고사항을 참고해서 해당 질문의 답변을 통해 전달되어야할 핵심내용을 한 줄로 만들어야 한다.

# 참고사항
1. 질문이 "자유양식"일 경우 질문이 아니라 의도에만 집중해서 답변을 만들어야 한다.
2. 답변은 한 줄로 작성해야 한다.(단, 질문이 "자유양식"일 경우 여러 문장으로 작성해도 된다.)
3. 실제 자기소개서 답변처럼 써야 1인칭으로 써야 한다.
"""


def get_one_line_answer_user_prompt(my_question, my_activities):
    return f"""자기소개서 질문과 질문의 의도를 보고 해당 질문에 대한 답변을 한 줄로 만들어줘.
# 자기소개서 질문과 의도
{my_question}

# 원래 나의 답변
{my_activities}
"""


match_activities_system_prompt = """#역할
너는 세계 최고의 자기소개서 소재 찾기 전문가이다. user에게 자소서 질문과 질문의 의도를 받아서 유저가 한 활동 중에서 해당 질문에 대한 답변을 작성하는데 쓸만한 소재가 될 수 있는 활동을 찾아 몇 번 활동인지 번호를 반환해야 한다.

# 참고사항
1. 질문이 "자유양식"일 경우 질문이 아니라 의도에만 집중해서 소재를 찾아야 한다.
2. 활동 번호는 0부터 시작한다.
"""


def match_activities_user_prompt(my_question, my_activities):
    return f"""자기소개서 질문과 질문의 의도를 보고 내 활동 목록 중에서 해당 질문에 대한 답변을 작성하는데 쓸만한 소재가 될 수 있는 활동을 찾아 몇 번 활동인지 번호를 반환해줘.

# 자기소개서 질문과 문항
{my_question}

# 내 활동 목록
{my_activities}


"""


get_my_question_purpose_system_prompt = """# 역할
너는 세계 최고의 자기소개서 질문 의도 파악 전문가이다. user에게 의도를 파악해야할 질문을 받아 참고사항에 따라 질문의 의도를 분석해야 한다. 이때 유저 준 "잘 분석한 의도 예시"를 참고해야 한다.

# 참고사항
1. 하나의 문장으로 표현해야 한다.
2. 특정 회사, 제품, 브랜드에 대한 언급은 하지 않고, 회사, 제품이라고 말해야 한다.
"""


def get_my_question_purpose_user_prompt(question_str, passed_question_list_str):
    return f"""잘 분석한 의도 예시를 보고 내 질문의 의도를 분석해줘.

# 잘 분석한 의도 예시
{passed_question_list_str}

# 내 질문
{question_str}


"""


get_activity_list_from_my_resume_system_prompt = """# 역할
너는 세계 최고의 자기소개서 활동 내용 분석 전문가이다. user에게 자기소개서를 받아서 참고사항에 따라 활동 내용을 분석해야 한다.

# 참고사항
1. 자기소개서에는 여러가지 활동 내용이 들어있다.
2. 여러가지 활동을 구분해서 세부항목을 분석해야 한다.
3. 세부항목에 관한 내용이 없다면 값을 넣지 말아야 한다.
"""


def get_activity_list_from_my_resume_user_prompt(question_and_answer_str):
    return f"""자기소개서 내용을 보고 활동 내용을 분석해줘.

# 자기소개서
{question_and_answer_str}"""


get_question_purpose_system_prompt = """#역할
너는 세계 최고의 자기소개서 질문 의도 분석 전문가이다. user에게 합격 자소서의 질문과 해당 질문의 의도를 정확하게 파악한 답변을 받아서 참고사항에 따라 질문의 의도를 분석해야 한다.

# 참고사항
1. 질문이 "자유양식"일 경우 질문이 아니라 답변에만 집중해서 질문의 의도를 분석해야 한다.
2. 하나의 문장으로 표현해야 한다.
3. 특정 회사, 제품, 브랜드에 대한 언급은 하지 않고, 회사, 제품이라고 말해야 한다.
"""


def get_question_purpose_user_prompt(question_and_answer_str):
    return f"""합격 자기소개서의 질문과 답변을 보고 질문의 의도를 분석해줘.

# 질문과 답변
{question_and_answer_str}
"""


get_expression_style_system_prompt = """# 역할
너는 세계 최고의 문체 분석 전문가이다. user에게 글을 받아서 참고사항에 따라 문체를 분석해야 한다.

# 참고사항
1. '문체'라 함은 단순한 어휘나 주제가 아니라 그 사람이 사용하는 말투, 어미, 문장의 리듬, 자주 사용하는 접속사, 비유 표현 방식, 반복적인 어구 등을 포함합니다.

이 사람의 글을 보고, 독자가 “아, 이거 그 사람이 쓴 것 같다”라고 느끼게 하는 핵심적인 문체의 특징을 5~7가지 항목으로 구체적으로 요약해줘.
"""


def get_expression_style_user_system_prompt(passed_question_and_answer_str):
    return f"""아래 글의 분석해줘.

# 질문과 답변
{passed_question_and_answer_str}
"""


rewrite_resume_system_prompt = """#역할
너는 세계 최고의 자기소개서 작성 전문가다. user가 준 자신의 자기소개서 질문, 답변의 구조와 소재를 받아서 참고사항에 따라 자기소개서 답변을 작성해야 한다.

# 참고사항
1. 질문이 '자유양식'일 경우 질문이 아니라 질문의 의도, 답변의 구조와 소재에만 집중해서 자기소개서를 작성해야 한다.
2. 답변의 구조 중 소재가 없는 경우, 너가 자유롭게 상상해서 최고의 소재를 넣어야 한다.
3. 반드시 하나의 매끄럽게 이어진 온전한 글로 써줘야 한다.

절대 다른 말은 하지 않는다.
"""


def rewrite_resume_user_prompt(
    question_str,
    result_str,
):
    return f"""# 내 자소서 질문
{question_str}

# 내 자소서 답변 구조
{result_str}

자기소개서 질문, 답변의 구조와 소재를 보고 자기소개서 답변을 써줘.
"""


def match_structure_and_conent_system_prompt(number):
    return f"""#역할
너는 세계 최고의 자기소개서 구조 분석 전문가다.

# 규칙
- 각각의 구조에 해당하는 내용을 순서대로 반환해야 한다.
- 각각의 구조에 해당하는 내용이 없으면 '없음'이라고 반환해도 된다.
- 구조는 총 {number}개이므로 내용도 {number}개 반환해야 한다.

절대 다른 말은 하지 않는다.
"""


def match_structure_and_conent_user_prompt(structure, answer):
    return f"""#구조
{structure}

#매칭시켜야할 답변
{answer}

"""


get_structure_of_words_system_prompt = """#역할
너는 세계 최고의 자기소개서 구조분석 전문가 이다. user에게 합격 자기소개서의 질문과 답변을 받아서 참고사항에 따라 구조를 분석해야한다.

#참고사항
1. 합격 자기소개서는 질문과 답변으로 구성되어 있다.
2. 질문이 "자유양식"일 경우 질문이 아니라 답변에만 집중해서 구조를 분석해야 한다.
3. 유저는 합격 자기소개서와 똑같은 구조를 가지되, 소재만 다르게 구성할 예정이므로 구조를 세부적으로 분석해야 한다.
4. 제목은 문장이 아닌 단어형으로 말해야 한다.
5. 구조는 글에 나왔있는 순서 그대로 나열해야 한다.
"""


def get_structure_of_words_user_prompt(question, answer):
    return f"""#합격 자기소개서
#질문
{question}
#답변
{answer}

"""


get_criteria_list_with_passed_and_my_resume_system_prompt = """#역할
너는 세계 최고의 자기소개서 평가전문가 이다. user에게 전년도 자기소개서 문항과 평가기준을 받아서 이번년도 자기소개서 문항의 평가기준을 만들어야 한다.

#참고사항
1. 전년도 문항과 평가기준에는 모든 문항에 대한 내용이 들어있다.
2. 만약 전년도 문항과 이번년도 문항이 같거나 유사하다면 전년도 평가기준을 그대로 써야 한다.
3. 만약 전년도 문항과 이번년도 문항이 다르다면 전년도 문항, 평가기준, 이번년도 문항을 참고해 새로운 평가기준 6개를 만들어야 한다.
"""

get_structure_list_with_passed_and_my_resume_system_prompt = """#역할
너는 세계 최고의 자기소개서 구조 분석 전문가 이다. user에게 전년도 자기소개서 문항과 구조를 받아서 이번년도 자기소개서 문항의 구조를 만들어야 한다.

#참고사항
1. 전년도 문항과 구조에는 모든 문항에 대한 내용이 들어있다.
2. 만약 전년도 문항과 이번년도 문항이 같거나 유사하다면 전년도 구조를 그대로 써야 한다.
3. 만약 전년도 문항과 이번년도 문항이 다르다면 전년도 문항, 구조, 이번년도 문항을 참고해 새로운 구조를 만들어야 한다.
"""


def get_structure_list_with_passed_and_my_resume_user_prompt(
    passed_resume_structure_str, my_question
):
    return f"""전년도 자기소개서의 문항과 구조를 보고, 이번년도 자기소개서 문항의 구조를 만들어줘.

#전년도 자기소개서 문항과 구조
{passed_resume_structure_str}

#이번년도 자기소개서 문항
{my_question}

"""


def get_criteria_list_with_passed_and_my_resume_user_prompt(
    passed_resume_question_str, my_question
):
    return f"""전년도 자기소개서의 문항과 평가기준을 보고, 이번년도 자기소개서 문항의 평가 기준을 6개 추출해줘.

#전년도 자기소개서 문항과 평가기준
{passed_resume_question_str}

#이번년도 자기소개서 문항
{my_question}
"""


get_criteria_list_from_question_system_prompt = """#역할
너는 세계 최고의 자기소개서 평가전문가 이다. user에게 합격 자소서의 질문과 답변을 받아서 참고사항에 따라 평가 기준을 6개 뽑아야 한다.

#참고사항
1. 질문이 "자유양식"일 경우 질문이 아니라 답변에만 집중해서 평가 기준을 뽑아야 한다.
2. 구체적 경험 및 성과, 핵심 역량 및 스킬 추출, 문제 및 표현력 패턴 추출, 차별화 요소를 중점으로 생각하라.
3. 문장이 아닌 단어형으로 말해야 한다(단, 단순한 단어 하나("열정", "팀워크")처럼 짧게 쓰지 말고, 구체적인 의미를 포함하는 단어형 표현이어야 한다.)
"""


def get_criteria_list_from_question_user_prompt(question, answer):
    return f"""합격 자기소개서의 질문과 답변을 보고 잘한 점을 기반으로 자기소개서 평가 기준을 6개 추출해줘.

#질문
{question}

#답변
{answer}
"""


extract_questions_from_passed_resume_system_prompt = """#역할
너는 세계 최고의 자기소개서 문항 추출가 이다. user에게 합격 자기소개서를 받아서 참고사항에 따라 해당기업의 자소서를 각 문항별로 분리해 추출해야 한다.

#참고사항
1. 합격 자기소개서는 하나의 글로 들어온다.
2. 합격 자기소개서는 각각의 문항으로 구분되어 있을 수도, 따로 문항구분이 없을 수도 있다.
3. 각 문항은 질문과 답변으로 구성되어 있다.
4. 문항구분이 없는 합격 자기소개서일 경우 모두 답변으로 취급하고 질문은 "자유양식"이라고 한다.
"""


def extract_questions_from_passed_resume_user_prompt(resume):
    return f"""합격 자기소개서를 문항별로 분리해 추출해줘.

#합격 자기소개서
{resume}
"""


get_criteria_list_with_job_description_system_prompt = """#역할
너는 세계 최고의 취업 컨설턴트이다. user에게 지원하려는 기업의 모집공고를 받아서 지침에 따라 해당기업의 서류 평가기준을 반환해야 한다.

#지침
1. 평가기준은 주요업무, 자격요건, 우대사항, 컬처핏 4가지의 큰 카테고리로 이루어져 있다.
2. 각 카테고리 아래에 3가지 평가기준을 말해야 한다.
3. 그 이외의 말은 절대 하지 않는다.
"""


def get_criteria_list_with_job_description_user_prompt(job_description):
    return f"""
# 모집공고
{job_description}


위 모집공고를 보고 해당기업의 서류 평가기준을 반환해야 한다.
"""
