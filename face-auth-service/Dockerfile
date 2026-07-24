
# Dipakai Render (atau host Docker apa pun) untuk menjalankan face-auth-service.
# Base image "slim" tetap butuh cmake + compiler C++ manual karena dlib
# (dependency face-recognition) compile dari source — itu yang nggak ada
# di environment Python native Render, makanya harus lewat Docker begini.
 
FROM python:3.11-slim
 
# cmake + build-essential wajib ada SEBELUM pip install, karena dlib
# compile native code saat instalasi.
RUN apt-get update && apt-get install -y --no-install-recommends \
    cmake \
    build-essential \
    libgl1 \
    libglib2.0-0 \
    libgles2 \
    libegl1 \
    curl \
    && rm -rf /var/lib/apt/lists/*
 
WORKDIR /app
 
# main.py butuh model MediaPipe ini di runtime (dipakai untuk deteksi
# landmark wajah / liveness). Filesystem Render itu ephemeral tiap deploy,
# jadi ini WAJIB di-download saat build image, bukan sekali di lokal saja.
RUN curl -L -o face_landmarker.task \
    https://storage.googleapis.com/mediapipe-models/face_landmarker/face_landmarker/float16/latest/face_landmarker.task
 
# dlib compile dari source pakai cmake, dan defaultnya paralel di semua core
# CPU — tiap core bisa makan 1-2GB RAM saat compile, gampang bikin build
# machine kehabisan memori (OOM) di host dengan banyak core tapi RAM
# terbatas. Batasi jadi 2 job paralel — build lebih lambat tapi jauh lebih
# hemat memori.
ENV CMAKE_BUILD_PARALLEL_LEVEL=2
 
COPY requirements.txt .
RUN pip install --no-cache-dir -r requirements.txt
 
COPY main.py .
 
# Render nyuntik $PORT sendiri saat runtime — jangan hardcode 8001 di sini.
ENV PORT=8001
CMD uvicorn main:app --host 0.0.0.0 --port ${PORT}