import { neon } from "@neondatabase/serverless";

export type BlogPost = {
  id: number;
  slug: string;
  title: string;
  excerpt: string;
  content: string;
  authorName: string;
  createdAt: string;
  updatedAt: string;
};

export type BlogPostSummary = Omit<BlogPost, "content">;

export type BlogUser = {
  slot: number;
  email: string;
  displayName: string;
  passwordHash: string;
};

type DatabaseRow = Record<string, unknown>;

function getSql() {
  const connectionString = process.env.DATABASE_URL;
  if (!connectionString) {
    throw new Error("Missing required environment variable: DATABASE_URL");
  }

  return neon(connectionString);
}

function dateToIso(value: unknown) {
  const date = value instanceof Date ? value : new Date(String(value));
  if (Number.isNaN(date.getTime())) {
    throw new Error("The database returned an invalid timestamp.");
  }
  return date.toISOString();
}

function toPost(row: DatabaseRow): BlogPost {
  return {
    id: Number(row.id),
    slug: String(row.slug),
    title: String(row.title),
    excerpt: String(row.excerpt),
    content: String(row.content),
    authorName: String(row.author_name),
    createdAt: dateToIso(row.created_at),
    updatedAt: dateToIso(row.updated_at),
  };
}

function toPostSummary(row: DatabaseRow): BlogPostSummary {
  return {
    id: Number(row.id),
    slug: String(row.slug),
    title: String(row.title),
    excerpt: String(row.excerpt),
    authorName: String(row.author_name),
    createdAt: dateToIso(row.created_at),
    updatedAt: dateToIso(row.updated_at),
  };
}

export async function listPosts() {
  const sql = getSql();
  const rows = await sql`
    SELECT p.id, p.slug, p.title, p.excerpt,
      u.display_name AS author_name, p.created_at, p.updated_at
    FROM blog_posts p
    JOIN blog_users u ON u.slot = p.author_slot
    ORDER BY p.created_at DESC
  `;
  return rows.map(toPostSummary);
}

export async function findPostBySlug(slug: string) {
  const sql = getSql();
  const rows = await sql`
    SELECT p.id, p.slug, p.title, p.excerpt, p.content,
      u.display_name AS author_name, p.created_at, p.updated_at
    FROM blog_posts p
    JOIN blog_users u ON u.slot = p.author_slot
    WHERE p.slug = ${slug}
    LIMIT 1
  `;
  return rows[0] ? toPost(rows[0]) : null;
}

export async function findPostById(id: number) {
  const sql = getSql();
  const rows = await sql`
    SELECT p.id, p.slug, p.title, p.excerpt, p.content,
      u.display_name AS author_name, p.created_at, p.updated_at
    FROM blog_posts p
    JOIN blog_users u ON u.slot = p.author_slot
    WHERE p.id = ${id}
    LIMIT 1
  `;
  return rows[0] ? toPost(rows[0]) : null;
}

export async function createPost(input: {
  slug: string;
  title: string;
  excerpt: string;
  content: string;
  authorSlot: number;
}) {
  const sql = getSql();
  const rows = await sql`
    INSERT INTO blog_posts (slug, title, excerpt, content, author_slot)
    VALUES (${input.slug}, ${input.title}, ${input.excerpt}, ${input.content}, ${input.authorSlot})
    RETURNING id, slug, title, excerpt, content, created_at, updated_at
  `;
  if (!rows[0]) {
    throw new Error("The new article was not returned by the database.");
  }
  return { slug: String(rows[0].slug) };
}

export async function updatePost(input: {
  id: number;
  slug: string;
  title: string;
  excerpt: string;
  content: string;
}) {
  const sql = getSql();
  const rows = await sql`
    UPDATE blog_posts
    SET slug = ${input.slug}, title = ${input.title}, excerpt = ${input.excerpt},
      content = ${input.content}, updated_at = now()
    WHERE id = ${input.id}
    RETURNING id
  `;
  return rows.length > 0;
}

export async function deletePost(id: number) {
  const sql = getSql();
  const rows = await sql`
    DELETE FROM blog_posts
    WHERE id = ${id}
    RETURNING id
  `;
  return rows.length > 0;
}

export async function findUserByEmail(email: string): Promise<BlogUser | null> {
  const sql = getSql();
  const rows = await sql`
    SELECT slot, email, display_name, password_hash
    FROM blog_users
    WHERE email = ${email}
    LIMIT 1
  `;
  const row = rows[0];
  if (!row) return null;

  return {
    slot: Number(row.slot),
    email: String(row.email),
    displayName: String(row.display_name),
    passwordHash: String(row.password_hash),
  };
}

export async function isLoginRateLimited(email: string) {
  const sql = getSql();
  const rows = await sql`
    SELECT COUNT(*) AS attempts
    FROM blog_login_attempts
    WHERE email = ${email}
      AND attempted_at > now() - interval '15 minutes'
  `;
  return Number(rows[0]?.attempts ?? 0) >= 10;
}

export async function recordFailedLogin(email: string) {
  const sql = getSql();
  await sql`INSERT INTO blog_login_attempts (email) VALUES (${email})`;
  await sql`
    DELETE FROM blog_login_attempts
    WHERE attempted_at < now() - interval '1 day'
  `;
}

export async function clearLoginAttempts(email: string) {
  const sql = getSql();
  await sql`DELETE FROM blog_login_attempts WHERE email = ${email}`;
}

export function isUniqueViolation(error: unknown) {
  return (
    typeof error === "object" &&
    error !== null &&
    "code" in error &&
    error.code === "23505"
  );
}
