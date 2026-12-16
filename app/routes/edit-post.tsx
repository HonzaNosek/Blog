import { Link, redirect, useActionData, useLoaderData } from "react-router";
import type { Route } from "./+types/edit-post";
import { PostForm } from "../components/post-form";
import { assertSameOrigin, requireEditor } from "../auth.server";
import {
  findPostById,
  isUniqueViolation,
  updatePost,
} from "../db.server";
import { parsePostInput } from "../post-validation";

function getId(value: string | undefined) {
  if (!value || !/^[1-9]\d*$/.test(value)) {
    throw new Response("Not Found", { status: 404 });
  }
  const id = Number(value);
  if (!Number.isSafeInteger(id)) throw new Response("Not Found", { status: 404 });
  return id;
}

export async function loader({ request, params }: Route.LoaderArgs) {
  await requireEditor(request);
  const post = await findPostById(getId(params.id));
  if (!post) throw new Response("Not Found", { status: 404 });
  return { post };
}

export async function action({ request, params }: Route.ActionArgs) {
  assertSameOrigin(request);
  await requireEditor(request);
  const id = getId(params.id);
  const formData = await request.formData();
  const result = parsePostInput(formData);
  if (!result.success) return result;

  try {
    if (!(await updatePost({ id, ...result.input }))) {
      throw new Response("Not Found", { status: 404 });
    }
    return redirect(`/clanky/${result.input.slug}`);
  } catch (error) {
    if (isUniqueViolation(error)) {
      return {
        success: false as const,
        error: "Článek s podobným nadpisem už existuje. Změň nadpis a zkus to znovu.",
        values: {
          title: result.input.title,
          excerpt: result.input.excerpt,
          content: result.input.content,
        },
      };
    }
    throw error;
  }
}

export function meta({}: Route.MetaArgs) {
  return [{ title: "Upravit článek — Mezi řádky" }];
}

export default function EditPost() {
  const { post } = useLoaderData<typeof loader>();
  const actionData = useActionData<typeof action>();
  const actionValues = actionData && !actionData.success ? actionData.values : undefined;

  return (
    <main className="editor-page">
      <header className="account-header">
        <Link className="brand" to="/">
          <span aria-hidden="true" className="brand-mark">m.</span>
          <span>mezi řádky</span>
        </Link>
        <Link className="text-link" to="/sprava">← Zpět do správy</Link>
      </header>
      <section className="editor-content">
        <p className="section-index">ÚPRAVA ČLÁNKU</p>
        <h1>Upravit příběh<span>.</span></h1>
        <p className="admin-intro">Změna nadpisu změní i adresu článku.</p>
        <PostForm
          error={actionData && !actionData.success ? actionData.error : undefined}
          initialValues={actionValues ?? post}
          submitLabel="Uložit změny"
        />
      </section>
    </main>
  );
}
