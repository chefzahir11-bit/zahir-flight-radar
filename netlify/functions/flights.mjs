// Netlify Function: OpenSky proxy.
// Set OPENSKY_CLIENT_ID and OPENSKY_CLIENT_SECRET in Netlify environment variables
// for authenticated access. Anonymous access is used if credentials are absent.
let tokenCache = { value: null, expires: 0 };

async function getToken() {
  const id = process.env.OPENSKY_CLIENT_ID;
  const secret = process.env.OPENSKY_CLIENT_SECRET;
  if (!id || !secret) return null;
  if (tokenCache.value && Date.now() < tokenCache.expires - 60000) return tokenCache.value;

  const body = new URLSearchParams({
    grant_type: "client_credentials",
    client_id: id,
    client_secret: secret
  });
  const response = await fetch(
    "https://auth.opensky-network.org/auth/realms/opensky-network/protocol/openid-connect/token",
    { method: "POST", headers: { "Content-Type": "application/x-www-form-urlencoded" }, body }
  );
  if (!response.ok) throw new Error(`OpenSky token request failed (${response.status})`);
  const data = await response.json();
  tokenCache = { value: data.access_token, expires: Date.now() + (data.expires_in || 1800) * 1000 };
  return tokenCache.value;
}

export default async (request) => {
  if (request.method !== "GET") {
    return Response.json({ error: "Method not allowed" }, { status: 405 });
  }
  try {
    const url = new URL(request.url);
    const region = url.searchParams.get("region");
    // Saudi Arabia / nearby airspace bounding box.
    const endpoint = new URL("https://opensky-network.org/api/states/all");
    if (region === "saudi") {
      endpoint.searchParams.set("lamin", "16");
      endpoint.searchParams.set("lamax", "33");
      endpoint.searchParams.set("lomin", "34");
      endpoint.searchParams.set("lomax", "56");
    }
    const headers = { "Accept": "application/json" };
    const token = await getToken();
    if (token) headers.Authorization = `Bearer ${token}`;
    const upstream = await fetch(endpoint, { headers });
    const payload = await upstream.text();
    return new Response(payload, {
      status: upstream.status,
      headers: {
        "Content-Type": "application/json",
        "Cache-Control": "public, max-age=45, stale-while-revalidate=30"
      }
    });
  } catch (error) {
    return Response.json({ error: error.message || "Flight data provider unavailable" }, { status: 502 });
  }
};
