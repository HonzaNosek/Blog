import { type RouteConfig, index, route } from "@react-router/dev/routes";

export default [
  index("routes/home.tsx"),
  route("prihlaseni", "routes/login.tsx"),
  route("clanky/:slug", "routes/article.tsx"),
  route("sprava", "routes/admin.tsx"),
  route("sprava/clanky/novy", "routes/new-post.tsx"),
  route("sprava/clanky/:id/upravit", "routes/edit-post.tsx"),
] satisfies RouteConfig;
