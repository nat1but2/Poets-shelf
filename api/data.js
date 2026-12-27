const SUPABASE_URL = process.env.SUPABASE_URL;
const SUPABASE_SERVICE_ROLE_KEY =
  process.env.SUPABASE_SERVICE_ROLE_KEY;
const SUPABASE_ANON_KEY = process.env.SUPABASE_ANON_KEY;

const SUPABASE_HEADERS = {
  apikey: SUPABASE_SERVICE_ROLE_KEY,
  Authorization: `Bearer ${SUPABASE_SERVICE_ROLE_KEY}`,
};

const MAX_BODY_LENGTH = 500000;
const MAX_COVER_LENGTH = 500000;
const MAX_FONT_LENGTH = 500;

function json(res, status, data) {
  res.status(status).json(data);
}

function parseBody(body) {
  return typeof body === "string" ? JSON.parse(body) : body || {};
}

function validString(value, maxLength) {
  return (
    typeof value === "string" &&
    value.trim().length > 0 &&
    value.length <= maxLength
  );
}

function validCover(value) {
  return (
    typeof value === "string" &&
    value.length <= MAX_COVER_LENGTH &&
    (value === "" ||
      (value.startsWith("data:image/jpeg;base64,") &&
        value.length > "data:image/jpeg;base64,".length))
  );
}

function validFont(value) {
  return (
    typeof value === "string" &&
    value.trim().length > 0 &&
    value.length <= MAX_FONT_LENGTH
  );
}

function validAt(value) {
  return typeof value === "number" && Number.isFinite(value) && value > 0;
}

function validId(value) {
  return (
    (typeof value === "number" &&
      Number.isSafeInteger(value) &&
      value > 0) ||
    (typeof value === "string" && /^[1-9][0-9]*$/.test(value))
  );
}

const optional = (value, max) =>
  typeof value === "string" && value.length <= max;
const validPosition = (n) => Number.isSafeInteger(n) && n >= 0 && n < 100000;
const fail = (status, message) =>
  Object.assign(new Error(message), { status });

function validPoem(p) {
  return (
    p &&
    optional(p.title, 80) &&
    validString(p.body, MAX_BODY_LENGTH) &&
    validCover(p.cover) &&
    validFont(p.font) &&
    validAt(p.at) &&
    (p.section === undefined || optional(p.section, 40)) &&
    (p.position === undefined || validPosition(p.position))
  );
}

function validBook(b) {
  return (
    b &&
    validString(b.title, 80) &&
    validCover(b.cover) &&
    optional(b.font, MAX_FONT_LENGTH)
  );
}

function validComment(c) {
  return (
    c &&
    validString(c.poem, 200) &&
    validString(c.name, 30) &&
    validString(c.text, 1000) &&
    validAt(c.at)
  );
}

async function supabase(path, options = {}) {
  const response = await fetch(`${SUPABASE_URL}/rest/v1/${path}`, {
    ...options,
    headers: {
      ...SUPABASE_HEADERS,
      ...options.headers,
    },
  });

  if (!response.ok) {
    await response.text();
    throw new Error(`Supabase request failed (${response.status})`);
  }

  return response;
}

// Supabase returns a limited number of rows per request (1000 by default),
// so keep asking until a page comes back empty
async function selectAll(path) {
  const rows = [];
  for (;;) {
    const page = await select(`${path}&limit=1000&offset=${rows.length}`);
    if (!page.length) return rows;
    rows.push(...page);
  }
}

async function getData() {
  const [booksResponse, poemsResponse, comments] = await Promise.all([
    supabase("books?select=id,user_id,poet,title,cover,font,at&order=at.asc"),
    supabase(
      "poems?select=id,poet,title,body,cover,font,at,user_id,book_id,position,section&order=at.asc",
    ),
    selectAll("comments?select=poem,name,text,at&order=at.asc,name.asc,poem.asc,text.asc"),
  ]);
  const [books, poems] = await Promise.all([
    booksResponse.json(),
    poemsResponse.json(),
  ]);
  return { books, poems, comments };
}

async function insert(table, row) {
  const response = await supabase(table, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Prefer: "return=representation",
    },
    body: JSON.stringify(row),
  });
  return (await response.json())[0];
}

async function select(path) {
  return (await supabase(path)).json();
}

// the pen name comes from the account, never from the browser
async function penName(userId) {
  const [profile] = await select(
    `profiles?select=pen_name&user_id=eq.${encodeURIComponent(userId)}`,
  );
  if (!profile) throw fail(403, "No pen name found for this account.");
  return profile.pen_name;
}

async function addBook(row, userId) {
  if (!validBook(row)) throw fail(400, "Invalid book.");
  const { title, cover, font } = row;
  const poet = await penName(userId);
  return insert("books", {
    user_id: userId,
    poet,
    title,
    cover,
    font,
    at: Date.now(),
  });
}

async function addPoem(row, userId) {
  if (!validPoem(row)) throw fail(400, "Invalid poem.");
  const mine = `user_id=eq.${encodeURIComponent(userId)}`;
  let book;
  if (row.book_id !== undefined) {
    if (!validId(row.book_id)) throw fail(400, "Invalid book id.");
    [book] = await select(`books?select=id,poet&id=eq.${row.book_id}&${mine}`);
    if (!book) throw fail(404, "Book not found or you do not own it.");
  } else {
    // no book named: use the first one, or start one
    [book] = await select(`books?select=id,poet&${mine}&order=id.asc&limit=1`);
    if (!book) {
      const poet = await penName(userId);
      book = await addBook(
        { title: `Poems by ${poet}`, cover: row.cover, font: row.font },
        userId,
      );
    }
  }
  let { position } = row;
  if (position === undefined) {
    const [last] = await select(
      `poems?select=position&book_id=eq.${book.id}&order=position.desc&limit=1`,
    );
    position = (last?.position || 0) + 1;
  }
  const { title, body, cover, font, at, section = "" } = row;
  return insert("poems", {
    user_id: userId,
    poet: book.poet,
    book_id: book.id,
    position,
    section,
    title,
    body,
    cover,
    font,
    at,
  });
}

async function authenticatedUser(req) {
  const token = (req.headers.authorization || "").replace(/^Bearer\s+/i, "");
  if (!token) {
    const error = new Error("Missing session.");
    error.status = 401;
    throw error;
  }

  const response = await fetch(`${SUPABASE_URL}/auth/v1/user`, {
    headers: {
      apikey: SUPABASE_ANON_KEY,
      Authorization: `Bearer ${token}`,
    },
  });

  if (!response.ok) {
    const error = new Error("Invalid session.");
    error.status = 401;
    throw error;
  }

  return response.json();
}

function poemFilter(payload, userId) {
  if (payload.id !== undefined && payload.id !== null) {
    if (!validId(payload.id)) {
      const error = new Error("Invalid poem id.");
      error.status = 400;
      throw error;
    }
    return `id=eq.${encodeURIComponent(String(payload.id))}&user_id=eq.${encodeURIComponent(userId)}`;
  }

  if (!validAt(payload.at)) {
    const error = new Error("A poem id or valid at value is required.");
    error.status = 400;
    throw error;
  }
  return `at=eq.${encodeURIComponent(String(payload.at))}&user_id=eq.${encodeURIComponent(userId)}`;
}

async function updatePoem(payload, userId) {
  const p = payload.row;
  if (!p || !validPoem({ ...p, at: 1 })) throw fail(400, "Invalid poem update.");

  const filter = poemFilter(payload, userId);
  const response = await supabase(`poems?${filter}`, {
    method: "PATCH",
    headers: {
      "Content-Type": "application/json",
      Prefer: "return=representation",
    },
    // position and section are left alone when not sent
    body: JSON.stringify({
      title: p.title,
      body: p.body,
      cover: p.cover,
      font: p.font,
      position: p.position,
      section: p.section,
    }),
  });
  const rows = await response.json();

  if (!Array.isArray(rows) || rows.length === 0) {
    throw fail(404, "Poem not found or you do not own it.");
  }

  return rows[0];
}

async function changeBook(method, payload, userId) {
  if (!validId(payload.id)) throw fail(400, "Invalid book id.");
  const filter = `id=eq.${payload.id}&user_id=eq.${encodeURIComponent(userId)}`;
  let body;
  if (method === "PATCH") {
    if (!validBook(payload.row)) throw fail(400, "Invalid book.");
    const { title, cover, font } = payload.row;
    body = JSON.stringify({ title, cover, font });
  } else {
    // only an empty book can be removed, so no poem is lost by accident
    const pages = await select(
      `poems?select=id&book_id=eq.${payload.id}&limit=1`,
    );
    if (pages.length) throw fail(409, "Remove the book's poems first.");
  }
  const response = await supabase(`books?${filter}`, {
    method,
    headers: {
      "Content-Type": "application/json",
      Prefer: "return=representation",
    },
    body,
  });
  const [book] = await response.json();
  if (!book) throw fail(404, "Book not found or you do not own it.");
  return book;
}

async function deletePoem(payload, userId) {
  const filter = poemFilter(payload, userId);
  const response = await supabase(`poems?${filter}`, {
    method: "DELETE",
    headers: {
      Prefer: "return=representation",
    },
  });
  const rows = await response.json();

  if (!Array.isArray(rows) || rows.length === 0) {
    const error = new Error("Poem not found or you do not own it.");
    error.status = 404;
    throw error;
  }

  return rows[0];
}

module.exports = async (req, res) => {
  if (
    !SUPABASE_URL ||
    !SUPABASE_SERVICE_ROLE_KEY ||
    !SUPABASE_ANON_KEY
  ) {
    return json(res, 500, {
      error: "Supabase configuration is incomplete.",
    });
  }

  try {
    if (req.method === "GET") {
      return json(res, 200, await getData());
    }

    let payload;
    try {
      payload = parseBody(req.body);
    } catch (error) {
      return json(res, 400, { error: "Invalid JSON." });
    }

    if (req.method === "POST") {
      const { table, row } = payload;
      if (!["books", "poems", "comments"].includes(table)) {
        return json(res, 400, { error: "Unknown table." });
      }
      if (!row || typeof row !== "object") {
        return json(res, 400, { error: "A row is required." });
      }
      if (table === "comments") {
        if (!validComment(row)) throw fail(400, "Invalid comment.");
        const { poem, name, text, at } = row;
        await insert("comments", { poem, name, text, at });
        return json(res, 201, { ok: true });
      }
      const authUser = await authenticatedUser(req);
      const made =
        table === "books"
          ? await addBook(row, authUser.id)
          : await addPoem(row, authUser.id);
      return json(res, 201, { ok: true, id: made.id });
    }

    if (req.method === "PATCH" || req.method === "DELETE") {
      const { table } = payload;
      if (table !== "poems" && table !== "books") {
        return json(res, 400, {
          error: "Only books and poems can be updated or deleted.",
        });
      }

      const authUser = await authenticatedUser(req);
      if (table === "books") {
        const book = await changeBook(req.method, payload, authUser.id);
        return json(res, 200, { ok: true, book });
      }
      const poem =
        req.method === "PATCH"
          ? await updatePoem(payload, authUser.id)
          : await deletePoem(payload, authUser.id);
      return json(res, 200, { ok: true, poem });
    }

    res.setHeader("Allow", "GET, POST, PATCH, DELETE");
    return json(res, 405, { error: "Method not allowed." });
  } catch (error) {
    console.error(error);
    return json(res, error.status || 500, {
      error: error.status ? error.message : "Supabase request failed.",
    });
  }
};