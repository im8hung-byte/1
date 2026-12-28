# Jack’s Hill — replace the live site

This is the site as it stands. The customer button is Ask for this. Payment stays off until the founder turns it on.

## GitHub

1. Create an empty repository.
2. Unzip this package into it and push the files, including `render.yaml`.

## Render

1. New Web Service, connect that repository.
2. Render reads `render.yaml`.
3. Build command: `npm install && npm run build:render`
4. Start command: `npm start`
5. Health check: `/healthz` returns `{ "ok": true, "version": "5.0.0" }`
6. Node 22. The server listens on `0.0.0.0` and the port Render sets.

When the deploy is live, point the existing service at this repository, or replace the service URL. This package cannot sign in to your GitHub or your Render account.
