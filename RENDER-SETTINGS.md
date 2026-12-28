# Jack’s Hill — Render settings

You do not need a Blueprint. A Blueprint only fills these boxes for you from `render.yaml`. An older copy is an older copy of the files. Deploy that copy the same way.

A deploy is not started from here unless you clearly say to deploy. No commit is chosen, the build cache is not cleared, and auto-deploy is not changed, unless you say that too.

## Manual web service

| Setting | Value |
|---|---|
| Type | Web Service |
| Runtime | Node |
| Node version | 22 |
| Build command | `npm install && npm run build:render` |
| Start command | `npm start` |
| Health check path | `/healthz` |
| Plan | Free is enough to start |

Environment:

| Key | Value |
|---|---|
| `NODE_VERSION` | `22` |
| `HOST` | `0.0.0.0` |

Render sets the port. Do not set a fixed port.

## Deploying through the API

`scripts/render-deploy.mjs` sends `POST /v1/services/{serviceId}/deploys`.

It runs only when both are true:

1. You have said to deploy.
2. `RENDER_API_KEY` and `RENDER_SERVICE_ID` are set.

It deploys the latest commit on the connected branch and does not clear the cache. `--commit` and `--clear-cache` are used only when you name them. The key is not written into the project.

## After it deploys

Open `/healthz`. A live service answers:

```json
{ "ok": true, "version": "5.0.0" }
```

Then point the current website at this service, or replace the service you already have.

## An older copy

1. Put that copy in the GitHub repository, including `render.yaml` if it has one.
2. Open the existing Render service.
3. Deploy that commit. Use the same build and start commands above if Render asks.

No separate installer is required.
