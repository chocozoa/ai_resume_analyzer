from dotenv import load_dotenv
from openai import AsyncOpenAI
import os, uuid, time, json, requests

load_dotenv()

api_url = os.getenv("API_URL")
secret_key = os.getenv("SECRET_KEY")


class AiClient:
    def __init__(self):
        self.model = "gpt-4.1"
        api_key = ""
        self.ai_client = AsyncOpenAI(api_key=api_key)

    async def get_ai_answer(self, system_prompt, user_prompt):
        completion = await self.ai_client.chat.completions.create(
            model=self.model,
            messages=[
                {"role": "system", "content": system_prompt},
                {"role": "user", "content": user_prompt},
            ],
            temperature=0.3,
        )
        answer = completion.choices[0].message.content
        return answer

    async def get_ai_json_data(self, system_prompt, user_prompt, schema):
        completion = await self.ai_client.chat.completions.create(
            model=self.model,
            temperature=0,
            messages=[
                {"role": "system", "content": system_prompt},
                {"role": "user", "content": user_prompt},
            ],
            response_format={"type": "json_schema", "json_schema": schema},
        )
        content = completion.choices[0].message.content
        return json.loads(content)

    async def get_ocr_data(self, url):
        request_json = {
            "images": [{"format": "jpg", "name": "demo", "url": url}],
            "requestId": str(uuid.uuid4()),
            "version": "V2",
            "timestamp": int(round(time.time() * 1000)),
        }
        headers = {"X-OCR-SECRET": secret_key}
        response = requests.post(api_url, headers=headers, json=request_json)
        response.raise_for_status()
        ocr_result = response.json()
        texts = [
            field["inferText"]
            for image in ocr_result["images"]
            for field in image["fields"]
        ]
        return "\n".join(texts)
