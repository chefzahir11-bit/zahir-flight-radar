# ZAHIR FLIGHT RADAR PRO

A static frontend plus a Netlify Function proxy for OpenSky Network flight state data.

## Project files
- `index.html` — responsive dashboard, 2D OpenStreetMap, optional 3D globe, search and flight list.
- `netlify/functions/flights.mjs` — server-side OpenSky proxy; keeps API credentials off the browser.
- `netlify.toml` — Netlify configuration.

## Deploy to Netlify
1. Upload these files to a GitHub repository, preserving the folder structure.
2. In Netlify, import that repository as a new site.
3. The publish directory is `.` and the functions directory is `netlify/functions`.
4. Deploy the site.

## Optional OpenSky authentication
OpenSky now uses OAuth2 client credentials. Create an API client in your OpenSky account, then in Netlify:
Site configuration → Environment variables
- `OPENSKY_CLIENT_ID`
- `OPENSKY_CLIENT_SECRET`

Save and redeploy. Without credentials the function attempts anonymous access, which has reduced rate limits. Do not put the client secret in `index.html`.

## Important limitations
- This is a live ADS-B state display, not a full airline schedule or guaranteed origin/destination route database.
- Data coverage and update frequency vary by region and provider.
- OpenSky may return rate-limit errors (429) or temporary errors. The UI does not fabricate aircraft when data is unavailable.
- The 3D globe and map libraries load from public CDNs, so an internet connection is required.
- This project has not been deployed to your Netlify account. You must connect the repository and deploy it.
