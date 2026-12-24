"use client";

import { motion } from "framer-motion";
import { Quote } from "lucide-react";
import { RatingStars } from "@/components/reviews/RatingStars";
import { reviewHighlights } from "@/lib/public-data";
import { useGetReviewsQuery } from "@/redux/features/review/reviewApi";

type DisplayReview = {
  id: string;
  rating: number;
  text: string;
  author: string;
  subtitle: string;
};

function getInitials(name: string) {
  return name
    .split(" ")
    .map((part) => part[0])
    .join("")
    .slice(0, 2)
    .toUpperCase();
}

export function PatientReviews() {
  const { data, isLoading } = useGetReviewsQuery({ limit: 8 });
  const apiReviews = data?.data ?? [];

  const baseReviews: DisplayReview[] =
    apiReviews.length > 0
      ? apiReviews.map((review) => ({
          id: review.id,
          rating: review.rating,
          text: review.comment || "Helpful, clear, and reassuring consultation.",
          author: review.patient?.name ?? "Verified patient",
          subtitle: review.doctor?.name ? `For ${review.doctor.name}` : "Verified care visit",
        }))
      : reviewHighlights.map((review) => ({
          id: review.name,
          rating: review.rating,
          text: review.text,
          author: review.name,
          subtitle: review.role,
        }));

  // Ensure the marquee track is wide enough to loop smoothly even with 1-3 live reviews.
  const paddedReviews: DisplayReview[] = [...baseReviews];
  while (paddedReviews.length > 0 && paddedReviews.length < 4) {
    paddedReviews.push(
      ...baseReviews.map((item, index) => ({
        ...item,
        id: `${item.id}-repeat-${paddedReviews.length}-${index}`,
      })),
    );
  }

  const marqueeItems = [...paddedReviews, ...paddedReviews];

  if (isLoading) {
    return (
      <div className="grid gap-4 md:grid-cols-3">
        {Array.from({ length: 3 }).map((_, index) => (
          <div
            key={index}
            className="h-56 animate-pulse rounded-2xl border border-white/10 bg-white/5"
          />
        ))}
      </div>
    );
  }

  return (
    <div className="review-marquee-wrapper relative overflow-hidden py-3">
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-y-0 left-0 z-10 w-12 bg-gradient-to-r from-slate-950 via-slate-950/75 to-transparent sm:w-24"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-y-0 right-0 z-10 w-12 bg-gradient-to-l from-slate-950 via-slate-950/75 to-transparent sm:w-24"
      />

      <div className="review-marquee-track gap-5">
        {marqueeItems.map((review, index) => (
          <motion.article
            key={`${review.id}-${index}`}
            whileHover={{ y: -6, scale: 1.02 }}
            whileTap={{ scale: 0.98 }}
            transition={{ type: "spring", stiffness: 320, damping: 24 }}
            className="group relative flex w-[300px] shrink-0 touch-manipulation flex-col justify-between overflow-hidden rounded-2xl border border-white/10 bg-white/[0.06] p-6 backdrop-blur-md transition-colors duration-300 hover:border-emerald-400/50 hover:bg-white/[0.1] hover:shadow-xl hover:shadow-emerald-500/15 sm:w-[360px]"
          >
            <div
              aria-hidden="true"
              className="pointer-events-none absolute -right-10 -top-10 h-28 w-28 rounded-full bg-emerald-400/10 blur-2xl transition-opacity duration-300 group-hover:bg-emerald-400/20"
            />

            <div>
              <div className="flex items-center justify-between gap-3">
                <div className="flex items-center gap-2 rounded-full border border-white/10 bg-white/5 px-3 py-1">
                  <RatingStars value={review.rating} />
                  <span className="text-xs font-semibold text-emerald-300">
                    {review.rating.toFixed(1)}
                  </span>
                </div>
                <Quote className="h-5 w-5 text-emerald-400/50 transition-transform duration-300 group-hover:scale-110 group-hover:text-emerald-300" />
              </div>

              <p className="mt-5 text-sm leading-7 text-slate-200">
                &ldquo;{review.text}&rdquo;
              </p>
            </div>

            <div className="mt-6 flex items-center gap-3 border-t border-white/10 pt-4">
              <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-gradient-to-br from-emerald-500 to-teal-600 text-xs font-semibold text-white shadow-sm">
                {getInitials(review.author)}
              </span>
              <div className="min-w-0">
                <p className="truncate font-semibold text-white">{review.author}</p>
                <p className="truncate text-xs text-slate-400">{review.subtitle}</p>
              </div>
            </div>
          </motion.article>
        ))}
      </div>
    </div>
  );
}
