# Deploying GapFinder AI to Render

GapFinder AI is pre-configured for **1-Click Deployment** to [Render](https://render.com) using the included `render.yaml` Blueprint or Dockerfile.

---

## Architecture: Unified Single-Service Deployment

On Render, GapFinder AI runs as a **single unified Web Service**:
- **FastAPI** serves the compiled **React 19 SPA** at `/` (and all client-side routes like `/landing`, `/dashboard`, `/gaps`, `/dna`, `/tutor`).
- **FastAPI** handles all backend REST APIs at `/api/*` and OpenAPI docs at `/api/docs`.
- **Zero CORS friction**: Frontend and backend share the exact same domain.

---

## Method 1: 1-Click Render Blueprint (Recommended)

### Step 1: Push to GitHub or GitLab
Create a new GitHub repository named `gapfinder-ai`, then run:
```bash
git remote add origin https://github.com/<your-username>/gapfinder-ai.git
git branch -M main
git push -u origin main
```

### Step 2: Deploy on Render
1. Go to [https://dashboard.render.com/blueprints](https://dashboard.render.com/blueprints).
2. Click **New Blueprint Instance**.
3. Select your `gapfinder-ai` repository.
4. Render will automatically read `render.yaml`:
   - **Service Name**: `gapfinder-ai`
   - **Runtime**: `Python 3.12`
   - **Build Command**: `cd frontend && npm install && npm run build && cd ../backend && pip install -r requirements.txt`
   - **Start Command**: `cd backend && uvicorn app.main:app --host 0.0.0.0 --port $PORT`
5. *(Optional)* Add your `GEMINI_API_KEY` under Environment Variables. If omitted, the built-in deterministic offline synthesizer and normalized embeddings are used.
6. Click **Apply**. Render will build and deploy your application.

Your live link will be:
```
https://gapfinder-ai.onrender.com
```

---

## Method 2: Manual Web Service Setup on Render

If you prefer setting up the Web Service manually:
1. Go to [https://dashboard.render.com](https://dashboard.render.com) and click **New +** $\to$ **Web Service**.
2. Connect your GitHub repository.
3. Configure the following fields:
   - **Name**: `gapfinder-ai`
   - **Region**: Oregon or Frankfurt (any free tier region)
   - **Branch**: `main`
   - **Runtime**: `Python`
   - **Build Command**:
     ```bash
     cd frontend && npm install && npm run build && cd ../backend && pip install -r requirements.txt
     ```
   - **Start Command**:
     ```bash
     cd backend && uvicorn app.main:app --host 0.0.0.0 --port $PORT
     ```
   - **Plan**: Free
4. Under **Environment Variables**, add:
   - `PYTHON_VERSION`: `3.12.0`
   - `NODE_VERSION`: `20`
   - `JWT_SECRET_KEY`: `any-secure-random-string-here`
   - `DEMO_MODE`: `true`
   - `GEMINI_API_KEY`: *(your Gemini API key from Google AI Studio)*
5. Click **Create Web Service**.

---

## Method 3: Docker Deployment on Render

Render also supports native Docker deployments directly using the included multi-stage `Dockerfile`:
1. Click **New +** $\to$ **Web Service**.
2. Select your repository.
3. Choose **Docker** as the Environment.
4. Render will build the Node.js frontend and Python backend inside the container and deploy on port `$PORT`.

---

## Demo Credentials on Deployed Instance

Once deployed to `https://gapfinder-ai.onrender.com`:
- **Email**: `student@demo.com`
- **Password**: `demo123`
- Or click **"Try Interactive Demo"** on the landing page for 1-click isolated evaluation.
