import Link from "next/link";
import {
  ArrowRight,
  BadgeCheck,
  BriefcaseMedical,
  MapPin,
  Stethoscope,
} from "lucide-react";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Doctor } from "@/types/public";

function doctorInitials(name: string) {
  return name
    .split(" ")
    .map((part) => part[0])
    .join("")
    .slice(0, 2)
    .toUpperCase();
}

export function DoctorCard({ doctor }: { doctor: Doctor }) {
  const allSpecialties =
    doctor.doctorSpecialties
      ?.map((item) => item.specialties?.title)
      .filter((title): title is string => Boolean(title)) ?? [];
  const visibleSpecialties = allSpecialties.slice(0, 2);
  const remainingSpecialties = Math.max(0, allSpecialties.length - visibleSpecialties.length);

  return (
    <article
      aria-label={`Dr. profile: ${doctor.name}`}
      className="group relative flex h-full flex-col overflow-hidden rounded-2xl border border-slate-200/90 bg-white shadow-sm transition-all duration-300 hover:-translate-y-1 hover:border-emerald-400/70 hover:shadow-xl hover:shadow-emerald-500/10 focus-within:border-emerald-500 focus-within:ring-2 focus-within:ring-emerald-500/25 dark:border-slate-800 dark:bg-slate-900 dark:hover:border-emerald-500/50"
    >
      <div
        aria-hidden="true"
        className="h-1.5 w-full bg-gradient-to-r from-emerald-500 via-teal-500 to-sky-500 opacity-85 transition-opacity duration-300 group-hover:opacity-100"
      />

      <div className="flex flex-1 flex-col p-5">
        <div className="flex items-start gap-4">
          <div className="relative shrink-0">
            <Avatar className="h-16 w-16 ring-2 ring-emerald-100 transition-transform duration-300 group-hover:scale-105 dark:ring-emerald-900/60">
              <AvatarImage src={doctor.profilePhoto} alt={doctor.name} />
              <AvatarFallback className="bg-emerald-50 font-semibold text-emerald-700 dark:bg-emerald-950 dark:text-emerald-300">
                {doctorInitials(doctor.name)}
              </AvatarFallback>
            </Avatar>
            <span
              title="Verified specialist"
              className="absolute -bottom-0.5 -right-0.5 flex h-5 w-5 items-center justify-center rounded-full bg-emerald-600 text-white ring-2 ring-white dark:ring-slate-900"
            >
              <BadgeCheck className="h-3.5 w-3.5" aria-hidden="true" />
              <span className="sr-only">Verified doctor</span>
            </span>
          </div>

          <div className="min-w-0 flex-1">
            <h3 className="truncate text-lg font-semibold text-slate-950 transition-colors duration-200 group-hover:text-emerald-700 dark:text-white dark:group-hover:text-emerald-300">
              {doctor.name}
            </h3>
            <p className="mt-0.5 truncate text-sm font-medium text-emerald-700 dark:text-emerald-300">
              {doctor.designation ?? "Healthcare Specialist"}
            </p>
            <div className="mt-2.5 flex min-h-[26px] flex-wrap items-center gap-1.5">
              {visibleSpecialties.length > 0 ? (
                <>
                  {visibleSpecialties.map((item) => (
                    <Badge
                      key={item}
                      variant="secondary"
                      className="rounded-full border border-emerald-200/70 bg-emerald-50 px-2.5 py-0.5 text-xs font-medium text-emerald-800 dark:border-emerald-800/70 dark:bg-emerald-950/70 dark:text-emerald-200"
                    >
                      {item}
                    </Badge>
                  ))}
                  {remainingSpecialties > 0 ? (
                    <Badge
                      variant="outline"
                      className="rounded-full px-2 py-0.5 text-xs text-slate-600 dark:border-slate-700 dark:text-slate-300"
                    >
                      +{remainingSpecialties}
                    </Badge>
                  ) : null}
                </>
              ) : (
                <Badge
                  variant="outline"
                  className="rounded-full px-2.5 py-0.5 text-xs text-slate-600 dark:border-slate-700 dark:text-slate-300"
                >
                  General care
                </Badge>
              )}
            </div>
          </div>
        </div>

        <dl className="mt-5 flex-1 space-y-2.5 rounded-xl bg-slate-50/90 p-3.5 text-sm text-slate-600 dark:bg-slate-800/60 dark:text-slate-300">
          <div className="flex items-center gap-2.5">
            <dt className="sr-only">Experience</dt>
            <Stethoscope className="h-4 w-4 shrink-0 text-emerald-600 dark:text-emerald-400" aria-hidden="true" />
            <dd className="truncate font-medium text-slate-800 dark:text-slate-100">
              {doctor.experience ?? 0}+ years experience
            </dd>
          </div>
          <div className="flex items-center gap-2.5">
            <dt className="sr-only">Qualification</dt>
            <BriefcaseMedical className="h-4 w-4 shrink-0 text-emerald-600 dark:text-emerald-400" aria-hidden="true" />
            <dd className="truncate" title={doctor.qualification ?? "Qualification available on profile"}>
              {doctor.qualification ?? "Qualification available on profile"}
            </dd>
          </div>
          <div className="flex items-center gap-2.5">
            <dt className="sr-only">Workplace</dt>
            <MapPin className="h-4 w-4 shrink-0 text-emerald-600 dark:text-emerald-400" aria-hidden="true" />
            <dd className="truncate" title={doctor.currentWorkingPlace ?? doctor.address ?? "Healthcare center"}>
              {doctor.currentWorkingPlace ?? doctor.address ?? "Healthcare center"}
            </dd>
          </div>
        </dl>

        <div className="mt-5 flex items-center justify-between gap-3 border-t border-slate-100 pt-4 dark:border-slate-800">
          <div className="min-w-0">
            <p className="text-xs font-medium text-slate-500 dark:text-slate-400">
              Consultation fee
            </p>
            <p className="truncate text-base font-semibold text-slate-950 dark:text-white">
              {doctor.appointmentFee ? `BDT ${doctor.appointmentFee}` : "Contact clinic"}
            </p>
          </div>

          <Button
            asChild
            size="sm"
            className="shrink-0 whitespace-nowrap rounded-xl bg-emerald-600 px-4 text-white shadow-sm transition-all duration-200 hover:bg-emerald-700 focus-visible:ring-2 focus-visible:ring-emerald-500 focus-visible:ring-offset-2 dark:bg-emerald-600 dark:hover:bg-emerald-500"
          >
            <Link
              href={`/doctors/${doctor.id}`}
              aria-label={`View profile of ${doctor.name}`}
            >
              View profile
              <ArrowRight
                className="h-4 w-4 transition-transform duration-200 group-hover:translate-x-0.5"
                aria-hidden="true"
              />
            </Link>
          </Button>
        </div>
      </div>
    </article>
  );
}
