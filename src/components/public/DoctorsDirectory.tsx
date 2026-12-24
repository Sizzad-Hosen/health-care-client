"use client";

import { FormEvent, useRef, useState } from "react";
import {
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  ChevronUp,
  RefreshCw,
  RotateCcw,
  Search,
  Stethoscope,
  X,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { DoctorCard } from "./DoctorCard";
import {
  useGetDoctorsQuery,
  useGetSpecialtiesQuery,
} from "@/redux/features/public/publicApi";

type Filters = {
  searchTerm: string;
  gender: string;
  specialties: string;
};

const initialFilters: Filters = {
  searchTerm: "",
  gender: "",
  specialties: "",
};

const genderOptions = [
  { value: "", label: "All genders" },
  { value: "MALE", label: "Male" },
  { value: "FEMALE", label: "Female" },
] as const;

const DEFAULT_VISIBLE_SPECIALTIES = 10;

export function DoctorsDirectory({
  initialSearchParams,
}: {
  initialSearchParams?: Partial<Filters>;
}) {
  const initial: Filters = {
    ...initialFilters,
    searchTerm: initialSearchParams?.searchTerm ?? "",
    gender: initialSearchParams?.gender ?? "",
    specialties: initialSearchParams?.specialties ?? "",
  };

  const resultsRef = useRef<HTMLDivElement>(null);
  const [filters, setFilters] = useState<Filters>(initial);
  const [draftSearch, setDraftSearch] = useState<string>(initial.searchTerm);
  const [showAllSpecialties, setShowAllSpecialties] = useState(false);
  const [page, setPage] = useState(1);

  const { data, isLoading, isFetching, isError, refetch } = useGetDoctorsQuery({
    ...filters,
    page,
    limit: 9,
  });
  const {
    data: specialtiesData,
    isLoading: specialtiesLoading,
  } = useGetSpecialtiesQuery();

  const specialtyList = specialtiesData?.data ?? [];
  const doctors = data?.data ?? [];
  const total = data?.meta?.total ?? doctors.length;
  const limit = data?.meta?.limit ?? 9;
  const totalPages = Math.max(1, Math.ceil(total / limit));

  const selectedSpecialtyIndex = specialtyList.findIndex(
    (item) => item.title === filters.specialties,
  );
  const isExpanded =
    showAllSpecialties || selectedSpecialtyIndex >= DEFAULT_VISIBLE_SPECIALTIES;
  const visibleSpecialties = isExpanded
    ? specialtyList
    : specialtyList.slice(0, DEFAULT_VISIBLE_SPECIALTIES);
  const hiddenSpecialtiesCount = Math.max(
    0,
    specialtyList.length - DEFAULT_VISIBLE_SPECIALTIES,
  );

  const hasActiveFilters = Boolean(
    filters.searchTerm.trim() || filters.specialties || filters.gender,
  );

  const onSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setPage(1);
    setFilters((current) => ({
      ...current,
      searchTerm: draftSearch.trim(),
    }));
  };

  const updateFilter = (key: keyof Filters, value: string) => {
    setPage(1);
    if (key === "searchTerm") {
      setDraftSearch(value);
    }
    setFilters((current) => ({
      ...current,
      [key]: value,
    }));
  };

  const reset = () => {
    setDraftSearch("");
    setFilters(initialFilters);
    setPage(1);
  };

  const goToPage = (nextPage: number) => {
    setPage(nextPage);
    resultsRef.current?.scrollIntoView({ behavior: "smooth", block: "start" });
  };

  return (
    <div className="space-y-8">
      {/* Top-Centered Filter Hub */}
      <section
        aria-label="Search and filter doctors"
        className="rounded-3xl border border-slate-200/90 bg-white p-5 shadow-sm sm:p-7 dark:border-slate-800 dark:bg-slate-900"
      >
        {/* Top-Center Specialties Filter */}
        <div className="mx-auto max-w-5xl text-center">
          <p className="text-xs font-semibold uppercase tracking-wider text-emerald-700 dark:text-emerald-300">
            Filter by specialty
          </p>
          <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
            Pick a specialty below to instantly see matching specialists
          </p>

          <div
            role="group"
            aria-label="Filter doctors by specialty"
            className="mt-4 flex flex-wrap items-center justify-center gap-2"
          >
            <button
              type="button"
              aria-pressed={filters.specialties === ""}
              onClick={() => updateFilter("specialties", "")}
              className={`inline-flex items-center gap-2 rounded-full border px-4 py-2 text-sm font-medium transition-all duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-500 focus-visible:ring-offset-2 ${
                filters.specialties === ""
                  ? "border-emerald-600 bg-emerald-600 text-white shadow-sm shadow-emerald-600/25"
                  : "border-slate-200 bg-slate-50/80 text-slate-700 hover:border-emerald-400 hover:bg-emerald-50 hover:text-emerald-800 dark:border-slate-700 dark:bg-slate-950 dark:text-slate-200 dark:hover:border-emerald-500/70 dark:hover:bg-emerald-950/60 dark:hover:text-emerald-200"
              }`}
            >
              <Stethoscope className="h-4 w-4 shrink-0" aria-hidden="true" />
              All Specialties
            </button>

            {specialtiesLoading
              ? Array.from({ length: 8 }).map((_, index) => (
                  <span
                    key={index}
                    className="h-9 w-28 animate-pulse rounded-full bg-slate-100 dark:bg-slate-800"
                  />
                ))
              : visibleSpecialties.map((specialty) => {
                  const isActive = filters.specialties === specialty.title;
                  return (
                    <button
                      key={specialty.id}
                      type="button"
                      aria-pressed={isActive}
                      onClick={() =>
                        updateFilter("specialties", isActive ? "" : specialty.title)
                      }
                      className={`inline-flex items-center gap-2 rounded-full border px-4 py-2 text-sm font-medium transition-all duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-500 focus-visible:ring-offset-2 ${
                        isActive
                          ? "border-emerald-600 bg-emerald-600 text-white shadow-sm shadow-emerald-600/25"
                          : "border-slate-200 bg-slate-50/80 text-slate-700 hover:border-emerald-400 hover:bg-emerald-50 hover:text-emerald-800 dark:border-slate-700 dark:bg-slate-950 dark:text-slate-200 dark:hover:border-emerald-500/70 dark:hover:bg-emerald-950/60 dark:hover:text-emerald-200"
                      }`}
                    >
                      {specialty.icon ? (
                        <img
                          src={specialty.icon}
                          alt=""
                          aria-hidden="true"
                          className={`h-4 w-4 shrink-0 object-contain ${
                            isActive ? "brightness-0 invert" : ""
                          }`}
                        />
                      ) : (
                        <Stethoscope className="h-4 w-4 shrink-0" aria-hidden="true" />
                      )}
                      <span>{specialty.title}</span>
                    </button>
                  );
                })}

            {!specialtiesLoading && hiddenSpecialtiesCount > 0 ? (
              <button
                type="button"
                aria-expanded={isExpanded}
                onClick={() => setShowAllSpecialties((current) => !current)}
                className="inline-flex items-center gap-1.5 rounded-full border border-dashed border-emerald-300 bg-emerald-50/60 px-4 py-2 text-sm font-medium text-emerald-800 transition-colors hover:border-emerald-500 hover:bg-emerald-100/70 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-500 focus-visible:ring-offset-2 dark:border-emerald-800 dark:bg-emerald-950/40 dark:text-emerald-300 dark:hover:bg-emerald-950/80"
              >
                {isExpanded ? (
                  <>
                    Show less
                    <ChevronUp className="h-4 w-4" aria-hidden="true" />
                  </>
                ) : (
                  <>
                    +{hiddenSpecialtiesCount} more specialties
                    <ChevronDown className="h-4 w-4" aria-hidden="true" />
                  </>
                )}
              </button>
            ) : null}
          </div>
        </div>

        {/* Centered Search & Gender Controls */}
        <form
          role="search"
          aria-label="Search doctors by keyword and gender"
          onSubmit={onSubmit}
          className="mx-auto mt-6 flex max-w-4xl flex-col gap-3 border-t border-slate-100 pt-6 md:flex-row md:items-center dark:border-slate-800"
        >
          <div className="relative flex-1">
            <label htmlFor="doctor-search" className="sr-only">
              Search doctor by name, qualification, or hospital
            </label>
            <Search
              className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400"
              aria-hidden="true"
            />
            <Input
              id="doctor-search"
              type="search"
              autoComplete="off"
              className="h-11 rounded-xl border-slate-200 bg-slate-50/70 pl-10 pr-9 text-slate-900 placeholder:text-slate-400 focus-visible:bg-white focus-visible:ring-2 focus-visible:ring-emerald-500 dark:border-slate-700 dark:bg-slate-950 dark:text-white dark:focus-visible:bg-slate-950"
              placeholder="Search by doctor name, qualification, or hospital..."
              value={draftSearch}
              onChange={(event) => setDraftSearch(event.target.value)}
            />
            {draftSearch ? (
              <button
                type="button"
                aria-label="Clear search query"
                onClick={() => updateFilter("searchTerm", "")}
                className="absolute right-2.5 top-1/2 -translate-y-1/2 rounded-md p-1 text-slate-400 transition-colors hover:bg-slate-200/70 hover:text-slate-700 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-500 dark:hover:bg-slate-800 dark:hover:text-slate-200"
              >
                <X className="h-3.5 w-3.5" aria-hidden="true" />
              </button>
            ) : null}
          </div>

          <div
            role="group"
            aria-label="Filter by gender"
            className="inline-flex h-11 shrink-0 items-center rounded-xl border border-slate-200 bg-slate-50/80 p-1 dark:border-slate-700 dark:bg-slate-950"
          >
            {genderOptions.map((option) => {
              const active = filters.gender === option.value;
              return (
                <button
                  key={option.label}
                  type="button"
                  aria-pressed={active}
                  onClick={() => updateFilter("gender", option.value)}
                  className={`h-9 flex-1 whitespace-nowrap rounded-lg px-3.5 text-sm font-medium transition-all focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-500 ${
                    active
                      ? "bg-white text-emerald-700 shadow-sm dark:bg-slate-800 dark:text-emerald-300"
                      : "text-slate-600 hover:text-slate-900 dark:text-slate-400 dark:hover:text-white"
                  }`}
                >
                  {option.label}
                </button>
              );
            })}
          </div>

          <Button
            type="submit"
            className="h-11 shrink-0 rounded-xl bg-emerald-600 px-6 text-white hover:bg-emerald-700 focus-visible:ring-2 focus-visible:ring-emerald-500 focus-visible:ring-offset-2"
          >
            <Search className="h-4 w-4" aria-hidden="true" />
            Search
          </Button>
        </form>

        {/* Active Filter Summary */}
        {hasActiveFilters ? (
          <div
            className="mx-auto mt-4 flex max-w-4xl flex-wrap items-center justify-center gap-2 border-t border-slate-100 pt-4 dark:border-slate-800"
            aria-label="Active filters"
          >
            <span className="text-xs font-medium text-slate-500 dark:text-slate-400">
              Active filters:
            </span>
            {filters.specialties ? (
              <button
                type="button"
                onClick={() => updateFilter("specialties", "")}
                aria-label={`Remove specialty filter ${filters.specialties}`}
                className="inline-flex items-center gap-1.5 rounded-full border border-emerald-200 bg-emerald-50 px-3 py-1 text-xs font-medium text-emerald-800 transition-colors hover:bg-emerald-100 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-500 dark:border-emerald-800 dark:bg-emerald-950 dark:text-emerald-200"
              >
                Specialty: {filters.specialties}
                <X className="h-3 w-3" aria-hidden="true" />
              </button>
            ) : null}
            {filters.searchTerm.trim() ? (
              <button
                type="button"
                onClick={() => updateFilter("searchTerm", "")}
                aria-label={`Remove search filter ${filters.searchTerm}`}
                className="inline-flex items-center gap-1.5 rounded-full border border-emerald-200 bg-emerald-50 px-3 py-1 text-xs font-medium text-emerald-800 transition-colors hover:bg-emerald-100 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-500 dark:border-emerald-800 dark:bg-emerald-950 dark:text-emerald-200"
              >
                Search: &ldquo;{filters.searchTerm}&rdquo;
                <X className="h-3 w-3" aria-hidden="true" />
              </button>
            ) : null}
            {filters.gender ? (
              <button
                type="button"
                onClick={() => updateFilter("gender", "")}
                aria-label={`Remove gender filter ${filters.gender}`}
                className="inline-flex items-center gap-1.5 rounded-full border border-emerald-200 bg-emerald-50 px-3 py-1 text-xs font-medium text-emerald-800 transition-colors hover:bg-emerald-100 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-500 dark:border-emerald-800 dark:bg-emerald-950 dark:text-emerald-200"
              >
                Gender: {filters.gender === "MALE" ? "Male" : "Female"}
                <X className="h-3 w-3" aria-hidden="true" />
              </button>
            ) : null}
            <Button
              type="button"
              variant="ghost"
              size="sm"
              onClick={reset}
              className="h-7 rounded-full px-3 text-xs text-slate-600 hover:text-emerald-700 dark:text-slate-300 dark:hover:text-emerald-300"
            >
              <RotateCcw className="h-3 w-3" aria-hidden="true" />
              Reset all
            </Button>
          </div>
        ) : null}
      </section>

      {/* Results Section */}
      <section ref={resultsRef} aria-label="Doctor search results" className="scroll-mt-24">
        <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
          <div role="status" aria-live="polite">
            <p className="text-sm font-semibold text-emerald-700 dark:text-emerald-300">
              {isLoading
                ? "Loading doctors..."
                : `${total} ${total === 1 ? "doctor" : "doctors"} found${
                    filters.specialties ? ` in ${filters.specialties}` : ""
                  }`}
            </p>
            <h2 className="mt-0.5 text-2xl font-semibold text-slate-950 dark:text-white">
              Available specialists
            </h2>
          </div>

          {!isLoading && isFetching ? (
            <span className="inline-flex items-center gap-2 rounded-full border border-emerald-200 bg-emerald-50 px-3 py-1 text-xs font-medium text-emerald-700 dark:border-emerald-800 dark:bg-emerald-950 dark:text-emerald-300">
              <RefreshCw className="h-3.5 w-3.5 animate-spin" aria-hidden="true" />
              Updating results...
            </span>
          ) : null}
        </div>

        {isLoading ? (
          <div
            aria-label="Loading doctor profiles"
            className="grid gap-5 md:grid-cols-2 lg:grid-cols-3"
          >
            {Array.from({ length: 6 }).map((_, index) => (
              <div
                key={index}
                className="h-[310px] animate-pulse rounded-2xl border border-slate-200 bg-white dark:border-slate-800 dark:bg-slate-900"
              />
            ))}
          </div>
        ) : isError ? (
          <div
            role="alert"
            className="rounded-2xl border border-red-200 bg-red-50 p-8 text-center dark:border-red-900/60 dark:bg-red-950/40"
          >
            <p className="font-semibold text-red-900 dark:text-red-200">
              Could not load doctors right now
            </p>
            <p className="mt-2 text-sm text-red-700 dark:text-red-300">
              Please check your connection and try again.
            </p>
            <Button
              type="button"
              variant="outline"
              className="mt-5 rounded-xl"
              onClick={() => refetch()}
            >
              <RefreshCw className="h-4 w-4" aria-hidden="true" />
              Try again
            </Button>
          </div>
        ) : doctors.length === 0 ? (
          <div className="rounded-2xl border border-dashed border-slate-300 bg-white p-12 text-center dark:border-slate-700 dark:bg-slate-900">
            <p className="text-lg font-semibold text-slate-950 dark:text-white">
              No matching doctors found
            </p>
            <p className="mt-2 text-sm text-slate-500 dark:text-slate-400">
              Try adjusting your search keywords, specialty, or gender filter.
            </p>
            {hasActiveFilters ? (
              <Button
                type="button"
                variant="outline"
                className="mt-5 rounded-xl"
                onClick={reset}
              >
                <RotateCcw className="h-4 w-4" aria-hidden="true" />
                Clear all filters
              </Button>
            ) : null}
          </div>
        ) : (
          <>
            <div
              className={`grid gap-5 transition-opacity duration-200 md:grid-cols-2 lg:grid-cols-3 ${
                isFetching ? "opacity-75" : "opacity-100"
              }`}
            >
              {doctors.map((doctor) => (
                <DoctorCard key={doctor.id} doctor={doctor} />
              ))}
            </div>

            {totalPages > 1 ? (
              <nav
                aria-label="Doctors pagination"
                className="mt-8 flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-slate-200/80 bg-white px-4 py-3 shadow-sm dark:border-slate-800 dark:bg-slate-900"
              >
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  className="rounded-xl"
                  disabled={page <= 1}
                  onClick={() => goToPage(Math.max(1, page - 1))}
                >
                  <ChevronLeft className="h-4 w-4" aria-hidden="true" />
                  Previous
                </Button>

                <div className="flex items-center gap-1.5">
                  {Array.from({ length: totalPages }, (_, index) => index + 1)
                    .slice(Math.max(0, page - 3), Math.min(totalPages, page + 2))
                    .map((pageNumber) => (
                      <Button
                        key={pageNumber}
                        type="button"
                        size="sm"
                        variant={pageNumber === page ? "default" : "ghost"}
                        aria-current={pageNumber === page ? "page" : undefined}
                        aria-label={`Page ${pageNumber}`}
                        className="h-9 w-9 rounded-xl p-0"
                        onClick={() => goToPage(pageNumber)}
                      >
                        {pageNumber}
                      </Button>
                    ))}
                </div>

                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  className="rounded-xl"
                  disabled={page >= totalPages}
                  onClick={() => goToPage(Math.min(totalPages, page + 1))}
                >
                  Next
                  <ChevronRight className="h-4 w-4" aria-hidden="true" />
                </Button>
              </nav>
            ) : null}
          </>
        )}
      </section>
    </div>
  );
}
