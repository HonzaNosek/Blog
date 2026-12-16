export type PostInput = {
  slug: string;
  title: string;
  excerpt: string;
  content: string;
};

export type PostInputResult =
  | { success: true; input: PostInput }
  | {
      success: false;
      error: string;
      values: Pick<PostInput, "title" | "excerpt" | "content">;
    };

function getText(formData: FormData, key: string) {
  const value = formData.get(key);
  return typeof value === "string" ? value.trim() : "";
}

export function slugFromTitle(title: string) {
  return (
    title
      .normalize("NFD")
      .replace(/\p{Diacritic}/gu, "")
      .toLowerCase()
      .replace(/&/g, " a ")
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/^-|-$/g, "")
      .slice(0, 180)
      .replace(/-$/g, "") || "clanek"
  );
}

export function parsePostInput(formData: FormData): PostInputResult {
  const title = getText(formData, "title");
  const excerpt = getText(formData, "excerpt");
  const content = getText(formData, "content");
  const values = { title, excerpt, content };

  if (title.length < 3 || title.length > 180) {
    return {
      success: false,
      error: "Nadpis musí mít 3 až 180 znaků.",
      values,
    };
  }
  if (excerpt.length > 300) {
    return {
      success: false,
      error: "Perex může mít nejvýše 300 znaků.",
      values,
    };
  }
  if (!content || content.length > 100_000) {
    return {
      success: false,
      error: "Článek musí mít obsah a nejvýše 100 000 znaků.",
      values,
    };
  }

  return {
    success: true,
    input: {
      slug: slugFromTitle(title),
      title,
      excerpt,
      content,
    },
  };
}
