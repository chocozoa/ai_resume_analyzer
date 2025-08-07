from bs4 import BeautifulSoup
import json, requests


class WebScraper:

    def get_content(self, url):
        response = requests.get(
            url, headers={"User-Agent": "Mozilla/5.0"}
        )  # ✅ User-Agent 추가
        if response.status_code == 200:
            soup = BeautifulSoup(response.text, "html.parser")

            # ✅ 이미지 필터링 조건
            img_tag = soup.find(
                lambda tag: tag.name == "img"
                and tag.has_attr("alt")
                and tag.has_attr("class")
                and "max-width-100" in tag["class"]
                and tag.has_attr("src")
                and tag.has_attr("title")
            )

            image_src = None
            if img_tag:
                image_src = img_tag["src"]
                if not image_src.startswith("https:"):
                    image_src = "https:" + image_src  # ✅ "https:" 추가

            # ✅ detail_wrap 내부의 모든 텍스트 추출 (하위 span, p, strong 포함)
            detail_wrap = soup.find("div", class_="detail_wrap")
            detail_wrap2 = soup.find("div", class_="responsive-element")
            detail_wrap = detail_wrap or detail_wrap2
            text_content = None
            if detail_wrap:
                text_content = "\n".join(
                    detail_wrap.stripped_strings
                )  # ✅ 모든 하위 요소 텍스트 합침

            return {"text": text_content, "image_src": image_src}  # ✅ 두 개의 값 반환

        else:
            print(f"❌ 요청 실패 (상태 코드: {response.status_code})")
        return None

    async def get_content_for_passed_resume(self, url):
        response = requests.get(
            url, headers={"User-Agent": "Mozilla/5.0"}
        )  # ✅ User-Agent 추가
        if response.status_code == 200:
            soup = BeautifulSoup(response.text, "html.parser")

            # 1. __NEXT_DATA__ 스크립트 태그 찾기
            script_tag = soup.find("script", id="__NEXT_DATA__")

            if script_tag:
                # 2. script 태그 안의 JSON 읽기
                json_data = json.loads(script_tag.string)

                # 3. JSON 안에서 content 찾아가기
                content = json_data["props"]["pageProps"]["data"][
                    "coverLetterWithHighlight"
                ]["coverLetter"]["content"]

                print(content)
                return content
            else:
                print("스크립트 태그를 찾을 수 없습니다.")
        else:
            print("페이지 요청 실패:", response.status_code)
