from app.services.ai_client import AiClient
from app.services.prompts import *
import asyncio, json


class ResumeAnalyzer:
    def __init__(self):
        self.ai_client = AiClient()

    async def apply_style_to_my_answer(self, rewrited_my_resume, passed_question):
        styled_answer = await self.ai_client.get_ai_answer(
            apply_style_system_prompt,
            apply_style_user_prompt(rewrited_my_resume, passed_question),
        )
        return styled_answer

    async def apply_style_to_my_answer_list(
        self, rewrited_my_resume_list, passed_question_list
    ):
        tasks = [
            self.apply_style_to_my_answer(
                item["rewrited_resume"], passed_question_list[0]
            )
            for item in rewrited_my_resume_list
        ]
        results = await asyncio.gather(*tasks)

        final_result = [
            {
                **item,
                "styled_rewrited_resume": result,
            }
            for item, result in zip(rewrited_my_resume_list, results)
        ]

        return final_result

    async def match_activity_to_strcuture(self, question):
        my_question_str = f"""질문
{question['question']}
        
질문의 의도
{question['purpose']}
        
핵심 답변 내용
{question['one_line_answer']}
        """

        structure_list = []
        for index, structure in enumerate(question["structure_list"]):
            structure_list.append(f"{index+1}번째 구조\n{structure}")

        structure_list_str = "\n\n".join(structure_list)

        original_answer_str = f"나의 원래 답변\n{question["answer"]}"

        schema = {
            "name": "match_matched_activity_content_to_structure_list",
            "schema": {
                "type": "object",
                "properties": {
                    "matched_activity_content_list": {
                        "type": "array",
                        "description": "각 구조별 활동 내용을 담은 리스트",
                        "items": {
                            "type": "object",
                            "properties": {
                                "title": {
                                    "type": "string",
                                    "enum": question["structure_list"],
                                    "description": "구조명 (수정 불가)",
                                },
                                "활동 내용": {
                                    "type": "string",
                                    "description": "해당 구조에 들어갈 활동 내용",
                                },
                            },
                            "required": ["title", "활동 내용"],
                            "additionalProperties": False,
                        },
                    }
                },
                "required": ["matched_activity_content_list"],
                "additionalProperties": False,
            },
            "strict": True,
        }

        structure_list = await self.ai_client.get_ai_json_data(
            match_matched_activity_content_to_structure_list_system_prompt(
                len(question["structure_list"])
            ),
            match_matched_activity_content_to_structure_list_user_prompt(
                my_question_str, structure_list_str, original_answer_str
            ),
            schema,
        )

        return structure_list["matched_activity_content_list"]

    async def match_activity(self, my_question_list_with_structure):
        tasks = [
            self.match_activity_to_strcuture(item)
            for item in my_question_list_with_structure
        ]
        results = await asyncio.gather(*tasks)

        # 각 항목에 구조 추가
        final_result = [
            {
                "question": item["question"],
                "answer": item["answer"],
                "purpose": item["purpose"],
                "one_line_answer": item["one_line_answer"],
                "structure_list": item["structure_list"],
                "matched_activity_list": result,
            }
            for item, result in zip(my_question_list_with_structure, results)
        ]

        return final_result

    async def _get_structure(self, question):
        my_question_str = f"""질문 : {question['question']}
        
        질문의 의도 : {question['purpose']}
        
        핵심 답변 내용 : {question['one_line_answer']}
        """

        schema = {
            "name": "get_structure",
            "schema": {
                "type": "object",
                "properties": {
                    "structure_list": {
                        "type": "array",
                        "description": "글의 구조 리스트",
                        "items": {"type": "string"},
                    }
                },
                "required": ["structure_list"],
                "additionalProperties": False,
            },
            "strict": True,
        }

        structure_list = await self.ai_client.get_ai_json_data(
            get_structure_list_system_prompt,
            get_structure_list_user_prompt(my_question_str),
            schema,
        )

        return structure_list["structure_list"]

    async def get_structure(self, my_question_list_with_one_line_answer):
        tasks = [
            self._get_structure(item) for item in my_question_list_with_one_line_answer
        ]
        results = await asyncio.gather(*tasks)

        # 각 항목에 구조 추가
        final_result = [
            {
                "question": item["question"],
                "answer": item["answer"],
                "purpose": item["purpose"],
                "one_line_answer": item["one_line_answer"],
                "structure_list": structure,
            }
            for item, structure in zip(my_question_list_with_one_line_answer, results)
        ]

        return final_result

    async def get_one_line_answer_to_my_question(self, my_question):
        my_question_str = (
            f"질문: {my_question['question']}\n의도: {my_question['purpose']}"
        )
        original_answer_str = my_question["answer"]

        one_line_answer = await self.ai_client.get_ai_answer(
            get_one_line_answer_system_prompt,
            get_one_line_answer_user_prompt(my_question_str, original_answer_str),
        )
        return one_line_answer

    async def get_one_line_answer(self, my_question_list):
        tasks = [
            self.get_one_line_answer_to_my_question(item) for item in my_question_list
        ]
        results = await asyncio.gather(*tasks)

        final_result = []
        for index, result in enumerate(results):
            final_result.append(
                {
                    "question": my_question_list[index]["question"],
                    "answer": my_question_list[index]["answer"],
                    "purpose": my_question_list[index]["purpose"],
                    "one_line_answer": result,
                }
            )
        return final_result

    async def match_activity_to_my_question(self, my_question, my_activity_list):
        my_activities = []
        for index, item in enumerate(my_activity_list):
            my_activities.append(
                f"{index}번 활동\n활동명: {item['title']}\n동기: {item['motivation']}\n과정: {item['process']}\n어려움: {item['difficulty']}\n극복: {item['overcoming']}\n결과: {item['result']}\n배운점: {item['lesson_learned']}\n앞으로의 적용: {item['future_application']}"
            )
        my_activities_str = "\n\n".join(my_activities)
        my_question_str = (
            f"질문: {my_question['question']}\n의도: {my_question['purpose']}"
        )

        schema = {
            "name": "match_activities",
            "schema": {
                "type": "object",
                "properties": {
                    "activity_numbers": {
                        "type": "array",
                        "description": "활동 번호 리스트",
                        "items": {"type": "integer"},
                    }
                },
                "required": ["activity_numbers"],
                "additionalProperties": False,
            },
            "strict": True,
        }

        matched_acitivty_number_list = await self.ai_client.get_ai_json_data(
            match_activities_system_prompt,
            match_activities_user_prompt(my_question_str, my_activities_str),
            schema,
        )
        return matched_acitivty_number_list["activity_numbers"]

    async def match_activity_list_to_my_question(
        self, my_activity_list, my_question_list_with_purpose
    ):

        tasks = [
            self.match_activity_to_my_question(item, my_activity_list)
            for item in my_question_list_with_purpose
        ]
        results = await asyncio.gather(*tasks)

        final_result = []
        for index, result in enumerate(results):
            final_result.append(
                {
                    "question": my_question_list_with_purpose[index]["question"],
                    "answer": my_question_list_with_purpose[index]["answer"],
                    "purpose": my_question_list_with_purpose[index]["purpose"],
                    "related_activity_list": result,
                }
            )
        return final_result

    async def get_my_question_purpose(self, question, passed_question_list):
        question_str = question["question"]
        passed_question_list_str = []
        for item in passed_question_list:
            passed_question_list_str.append(
                f"질문: {item['question']}\n의도: {item['purpose']}"
            )
        passed_question_list_str = "\n\n".join(passed_question_list_str)
        purpose = await self.ai_client.get_ai_answer(
            get_my_question_purpose_system_prompt,
            get_my_question_purpose_user_prompt(question_str, passed_question_list_str),
        )
        return purpose

    # 내 자소서 의도 파악
    async def get_my_question_purposes(self, my_question_list, passed_question_list):

        tasks = [
            self.get_my_question_purpose(item, passed_question_list)
            for item in my_question_list
        ]
        results = await asyncio.gather(*tasks)

        final_result = []
        for index, purpose in enumerate(results):
            final_result.append(
                {
                    "question": my_question_list[index]["question"],
                    "answer": my_question_list[index]["answer"],
                    "purpose": purpose,
                }
            )
        return final_result

    # 합격 자소서의 표현 스타일 추출
    async def get_expression_style(self, passed_question_list):
        # passed_question_and_answer_str = []
        # for item in passed_question_list:
        #     passed_question_and_answer_str.append(
        #         f"질문: {item['question']}\n답변: {item['answer']}"
        #     )
        # passed_question_and_answer_str = "\n\n".join(passed_question_and_answer_str)

        style = await self.ai_client.get_ai_answer(
            get_expression_style_system_prompt,
            get_expression_style_user_system_prompt(passed_question_list[0]["answer"]),
        )
        return style

    # 활동 목록 뽑아내기
    async def get_activity_list_from_my_resume(self, my_question_list):
        question_and_answer_str = []
        for item in my_question_list:
            question_and_answer_str.append(
                f"질문: {item['question']}\n답변: {item['answer']}"
            )

        question_and_answer_str = "\n\n".join(question_and_answer_str)

        schema = {
            "name": "get_activity_list",
            "schema": {
                "type": "object",
                "properties": {
                    "activities": {
                        "type": "array",
                        "description": "활동 리스트",
                        "items": {
                            "type": "object",
                            "properties": {
                                "title": {
                                    "type": "string",
                                    "description": "활동의 이름",
                                },
                                "motivation": {
                                    "type": "string",
                                    "description": "활동을 시작하게 된 동기",
                                },
                                "process": {
                                    "type": "string",
                                    "description": "활동을 수행하는 과정",
                                },
                                "difficulty": {
                                    "type": "string",
                                    "description": "활동 중 겪은 어려움",
                                },
                                "overcoming": {
                                    "type": "string",
                                    "description": "어려움을 극복한 방법",
                                },
                                "result": {
                                    "type": "string",
                                    "description": "활동 결과",
                                },
                                "lesson_learned": {
                                    "type": "string",
                                    "description": "활동을 통해 얻은 깨달음",
                                },
                                "future_application": {
                                    "type": "string",
                                    "description": "앞으로 어떻게 적용할지",
                                },
                                "additional_notes": {
                                    "type": "string",
                                    "description": "추가하고 싶은 사항 (선택사항)",
                                },
                            },
                            "required": [
                                "title",
                                "motivation",
                                "process",
                                "difficulty",
                                "overcoming",
                                "result",
                                "lesson_learned",
                                "future_application",
                                "additional_notes",
                            ],
                            "additionalProperties": False,
                        },
                    }
                },
                "required": ["activities"],
                "additionalProperties": False,
            },
            "strict": True,
        }

        purpose = await self.ai_client.get_ai_json_data(
            get_activity_list_from_my_resume_system_prompt,
            get_activity_list_from_my_resume_user_prompt(question_and_answer_str),
            schema,
        )

        return purpose["activities"]

    async def get_question_purpose(self, question):
        question_and_answer_str = (
            f"질문: {question['question']}\n답변: {question['answer']}"
        )
        purpose = await self.ai_client.get_ai_answer(
            get_question_purpose_system_prompt,
            get_question_purpose_user_prompt(question_and_answer_str),
        )
        return purpose

    # 질문 의도 파악
    async def get_question_purposes(self, passed_question_list):

        tasks = [
            self.get_question_purpose(
                item,
            )
            for item in passed_question_list
        ]
        results = await asyncio.gather(*tasks)

        final_result = []
        for index, purpose in enumerate(results):
            final_result.append(
                {
                    "question": passed_question_list[index]["question"],
                    "answer": passed_question_list[index]["answer"],
                    "purpose": purpose,
                }
            )
        return final_result

    async def get_rewrited_resume(self, my_question_list):
        tasks = [
            self._rewrite_my_resume(
                question,
            )
            for question in my_question_list
        ]
        results = await asyncio.gather(*tasks)

        # 재구성
        final_result = []

        for question, content in zip(my_question_list, results):
            final_result.append(
                {
                    **question,  # 기존 question 내용 풀어쓰기
                    "rewrited_resume": content,  # 새 항목 추가
                }
            )
        return final_result

    async def fix_my_resume(
        self,
        question,
        passed_answer,
    ):
        print(question, type(question))
        question = json.loads(question)

        print(passed_answer, type(passed_answer))
        question_str = f"""질문
{question['question']}

질문의 의도
{question['purpose']}

핵심 답변 내용
{question['oneLineAnswer']}
"""
        result_lines = []

        for idx, item in enumerate(question["matchedActivityList"], start=1):
            title = item["title"]
            content = item["활동 내용"]
            result_lines.append(f"{idx}번 구조\n구조명\n{title}\n소재\n{content}")

        result_str = "\n\n".join(result_lines)

        rewrited_resume = await self.ai_client.get_ai_answer(
            rewrite_resume_system_prompt,
            rewrite_resume_user_prompt(
                question_str,
                result_str,
            ),
        )
        # 스타일 적용
        styled_rewrited_resume = await self.apply_style_to_my_answer(
            rewrited_resume, passed_answer
        )
        result = {
            **question,
            "rewrited_resume": rewrited_resume,
            "styled_rewrited_resume": styled_rewrited_resume,
        }

        return result

    async def _rewrite_my_resume(
        self,
        question,
    ):
        question_str = f"""질문
{question['question']}

질문의 의도
{question['purpose']}

핵심 답변 내용
{question['one_line_answer']}
"""
        result_lines = []

        for idx, item in enumerate(question["matched_activity_list"], start=1):
            title = item["title"]
            content = item["활동 내용"]
            result_lines.append(f"{idx}번 구조\n구조명\n{title}\n소재\n{content}")

        result_str = "\n\n".join(result_lines)

        rewrited_resume = await self.ai_client.get_ai_answer(
            rewrite_resume_system_prompt,
            rewrite_resume_user_prompt(
                question_str,
                result_str,
            ),
        )

        return rewrited_resume

    async def _match_structure_and_content(self, my_answer, structure_list):

        result = []

        for structure in structure_list["structures"]:
            line = f"제목 : {structure['title']}\n설명 : {structure['description']}"
            result.append(line)

        final_str = "\n\n".join(result)
        print(final_str)

        schema = {
            "name": "get_content_list",
            "schema": {
                "type": "object",
                "properties": {
                    "contents": {
                        "type": "array",
                        "description": f"Each content corresponding to the structure list. If no content matches, write '없음'. structure는 총 {len(result)}개이므로 너도 {len(result)}개를 반환해야한다.",
                        "items": {
                            "type": "string",
                            "description": "Content for each structure item",
                        },
                    },
                },
                "required": ["contents"],
                "additionalProperties": False,
            },
            "strict": True,
        }

        structure_list = await self.ai_client.get_ai_json_data(
            match_structure_and_conent_system_prompt(len(result)),
            match_structure_and_conent_user_prompt(final_str, my_answer),
            schema,
        )
        result = structure_list["contents"]

        return result

    async def get_matched_structure_of_my_resume(self, structures, my_question):
        tasks = [
            self._match_structure_and_content(
                my_question[index]["answer"], structures[question]
            )
            for index, question in enumerate(structures)
        ]
        results = await asyncio.gather(*tasks)

        print("할당된 내용", results)

        # 재구성
        final_result = {}

        for question, contents_result in zip(structures.keys(), results):
            # contents_result = {'contents': [...]} 형태
            contents = contents_result

            original_structure_list = structures[question][
                "structures"
            ]  # title + description이 들어 있는 리스트

            if len(contents) != len(original_structure_list):
                raise ValueError(f"구조 개수랑 내용 개수가 다릅니다: {question}")

            # 새로 조립
            updated_structure_list = []
            for structure_item, content in zip(original_structure_list, contents):
                updated_structure = {
                    "title": structure_item["title"],
                    "description": structure_item["description"],
                    "content": content,  # AI가 준 content를 채워넣기
                }
                updated_structure_list.append(updated_structure)

            final_result[question] = {
                "structures": updated_structure_list,
                "reference_index": structures[question][
                    "reference_index"
                ],  # 기존 reference_index도 같이 복사
            }

        return final_result

    async def get_structure_of_words(self, question_list):
        tasks = [
            self._get_structure(item["question"], item["answer"])
            for item in question_list
        ]
        results = await asyncio.gather(*tasks)

        # 문항 질문을 key로, 평가기준 리스트를 value로 매핑
        final_result = {
            item["question"]: evaluation_criteria
            for item, evaluation_criteria in zip(question_list, results)
        }

        return final_result

    async def _get_evaluation_criteria_with_passed_resume_and_my_resume(
        self, my_question, passed_resume_question_list
    ):
        result = []
        for question, criteria_list in passed_resume_question_list.items():
            line = "문항" + question + "\n" + "평가기준" + ", ".join(criteria_list)
            result.append(line)

        passed_resume_question_str = "\n\n".join(result)
        schema = {
            "name": "evaluation_criteria",
            "schema": {
                "type": "object",
                "properties": {
                    "evaluation_criteria": {
                        "type": "array",
                        "description": "전년도 문항과 평가기준을 토대로 만든 평가기준 6가지",
                        "items": {"type": "string"},
                    }
                },
                "required": ["evaluation_criteria"],
                "additionalProperties": False,
            },
            "strict": True,
        }

        criteria_list = await self.ai_client.get_ai_json_data(
            get_criteria_list_with_passed_and_my_resume_system_prompt,
            get_criteria_list_with_passed_and_my_resume_user_prompt(
                passed_resume_question_str, my_question
            ),
            schema,
        )
        question_list = criteria_list["evaluation_criteria"]

        return question_list

    async def get_criteria_list_with_passed_resume_and_my_resume(
        self, passed_resume_question_list, my_resume_question_list
    ):

        tasks = [
            self._get_evaluation_criteria_with_passed_resume_and_my_resume(
                item["question"], passed_resume_question_list
            )
            for item in my_resume_question_list
        ]
        results = await asyncio.gather(*tasks)

        # 문항 질문을 key로, 평가기준 리스트를 value로 매핑
        final_result = {
            item["question"]: evaluation_criteria
            for item, evaluation_criteria in zip(my_resume_question_list, results)
        }

        return final_result

    async def _get_evaluation_criteria(self, question, answer):
        schema = {
            "name": "evaluation_criteria",
            "schema": {
                "type": "object",
                "properties": {
                    "evaluation_criteria": {
                        "type": "array",
                        "description": "잘한 점을 기반으로 만든 평가기준 6가지",
                        "items": {"type": "string"},
                    }
                },
                "required": ["evaluation_criteria"],
                "additionalProperties": False,
            },
            "strict": True,
        }

        criteria_list = await self.ai_client.get_ai_json_data(
            get_criteria_list_from_question_system_prompt,
            get_criteria_list_from_question_user_prompt(question, answer),
            schema,
        )
        question_list = criteria_list["evaluation_criteria"]

        return question_list

    async def get_criteria_list_from_question_list(self, question_list):
        tasks = [
            self._get_evaluation_criteria(item["question"], item["answer"])
            for item in question_list
        ]
        results = await asyncio.gather(*tasks)

        # 문항 질문을 key로, 평가기준 리스트를 value로 매핑
        final_result = {
            item["question"]: evaluation_criteria
            for item, evaluation_criteria in zip(question_list, results)
        }

        return final_result

    async def extract_question_list_from_resume(self, resume):
        schema = {
            "name": "question_list",
            "schema": {
                "type": "object",
                "properties": {
                    "questions": {
                        "type": "array",
                        "description": "A list of questions and answers.",
                        "items": {
                            "type": "object",
                            "properties": {
                                "question": {
                                    "type": "string",
                                    "description": "문항 질문 내용",
                                },
                                "answer": {
                                    "type": "string",
                                    "description": "문항에 대한 지원자의 답변 내용",
                                },
                            },
                            "required": ["question", "answer"],
                            "additionalProperties": False,
                        },
                    }
                },
                "required": ["questions"],
                "additionalProperties": False,
            },
            "strict": True,
        }

        question_list = await self.ai_client.get_ai_json_data(
            extract_questions_from_passed_resume_system_prompt,
            extract_questions_from_passed_resume_user_prompt(resume),
            schema,
        )
        question_list = question_list["questions"]

        return question_list

    async def get_evaluation(self, criteria_list, resume):
        schema = {
            "name": "evluation_list",
            "strict": True,
            "schema": {
                "type": "object",
                "properties": {
                    "lists": {
                        "type": "array",
                        "description": "A list containing four sublists, each with four criteria.",
                        "items": {
                            "type": "array",
                            "description": "A sublist containing four criteria.",
                            "items": {
                                "type": "string",
                                "description": "A string criteria.",
                            },
                        },
                    }
                },
                "required": ["lists"],
                "additionalProperties": False,
            },
        }

    async def get_evaluation_criteria_list_with_job_description(self, job_description):

        schema = {
            "name": "criteria_lists",
            "strict": True,
            "schema": {
                "type": "object",
                "properties": {
                    "lists": {
                        "type": "array",
                        "description": "A list containing four sublists, each with four criteria.",
                        "items": {
                            "type": "array",
                            "description": "A sublist containing four criteria.",
                            "items": {
                                "type": "string",
                                "description": "A string criteria.",
                            },
                        },
                    }
                },
                "required": ["lists"],
                "additionalProperties": False,
            },
        }

        criteria_list = await self.ai_client.get_ai_json_data(
            get_criteria_list_with_job_description_system_prompt,
            get_criteria_list_with_job_description_user_prompt(job_description),
            schema,
        )

        result = criteria_list["lists"]

        # criteria_list_str =

        # evaluation_list = await self.ai_client.get_ai_json_data(
        #     get_evaluation_list_with_criteria_list_system_prompt,
        #     get_evaluation_list_with_criteria_list_user_prompt(),
        #     schema
        # )

        return result

        # evaluation_list = await self.ai_client.get_ai_json_data(criteria_list)
