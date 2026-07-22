# Face Auth Service

Separate Python service (FastAPI) used to verify a user's face before they
can send/receive wallet transfers. Called by the Next.js backend, never
directly by the browser.

## What it checks

1. **Blink liveness** — looks for an eye-closed → eye-open transition across
   a short sequence of frames (MediaPipe FaceMesh eye-aspect-ratio). Stops a
   static printed photo from passing. It will **not** reliably stop a video
   replayed on a second screen or a good deepfake — see the warning at the
   top of `main.py`.
2. **Face match** — compares the live capture against the user's reference
   photo using `face_recognition` (dlib) 128-d face embeddings. This is
   standard face-similarity matching, not iris/cornea recognition — a
   normal webcam has no way to actually image the iris, that needs an
   infrared sensor. If you need government-grade eKYC (tied to Dukcapil
   records, liveness that resists video replay, etc.), integrate a licensed
   Indonesian eKYC vendor instead of relying on this service alone.

## Setup

Requires Python 3.10+. `dlib` (a `face-recognition` dependency) compiles
from source and needs `cmake` + a C++ compiler:

```bash
sudo apt-get install -y cmake build-essential
python3 -m venv venv
source venv/bin/activate
pip install -r requirements.txt
```

## Environment

```
FACE_AUTH_SERVICE_KEY=<a long random shared secret>
```

The same value must be set as `FACE_AUTH_SERVICE_KEY` in the Next.js app's
`.env` — it's how the two services authenticate to each other. Generate one
with `openssl rand -hex 32`.

## Run

```bash
uvicorn main:app --host 127.0.0.1 --port 8001
```

Keep it bound to `127.0.0.1` (or a private network) — it should sit behind
the Next.js app, not be exposed to the internet directly. For production,
run it under a process manager (systemd/pm2/supervisor) alongside the
Next.js app.

## Endpoint

`POST /verify` — multipart form:
- `reference`: image file (the user's stored ID/selfie photo)
- `frames`: 5+ image files captured over ~2-3 seconds while the user is
  asked to blink

Header: `X-Service-Key: <FACE_AUTH_SERVICE_KEY>`

Returns `{ verified: boolean, blink_detected, face_match, distance, reason }`.
