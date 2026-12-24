"use client";

import { useState, type PointerEvent } from "react";
import Link from "next/link";
import { motion } from "framer-motion";
import { ArrowRight, CalendarDays, Sparkles } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { blogPosts, type BlogPost } from "@/lib/public-data";

type BlogCardProps = {
  post: BlogPost;
  index: number;
};

function InteractiveBlogCard({ post, index }: BlogCardProps) {
  const [pointer, setPointer] = useState({ x: 50, y: 50, active: false });
  const [pressed, setPressed] = useState(false);

  const updatePointer = (event: PointerEvent<HTMLElement>) => {
    const rect = event.currentTarget.getBoundingClientRect();
    const x = ((event.clientX - rect.left) / rect.width) * 100;
    const y = ((event.clientY - rect.top) / rect.height) * 100;
    setPointer({ x, y, active: true });
  };

  return (
    <motion.article
      initial={{ opacity: 0, y: 24 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 0.12 }}
      transition={{ duration: 0.45, ease: "easeOut", delay: index * 0.08 }}
      whileHover={{ y: -8, scale: 1.015 }}
      whileTap={{ scale: 0.975 }}
      onPointerMove={updatePointer}
      onPointerEnter={updatePointer}
      onPointerDown={(event) => {
        updatePointer(event);
        setPressed(true);
      }}
      onPointerUp={() => setPressed(false)}
      onPointerCancel={() => {
        setPressed(false);
        setPointer((prev) => ({ ...prev, active: false }));
      }}
      onPointerLeave={() => {
        setPressed(false);
        setPointer((prev) => ({ ...prev, active: false }));
      }}
      className={`group relative flex h-full touch-manipulation flex-col overflow-hidden rounded-2xl border bg-white shadow-sm transition-all duration-300 dark:bg-slate-900 ${
        pressed
          ? "border-emerald-500 shadow-lg shadow-emerald-500/20 ring-2 ring-emerald-400/40"
          : "border-slate-200 hover:border-emerald-400/70 hover:shadow-xl hover:shadow-emerald-500/15 dark:border-slate-700 dark:hover:border-emerald-500/60"
      }`}
    >
      {/* Subtle hive (honeycomb) texture revealed on hover / touch */}
      <div
        aria-hidden="true"
        className={`blog-hive-pattern pointer-events-none absolute inset-0 z-0 transition-opacity duration-500 ${
          pointer.active || pressed ? "opacity-100" : "opacity-0 group-hover:opacity-100"
        }`}
      />

      {/* Interactive pointer / touch spotlight */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 z-0 transition-opacity duration-300"
        style={{
          opacity: pointer.active || pressed ? 1 : 0,
          background: `radial-gradient(320px circle at ${pointer.x}% ${pointer.y}%, rgba(16, 185, 129, 0.16), transparent 70%)`,
        }}
      />

      <div className="relative z-10 overflow-hidden">
        <img
          src={post.image}
          alt={post.title}
          className="h-52 w-full object-cover transition-transform duration-500 ease-out group-hover:scale-105 group-active:scale-105"
        />
        <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-slate-950/60 via-slate-950/10 to-transparent opacity-70 transition-opacity duration-300 group-hover:opacity-90" />
        <div className="absolute left-4 top-4 flex items-center gap-2">
          <Badge className="border border-white/20 bg-slate-950/75 text-white backdrop-blur-md">
            <Sparkles className="mr-1 h-3 w-3 text-emerald-300" />
            {post.category}
          </Badge>
        </div>
      </div>

      <div className="relative z-10 flex flex-1 flex-col p-6">
        <div className="flex items-center gap-2 text-xs font-medium text-slate-500 dark:text-slate-400">
          <CalendarDays className="h-3.5 w-3.5 text-emerald-600 dark:text-emerald-400" />
          <span>{post.publishedAt}</span>
          <span>·</span>
          <span>{post.readTime}</span>
        </div>

        <h3 className="mt-3 text-xl font-semibold text-slate-950 transition-colors duration-200 group-hover:text-emerald-700 dark:text-white dark:group-hover:text-emerald-300">
          {post.title}
        </h3>

        <p className="mt-3 flex-1 text-sm leading-6 text-slate-600 dark:text-slate-300">
          {post.excerpt}
        </p>

        <Button
          asChild
          variant="outline"
          className="mt-6 w-full border-slate-200 bg-white/80 transition-all duration-200 group-hover:border-emerald-500 group-hover:bg-emerald-600 group-hover:text-white dark:border-slate-700 dark:bg-slate-950/60 dark:group-hover:border-emerald-500 dark:group-hover:bg-emerald-600"
        >
          <Link href={`/blogs/${post.slug}`}>
            Read article
            <ArrowRight className="h-4 w-4 transition-transform duration-200 group-hover:translate-x-1" />
          </Link>
        </Button>
      </div>
    </motion.article>
  );
}

export function HomeBlogs() {
  return (
    <div className="grid gap-6 md:grid-cols-3">
      {blogPosts.map((post, index) => (
        <InteractiveBlogCard key={post.slug} post={post} index={index} />
      ))}
    </div>
  );
}
