const SUPABASE_URL = process.env.SUPABASE_URL;
const SUPABASE_ANON_KEY = process.env.SUPABASE_ANON_KEY;
const SUPABASE_SERVICE_ROLE_KEY =
  process.env.SUPABASE_SERVICE_ROLE_KEY;
const { createHash } = require("crypto");

function json(res, status, data) {
  res.status(status).json(data);
}

function parseBody(body) {
  return typeof body === "string" ? JSON.parse(body) : body || {};
}

function authHeaders(token = SUPABASE_ANON_KEY) {
  return {
    apikey:
      token === SUPABASE_SERVICE_ROLE_KEY
        ? SUPABASE_SERVICE_ROLE_KEY
        : SUPABASE_ANON_KEY,
    Authorization: `Bearer ${token}`,
    "Content-Type": "application/json",
  };
}

function syntheticEmail(penName) {
  const key = createHash("sha256")
    .update(penName.trim().toLowerCase())
    .digest("hex");
  return `pen-${key}@slow-shelf.local`;
}

async function serviceRequest(path, options = {}) {
  const response = await fetch(`${SUPABASE_URL}${path}`, {
    ...options,
    headers: {
      apikey: SUPABASE_SERVICE_ROLE_KEY,
      Authorization: `Bearer ${SUPABASE_SERVICE_ROLE_KEY}`,
      "Content-Type": "application/json",
      ...options.headers,
    },
  });

  if (!response.ok) {
    const detail = await response.text();
    throw new Error(`Supabase service request failed (${response.status}): ${detail}`);
  }

  const text = await response.text();
  return text ? JSON.parse(text) : null;
}

async function profileExists(penName) {
  const key = penName.trim().toLowerCase();
  const profiles = await serviceRequest(
    `/rest/v1/profiles?select=user_id&pen_name_key=eq.${encodeURIComponent(key)}`,
  );
  return profiles.length > 0;
}

async function createProfile(userId, penName) {
  await serviceRequest("/rest/v1/profiles", {
    method: "POST",
    headers: { Prefer: "return=minimal" },
    body: JSON.stringify({
      user_id: userId,
      pen_name: penName,
      pen_name_key: penName.trim().toLowerCase(),
    }),
  });
}

async function deleteAdminUser(userId) {
  await serviceRequest(`/auth/v1/admin/users/${userId}`, {
    method: "DELETE",
  });
}

async function authRequest(path, options = {}) {
  const response = await fetch(`${SUPABASE_URL}/auth/v1/${path}`, {
    ...options,
    headers: {
      ...authHeaders(options.token),
      ...options.headers,
    },
  });
  const data = await response.json();

  if (!response.ok) {
    const error = new Error(
      data.msg || data.error_description || "Supabase Auth request failed.",
    );
    error.status =
      path === "user" && (response.status === 401 || response.status === 403)
        ? 401
        : response.status;
    throw error;
  }

  return data;
}

function normalizeUser(user) {
  return {
    id: user.id,
    email: user.email,
    name: user.user_metadata?.pen_name || "",
  };
}

module.exports = async (req, res) => {
  if (
    !SUPABASE_URL ||
    !SUPABASE_ANON_KEY ||
    !SUPABASE_SERVICE_ROLE_KEY
  ) {
    return json(res, 500, {
      error: "Missing SUPABASE_URL or SUPABASE_ANON_KEY on Vercel.",
    });
  }

  try {
    if (req.method === "GET") {
      const token = (req.headers.authorization || "").replace(/^Bearer\s+/i, "");
      if (!token) return json(res, 401, { error: "Missing session." });
      const user = await authRequest("user", { token });
      return json(res, 200, { user: normalizeUser(user) });
    }

    if (req.method === "POST") {
      let payload;
      try {
        payload = parseBody(req.body);
      } catch (error) {
        return json(res, 400, { error: "Invalid JSON." });
      }

      if (payload.action === "signup") {
        const penName = payload.name?.trim();
        if (!penName || penName.length > 30) {
          return json(res, 400, { error: "Enter a valid pen name." });
        }
        if (await profileExists(penName)) {
          return json(res, 409, {
            error: "That pen name is already in use.",
          });
        }

        const email = syntheticEmail(penName);
        let user;
        try {
          user = await authRequest("admin/users", {
            method: "POST",
            token: SUPABASE_SERVICE_ROLE_KEY,
            body: JSON.stringify({
              email,
              password: payload.password,
              email_confirm: true,
              user_metadata: { pen_name: penName },
            }),
          });
          await createProfile(user.id, penName);
        } catch (error) {
          if (user?.id) await deleteAdminUser(user.id);
          throw error;
        }

        const data = await authRequest("token?grant_type=password", {
          method: "POST",
          body: JSON.stringify({
            email,
            password: payload.password,
          }),
        });

        return json(res, 200, {
          access_token: data.access_token,
          refresh_token: data.refresh_token,
          expires_at: data.expires_at,
          user: normalizeUser(data.user),
        });
      }

      if (payload.action === "login") {
        const penName = payload.pen_name?.trim();
        if (!penName) {
          return json(res, 400, { error: "Enter your pen name." });
        }
        const data = await authRequest("token?grant_type=password", {
          method: "POST",
          body: JSON.stringify({
            email: syntheticEmail(penName),
            password: payload.password,
          }),
        });
        return json(res, 200, {
          access_token: data.access_token,
          refresh_token: data.refresh_token,
          expires_at: data.expires_at,
          user: normalizeUser(data.user),
        });
      }

      return json(res, 400, { error: "Unknown auth action." });
    }

    res.setHeader("Allow", "GET, POST");
    return json(res, 405, { error: "Method not allowed." });
  } catch (error) {
    console.error(error);
    return json(res, error.status || 500, {
      error: error.status ? error.message : "Supabase Auth request failed.",
    });
  }
};
