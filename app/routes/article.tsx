import { Link, useLoaderData } from "react-router";
import type { Route } from "./+types/article";
import { findPostBySlug } from "../db.server";

export async function loader({ params }: Route.LoaderArgs) {
  if (!params.slug) throw new Response("Not Found", { status: 404 });
  const post = await findPostBySlug(params.slug);
  if (!post) throw new Response("Not Found", { status: 404 });
  return { post };
}

export function meta({}: Route.MetaArgs) {
  return [
    {
      name: "description",
      content: "Článek na blogu Mezi řádky.",
    },
    { title: "Článek — Mezi řádky" },
  ];
}

export default function Article() {
  const { post } = useLoaderData<typeof loader>();

  return (
    <main className="article-page">
      <header className="account-header">
        <Link className="brand" to="/">
          <span aria-hidden="true" className="brand-mark">m.</span>
          <span>mezi řádky</span>
        </Link>
        <Link className="text-link" to="/#clanky">
          Všechny články <span aria-hidden="true">→</span>
        </Link>
      </header>
      <article className="article-content">
        <Link className="article-back" to="/#clanky">← Zpět na články</Link>
        <p className="section-index">PŘÍBĚH / {post.authorName}</p>
        <h1>{post.title}</h1>
        {post.excerpt ? <p className="article-lead">{post.excerpt}</p> : null}
        <p className="article-date">
          {new Intl.DateTimeFormat("cs-CZ", {
            day: "numeric",
            month: "long",
            year: "numeric",
          }).format(new Date(post.createdAt))}
        </p>
        <div className="article-body">{post.content}</div>
      </article>
    </main>
  );
}
