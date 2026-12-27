# Deployment Guide — Docker & Zoho Catalyst AppSail

This app builds with Next.js `output: "standalone"` and runs via [appsail-entry.js](scripts/appsail-entry.js), which listens on `0.0.0.0` using Zoho Catalyst's dynamic `X_ZOHO_CATALYST_LISTEN_PORT` (falling back to `PORT`, then `3000`).

> **Important:** `API_PROXY_TARGET` and `NEXT_PUBLIC_API_URL` are read at **build time** by Next.js (`rewrites()` and client bundle inlining). Always configure your deployed backend URL in GitHub Actions variables/secrets so it is baked into the Docker image.

## Files

- `Dockerfile` — 3-stage `node:22-alpine` image running as non-root `nextjs:nodejs`
- `.dockerignore` — excludes build artifacts, `.git`, `.github`, and `.env*`
- `docker-compose.yml` — local container setup proxying to host port `4000`
- `scripts/appsail-entry.js` — runtime entrypoint binding `X_ZOHO_CATALYST_LISTEN_PORT` on `0.0.0.0`
- `.github/workflows/ci-cd.yml` — unified CI/CD workflow matching the backend pipeline (`ci` → optional Docker Hub push → OCI Docker archive deploy to Zoho Catalyst AppSail)

## 1. Local Docker Usage

```bash
# Build and start (expects backend reachable on host port 4000)
docker compose up --build

# Or override the backend target
API_PROXY_TARGET=https://api.example.com docker compose up --build
```

Build the production `linux/amd64` image directly:

```bash
docker build \
  --platform linux/amd64 \
  --build-arg API_PROXY_TARGET=https://api.example.com \
  -t mr-booker-client:prod .
```

## 2. Zoho Catalyst One-Time Setup

1. Generate a non-interactive CLI token locally:

   ```bash
   npm install -g zcatalyst-cli
   catalyst token:generate
   ```

2. Note your **Org ID** from the Catalyst Console URL (`https://console.catalyst.zoho.com/baas/<ORG_ID>/index`) and your **Project ID** (or Project Name).
3. If your Catalyst account is outside the US data center, note your DC code (e.g. `in`, `eu`, `au`, `jp`, `ca`) for `CATALYST_DC`.

## 3. GitHub Actions Secrets & Variables

Go to **Repository Settings → Secrets and variables → Actions**.

### Required Secrets (for Catalyst AppSail deploy)

| Name | Description |
| --- | --- |
| `CATALYST_TOKEN` | Token returned by `catalyst token:generate` |
| `CATALYST_ORG` | Zoho Catalyst Organization ID |
| `CATALYST_PROJECT_ID` (or `CATALYST_PROJECT_NAME`) | Numeric Catalyst Project ID or Project Name |
| `CATALYST_DC` | Optional Catalyst data center (`us`, `in`, `eu`, `au`, etc.) |

### Build Configuration (Variables or Secrets)

| Name | Type | Description |
| --- | --- | --- |
| `API_PROXY_TARGET` | Variable or Secret | Production backend origin (e.g. `https://api.example.com`) used for Next.js proxy rewrites |
| `NEXT_PUBLIC_API_URL` | Variable (optional) | Leave empty to proxy requests through Next.js and avoid CORS |

### Optional Docker Hub Push

When both secrets are set, the `deploy` job also pushes `:<sha>` and `:latest` (`linux/amd64`) to Docker Hub:

| Name | Description |
| --- | --- |
| `DOCKERHUB_USERNAME` | Docker Hub username |
| `DOCKERHUB_TOKEN` | Docker Hub access token |

## 4. Pipeline Behavior

- **`pull_request` to `main` / `push` to `main` / manual dispatch** runs `ci`: `npm ci`, `npm run lint`, `npx --no-install tsc --noEmit`, `npm run build`, and `linux/amd64` Docker Buildx verification (`push: false`).
- **`push` to `main` / manual dispatch** runs `deploy` after `ci`:
  1. Optionally pushes `mr-booker-client` (`linux/amd64`) to Docker Hub if `DOCKERHUB_USERNAME` & `DOCKERHUB_TOKEN` are set.
  2. Builds an OCI archive (`mr-booker-client.tar`) with `API_PROXY_TARGET` and `NEXT_PUBLIC_API_URL` build args.
  3. Deploys the archive to Zoho Catalyst AppSail on port `3000` (or runs `catalyst deploy` if you later add a `catalyst.json`).

> Note: `catalyst deploy` updates your Catalyst **Development** environment. Promote a verified build to **Production** in the Catalyst Console under **Settings → Environments → Deployments**.
