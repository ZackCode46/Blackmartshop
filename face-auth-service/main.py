"""
Face verification microservice for BlackMartShop.

WHAT THIS ACTUALLY DOES (read before wiring this to anything financial):
- "Liveness" here = blink detection across a short frame sequence using
  MediaPipe FaceMesh eye-aspect-ratio (EAR). It catches a static printed
  photo held up to the camera. It does NOT reliably catch a video replay
  on a second screen, a high-quality deepfake, or a 3D mask. That needs
  active challenge-response (random head-turn prompts), depth sensing, or
  a licensed eKYC vendor (e.g. Privy, VIDA, Dukcapil-integrated providers)
  — this is a reasonable deterrent for casual fraud, not a bank-grade
  biometric gate.
- "Face match" = 128-d face embedding distance via the `face_recognition`
  (dlib) library against the user's stored reference photo. Standard
  off-the-shelf face recognition — same class of tech as most consumer
  apps, not iris/cornea scanning (genuine iris recognition needs an
  infrared sensor; a normal webcam physically cannot do it).
- This service should only ever be called from the Next.js backend
  (never directly from the browser) and only over a private network /
  localhost — it trusts whatever calls it once the shared secret matches.

Run: uvicorn main:app --host 0.0.0.0 --port 8001
"""

import os
from typing import List

from dotenv import load_dotenv
load_dotenv()

import cv2
import numpy as np
import face_recognition
import mediapipe as mp
from mediapipe.tasks import python as mp_tasks
from mediapipe.tasks.python import vision as mp_vision
from fastapi import FastAPI, File, Form, Header, HTTPException, UploadFile
from pydantic import BaseModel

app = FastAPI(title="BlackMartShop Face Auth Service")

SERVICE_KEY = os.environ.get("FACE_AUTH_SERVICE_KEY", "")

FACE_MATCH_THRESHOLD = 0.5   # lower = stricter. dlib default suggestion is ~0.6
EAR_BLINK_THRESHOLD = 0.21   # eye considered "closed" below this
EAR_OPEN_THRESHOLD = 0.26    # eye considered "open" above this

# mediapipe's old "Solutions" API (mp.solutions.face_mesh) is no longer
# shipped at all in current mediapipe Windows builds — only the newer
# "Tasks" API remains, which needs a separately-downloaded model file.
# See face-auth-service/README.md for the download step.
MODEL_PATH = os.path.join(os.path.dirname(os.path.abspath(__file__)), "face_landmarker.task")

if not os.path.exists(MODEL_PATH):
    raise RuntimeError(
        f"Model file not found at {MODEL_PATH}. Download it with:\n"
        f"  curl -L -o face_landmarker.task "
        f"https://storage.googleapis.com/mediapipe-models/face_landmarker/face_landmarker/float16/latest/face_landmarker.task"
    )

_landmarker = mp_vision.FaceLandmarker.create_from_options(
    mp_vision.FaceLandmarkerOptions(
        base_options=mp_tasks.BaseOptions(model_asset_path=MODEL_PATH),
        running_mode=mp_vision.RunningMode.IMAGE,
        num_faces=1,
    )
)

LEFT_EYE = [362, 385, 387, 263, 373, 380]
RIGHT_EYE = [33, 160, 158, 133, 153, 144]


def check_service_key(x_service_key: str | None):
    if not SERVICE_KEY or x_service_key != SERVICE_KEY:
        raise HTTPException(status_code=401, detail="Invalid service key")


def decode_image(data: bytes) -> np.ndarray:
    arr = np.frombuffer(data, dtype=np.uint8)
    img = cv2.imdecode(arr, cv2.IMREAD_COLOR)
    if img is None:
        raise HTTPException(status_code=400, detail="Gambar tidak valid")
    return cv2.cvtColor(img, cv2.COLOR_BGR2RGB)


def eye_aspect_ratio(landmarks, indices, w, h) -> float:
    pts = [(landmarks[i].x * w, landmarks[i].y * h) for i in indices]
    p1, p2, p3, p4, p5, p6 = pts
    vert1 = np.linalg.norm(np.array(p2) - np.array(p6))
    vert2 = np.linalg.norm(np.array(p3) - np.array(p5))
    horiz = np.linalg.norm(np.array(p1) - np.array(p4))
    if horiz == 0:
        return 0.0
    return (vert1 + vert2) / (2.0 * horiz)


def frame_ear(rgb_image: np.ndarray) -> float | None:
    h, w = rgb_image.shape[:2]
    mp_image = mp.Image(image_format=mp.ImageFormat.SRGB, data=rgb_image)
    result = _landmarker.detect(mp_image)
    if not result.face_landmarks:
        return None
    landmarks = result.face_landmarks[0]
    left = eye_aspect_ratio(landmarks, LEFT_EYE, w, h)
    right = eye_aspect_ratio(landmarks, RIGHT_EYE, w, h)
    return (left + right) / 2.0


class VerifyResult(BaseModel):
    face_found_in_reference: bool
    face_found_in_frames: bool
    blink_detected: bool
    face_match: bool
    distance: float | None
    verified: bool
    reason: str | None = None


@app.get("/health")
def health():
    return {"ok": True}


@app.post("/verify", response_model=VerifyResult)
async def verify(
    reference: UploadFile = File(...),
    frames: List[UploadFile] = File(...),
    x_service_key: str | None = Header(default=None),
):
    check_service_key(x_service_key)

    if len(frames) < 5:
        raise HTTPException(
            status_code=400,
            detail="Minimal 5 frame diperlukan untuk deteksi kedipan",
        )

    ref_rgb = decode_image(await reference.read())
    ref_encodings = face_recognition.face_encodings(ref_rgb)
    if not ref_encodings:
        return VerifyResult(
            face_found_in_reference=False,
            face_found_in_frames=False,
            blink_detected=False,
            face_match=False,
            distance=None,
            verified=False,
            reason="Wajah tidak terdeteksi pada foto referensi",
        )
    ref_encoding = ref_encodings[0]

    frame_images = [decode_image(await f.read()) for f in frames]

    ear_series: list[float] = []
    for img in frame_images:
        ear = frame_ear(img)
        if ear is not None:
            ear_series.append(ear)

    if len(ear_series) < 3:
        return VerifyResult(
            face_found_in_reference=True,
            face_found_in_frames=False,
            blink_detected=False,
            face_match=False,
            distance=None,
            verified=False,
            reason="Wajah tidak terdeteksi jelas pada video/rangkaian foto",
        )

    # Blink = EAR dips below the "closed" threshold then recovers above the
    # "open" threshold somewhere later in the sequence.
    blink_detected = False
    was_closed = False
    for ear in ear_series:
        if ear < EAR_BLINK_THRESHOLD:
            was_closed = True
        elif was_closed and ear > EAR_OPEN_THRESHOLD:
            blink_detected = True
            break

    # Use the most-open-eyes frame for face matching (least likely to be
    # mid-blink / motion blurred).
    best_idx = max(range(len(frame_images)), key=lambda i: ear_series[i] if i < len(ear_series) else -1)
    best_encodings = face_recognition.face_encodings(frame_images[best_idx])

    if not best_encodings:
        return VerifyResult(
            face_found_in_reference=True,
            face_found_in_frames=False,
            blink_detected=blink_detected,
            face_match=False,
            distance=None,
            verified=False,
            reason="Wajah tidak cukup jelas untuk dicocokkan",
        )

    distance = float(face_recognition.face_distance([ref_encoding], best_encodings[0])[0])
    face_match = distance <= FACE_MATCH_THRESHOLD

    verified = blink_detected and face_match

    reason = None
    if not blink_detected:
        reason = "Kedipan mata tidak terdeteksi — coba lagi dan pastikan pencahayaan cukup"
    elif not face_match:
        reason = "Wajah tidak cocok dengan foto referensi"

    return VerifyResult(
        face_found_in_reference=True,
        face_found_in_frames=True,
        blink_detected=blink_detected,
        face_match=face_match,
        distance=distance,
        verified=verified,
        reason=reason,
    )