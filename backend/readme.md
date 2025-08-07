## ⚙️ 설치 및 실행 방법

### 1. 가상환경 생성 및 활성화

**Mac/Linux**

python3 -m venv venv
source venv/bin/activate

**Windows**

python -m venv venv
venv\Scripts\activate

### 2. 패키지 설치

pip install -r requirements.txt

### 3. 서버 실행

cd backend
PYTHONPATH=. uvicorn app.main:app --reload

-   **서버 주소**: [http://127.0.0.1:8000](http://127.0.0.1:8000)
-   **Swagger 문서**: [http://127.0.0.1:8000/docs](http://127.0.0.1:8000/docs)
