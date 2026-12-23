"use client";

import { useEffect, useState } from "react";
import { useLocale } from "next-intl";
import { Card, CardHeader, CardTitle, CardFooter } from "@/components/ui/card";
import { formatDate } from "@/util/date-utils";
import { Calendar } from "lucide-react";
import { LoadingPosts } from "./loading-posts";
import type { ReactNode } from "react";

type Post = { title: string; href: string; image: string | null; date: string };
function httpsUrl(value: string | null): string | null {
  try {
    const url = new URL(value ?? "");
    return url.protocol === "https:" ? url.href : null;
  } catch {
    return null;
  }
}

function parseFeed(xml: string): Post[] {
  const doc = new DOMParser().parseFromString(xml, "application/xml");
  if (doc.querySelector("parsererror")) throw new Error("Invalid Medium feed");
  const posts: Post[] = [];
  for (const item of Array.from(doc.querySelectorAll("item"))) {
    const title = item.querySelector("title")?.textContent?.trim() ?? "";
    const href = httpsUrl(
      item.querySelector("link")?.textContent?.trim() ?? null,
    );
    const date = item.querySelector("pubDate")?.textContent?.trim() ?? "";
    const content =
      item.getElementsByTagNameNS(
        "http://purl.org/rss/1.0/modules/content/",
        "encoded",
      )[0]?.textContent ?? "";
    const image = httpsUrl(
      new DOMParser()
        .parseFromString(content, "text/html")
        .querySelector("img")
        ?.getAttribute("src") ?? null,
    );
    if (title && href) posts.push({ title, href, date, image });
  }
  return posts
    .sort((a, b) => (Date.parse(b.date) || 0) - (Date.parse(a.date) || 0))
    .slice(0, 3);
}

export function PostCards({
  xml,
  errorFallback,
}: {
  xml: string;
  errorFallback: ReactNode;
}) {
  const locale = useLocale();
  const [posts, setPosts] = useState<Post[] | null>(null);
  const [failed, setFailed] = useState(false);
  useEffect(() => {
    try {
      setPosts(parseFeed(xml));
    } catch {
      setFailed(true);
    }
  }, [xml]);
  if (failed || (posts && posts.length === 0)) return errorFallback;
  if (!posts) return <LoadingPosts />;
  return posts.map((post) => (
    <a key={post.href} href={post.href} className="group block w-90 max-w-sm">
      <Card className="min-h-90 max-h-90 h-full pt-0 overflow-hidden transition-all duration-200 hover:shadow-xl hover:-translate-y-2 hover:border-primary/50">
        {post.image ? (
          <img
            src={post.image}
            alt=""
            className="aspect-video w-full object-cover brightness-80 group-hover:brightness-100 transition-all duration-200"
          />
        ) : (
          <div className="aspect-video w-full bg-muted" />
        )}
        <CardHeader>
          <CardTitle>{post.title}</CardTitle>
        </CardHeader>
        <CardFooter className="mt-auto text-muted-foreground">
          <Calendar size={16} className="mr-2" />
          {Number.isNaN(Date.parse(post.date))
            ? null
            : formatDate(new Date(post.date), locale)}
        </CardFooter>
      </Card>
    </a>
  ));
}
