import { PostCards } from "./post-card";
import { ErrorPosts } from "./error-posts";

export async function PostList() {
  const response = await fetch("https://medium.com/feed/@fellipe.silvestre", {
    next: { revalidate: 3600 },
    signal: AbortSignal.timeout(10000),
  });
  if (!response.ok) throw new Error("Medium feed unavailable");
  return (
    <PostCards xml={await response.text()} errorFallback={<ErrorPosts />} />
  );
}
