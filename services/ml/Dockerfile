FROM python:3.11-slim

WORKDIR /app

COPY pyproject.toml ./
RUN apt-get update && apt-get install -y --no-install-recommends libgomp1 libgl1 libglib2.0-0
RUN pip install --no-cache-dir "shapely>=2.0" "sqlglot>=25" "scikit-learn>=1.5" "faster-whisper>=1.0" "piper-tts>=1.3" lightgbm rapidocr-onnxruntime rapidfuzz pypdfium2 "ortools>=9.11" "h3>=4" fastapi "uvicorn[standard]"

COPY app ./app

EXPOSE 8100
CMD ["uvicorn", "app.main:app", "--host", "0.0.0.0", "--port", "8100"]
