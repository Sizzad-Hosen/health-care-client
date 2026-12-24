"use client";

import Link from "next/link";
import {
  ArrowLeft,
  BadgeCheck,
  BriefcaseMedical,
  Building2,
  CheckCircle2,
  Clock,
  FileBadge2,
  Mail,
  MapPin,
  Phone,
  Stethoscope,
  UserRound,
} from "lucide-react";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { useGetDoctorByIdQuery } from "@/redux/features/public/publicApi";
import { Doctor } from "@/types/public";
import { DoctorScheduleBooking } from "./DoctorScheduleBooking";

function initials(name?: string) {
  return (name ?? "DR")
    .split(" ")
    .map((part) => part[0])
    .join("")
    .slice(0, 2)
    .toUpperCase();
}

function formatGender(gender?: Doctor["gender"]) {
  if (gender === "MALE") return "Male";
  if (gender === "FEMALE") return "Female";
  return "Not specified";
}

function buildDoctorDescription(doctor: Doctor, specialtyNames: string[]) {
  const experienceText =
    typeof doctor.experience === "number" && doctor.experience > 0
      ? `over ${doctor.experience} years of clinical experience`
      : "dedicated clinical experience";
  const specialtyText =
    specialtyNames.length > 0
      ? specialtyNames.join(", ")
      : "general and specialist healthcare";
  const workplaceText = doctor.currentWorkingPlace
    ? `Currently practicing at ${doctor.currentWorkingPlace}${doctor.address ? ` (${doctor.address})` : ""}, `
    : "";
  const qualificationText = doctor.qualification
    ? `Holding ${doctor.qualification} credentials, `
    : "";

  return `${doctor.name} is a ${doctor.designation ?? "qualified medical specialist"} with ${experienceText} specializing in ${specialtyText}. ${qualificationText}${workplaceText}${doctor.name} focuses on accurate diagnosis, evidence-based treatment plans, and clear patient communication from first consultation through follow-up care.`;
}

export function DoctorDetails({
  id,
  initialScheduleId,
}: {
  id: string;
  initialScheduleId?: string | null;
}) {
  const { data, isLoading, isError } = useGetDoctorByIdQuery(id);
  const doctor = data?.data;

  const specialtyItems =
    doctor?.doctorSpecialties
      ?.map((item) => item.specialties)
      .filter((item): item is NonNullable<typeof item> => Boolean(item?.title)) ?? [];
  const specialtyNames = specialtyItems.map((item) => item.title);

  if (isLoading) {
    return (
      <div className="space-y-6">
        <div className="h-6 w-36 animate-pulse rounded bg-slate-200 dark:bg-slate-800" />
        <div className="grid gap-6 lg:grid-cols-[1fr_380px]">
          <div className="space-y-6">
            <div className="h-52 animate-pulse rounded-2xl bg-slate-200 dark:bg-slate-800" />
            <div className="h-48 animate-pulse rounded-2xl bg-slate-200 dark:bg-slate-800" />
            <div className="h-64 animate-pulse rounded-2xl bg-slate-200 dark:bg-slate-800" />
          </div>
          <div className="h-96 animate-pulse rounded-2xl bg-slate-200 dark:bg-slate-800" />
        </div>
      </div>
    );
  }

  if (isError || !doctor) {
    return (
      <Card className="border-red-200 bg-red-50 dark:border-red-900/60 dark:bg-red-950/40">
        <CardContent className="p-8 text-center text-red-900 dark:text-red-200">
          <p className="text-lg font-semibold">Doctor profile could not be loaded.</p>
          <p className="mt-2 text-sm opacity-80">
            The profile may be unavailable or the link may be invalid.
          </p>
          <Button asChild variant="outline" className="mt-5 rounded-xl">
            <Link href="/doctors">
              <ArrowLeft className="h-4 w-4" aria-hidden="true" />
              Back to doctors
            </Link>
          </Button>
        </CardContent>
      </Card>
    );
  }

  const description = buildDoctorDescription(doctor, specialtyNames);

  const detailItems = [
    {
      label: "Qualification",
      value: doctor.qualification ?? "Available upon consultation",
      icon: BriefcaseMedical,
    },
    {
      label: "Registration Number",
      value: doctor.registrationNumber ?? "Verified practitioner",
      icon: FileBadge2,
    },
    {
      label: "Current Working Place",
      value: doctor.currentWorkingPlace ?? "CareFlow Partner Clinic",
      icon: Building2,
    },
    {
      label: "Chamber / Clinic Address",
      value: doctor.address ?? "Location shared on confirmation",
      icon: MapPin,
    },
    {
      label: "Gender",
      value: formatGender(doctor.gender),
      icon: UserRound,
    },
    {
      label: "Contact Number",
      value: doctor.contactNumber ?? "Available after booking",
      icon: Phone,
    },
    {
      label: "Email",
      value: doctor.email,
      icon: Mail,
    },
    {
      label: "Consultation Fee",
      value: doctor.appointmentFee ? `BDT ${doctor.appointmentFee}` : "Contact clinic",
      icon: Stethoscope,
    },
  ];

  const careHighlights = [
    "Comprehensive symptom evaluation and medical history review",
    "Evidence-based diagnosis with clear treatment & prescription guidance",
    "Structured follow-up plan tailored to your recovery goals",
  ];

  return (
    <div className="space-y-6">
      <div>
        <Link
          href="/doctors"
          className="inline-flex items-center gap-2 rounded-lg text-sm font-medium text-slate-600 transition-colors hover:text-emerald-700 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-500 dark:text-slate-300 dark:hover:text-emerald-300"
        >
          <ArrowLeft className="h-4 w-4" aria-hidden="true" />
          Back to all doctors
        </Link>
      </div>

      <div className="grid gap-6 lg:grid-cols-[1fr_380px] lg:items-start">
        <section className="space-y-6" aria-label="Doctor profile and details">
          {/* Profile Summary Card */}
          <Card className="overflow-hidden rounded-2xl border-slate-200/90 bg-white shadow-sm dark:border-slate-800 dark:bg-slate-900">
            <div
              aria-hidden="true"
              className="h-2 w-full bg-gradient-to-r from-emerald-500 via-teal-500 to-sky-500"
            />
            <CardContent className="p-6 sm:p-7">
              <div className="flex flex-col gap-5 sm:flex-row sm:items-center">
                <div className="relative w-fit shrink-0">
                  <Avatar className="h-24 w-24 ring-4 ring-emerald-50 dark:ring-emerald-950/80">
                    <AvatarImage src={doctor.profilePhoto} alt={doctor.name} />
                    <AvatarFallback className="bg-emerald-50 text-xl font-semibold text-emerald-700 dark:bg-emerald-950 dark:text-emerald-300">
                      {initials(doctor.name)}
                    </AvatarFallback>
                  </Avatar>
                  <span
                    title="Verified specialist"
                    className="absolute bottom-0 right-0 flex h-7 w-7 items-center justify-center rounded-full bg-emerald-600 text-white ring-2 ring-white dark:ring-slate-900"
                  >
                    <BadgeCheck className="h-4 w-4" aria-hidden="true" />
                    <span className="sr-only">Verified doctor</span>
                  </span>
                </div>

                <div className="min-w-0 flex-1">
                  <p className="text-sm font-semibold text-emerald-700 dark:text-emerald-300">
                    {doctor.designation ?? "Healthcare Specialist"}
                  </p>
                  <h1 className="mt-1 text-2xl font-semibold text-slate-950 sm:text-3xl dark:text-white">
                    {doctor.name}
                  </h1>
                  <p className="mt-2 text-sm text-slate-600 dark:text-slate-300">
                    {doctor.qualification ?? "Qualification available on request"}
                  </p>

                  <div className="mt-4 flex flex-wrap gap-2">
                    {specialtyItems.length > 0 ? (
                      specialtyItems.map((item) => (
                        <Badge
                          key={item.id}
                          variant="secondary"
                          className="inline-flex items-center gap-1.5 rounded-full border border-emerald-200/70 bg-emerald-50 px-3 py-1 text-xs font-medium text-emerald-800 dark:border-emerald-800/70 dark:bg-emerald-950/70 dark:text-emerald-200"
                        >
                          {item.icon ? (
                            <img
                              src={item.icon}
                              alt=""
                              aria-hidden="true"
                              className="h-3.5 w-3.5 object-contain"
                            />
                          ) : null}
                          {item.title}
                        </Badge>
                      ))
                    ) : (
                      <Badge variant="outline" className="rounded-full">
                        General care
                      </Badge>
                    )}
                  </div>
                </div>
              </div>

              <div className="mt-6 grid gap-3 border-t border-slate-100 pt-6 sm:grid-cols-3 dark:border-slate-800">
                <div className="rounded-xl bg-slate-50 p-4 dark:bg-slate-800/60">
                  <div className="flex items-center gap-2 text-emerald-600 dark:text-emerald-400">
                    <Clock className="h-4 w-4" aria-hidden="true" />
                    <span className="text-xs font-semibold uppercase tracking-wide">
                      Experience
                    </span>
                  </div>
                  <p className="mt-2 text-xl font-semibold text-slate-950 dark:text-white">
                    {doctor.experience ?? 0}+ years
                  </p>
                </div>

                <div className="rounded-xl bg-slate-50 p-4 dark:bg-slate-800/60">
                  <div className="flex items-center gap-2 text-emerald-600 dark:text-emerald-400">
                    <Stethoscope className="h-4 w-4" aria-hidden="true" />
                    <span className="text-xs font-semibold uppercase tracking-wide">
                      Consultation Fee
                    </span>
                  </div>
                  <p className="mt-2 text-xl font-semibold text-slate-950 dark:text-white">
                    {doctor.appointmentFee ? `BDT ${doctor.appointmentFee}` : "Contact"}
                  </p>
                </div>

                <div className="rounded-xl bg-slate-50 p-4 dark:bg-slate-800/60">
                  <div className="flex items-center gap-2 text-emerald-600 dark:text-emerald-400">
                    <MapPin className="h-4 w-4" aria-hidden="true" />
                    <span className="text-xs font-semibold uppercase tracking-wide">
                      Practice
                    </span>
                  </div>
                  <p className="mt-2 truncate text-base font-semibold text-slate-950 dark:text-white">
                    {doctor.currentWorkingPlace ?? "Medical Clinic"}
                  </p>
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Doctor Description / About Card */}
          <Card className="rounded-2xl border-slate-200/90 bg-white shadow-sm dark:border-slate-800 dark:bg-slate-900">
            <CardContent className="p-6 sm:p-7">
              <p className="text-xs font-semibold uppercase tracking-wide text-emerald-700 dark:text-emerald-300">
                Doctor overview
              </p>
              <h2 className="mt-1 text-xl font-semibold text-slate-950 dark:text-white">
                About {doctor.name}
              </h2>
              <p className="mt-4 leading-7 text-slate-600 dark:text-slate-300">
                {description}
              </p>

              <div className="mt-6 border-t border-slate-100 pt-5 dark:border-slate-800">
                <h3 className="text-sm font-semibold text-slate-950 dark:text-white">
                  What to expect in your consultation
                </h3>
                <ul className="mt-3 space-y-2.5">
                  {careHighlights.map((highlight) => (
                    <li
                      key={highlight}
                      className="flex items-start gap-2.5 text-sm text-slate-600 dark:text-slate-300"
                    >
                      <CheckCircle2
                        className="mt-0.5 h-4 w-4 shrink-0 text-emerald-600 dark:text-emerald-400"
                        aria-hidden="true"
                      />
                      <span>{highlight}</span>
                    </li>
                  ))}
                </ul>
              </div>
            </CardContent>
          </Card>

          {/* Detailed Credentials & Chamber Information */}
          <Card className="rounded-2xl border-slate-200/90 bg-white shadow-sm dark:border-slate-800 dark:bg-slate-900">
            <CardContent className="p-6 sm:p-7">
              <p className="text-xs font-semibold uppercase tracking-wide text-emerald-700 dark:text-emerald-300">
                Credentials & practice info
              </p>
              <h2 className="mt-1 text-xl font-semibold text-slate-950 dark:text-white">
                Doctor details
              </h2>

              <dl className="mt-5 grid gap-4 sm:grid-cols-2">
                {detailItems.map((item) => {
                  const Icon = item.icon;
                  return (
                    <div
                      key={item.label}
                      className="flex items-start gap-3 rounded-xl border border-slate-100 bg-slate-50/70 p-4 dark:border-slate-800 dark:bg-slate-800/40"
                    >
                      <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-emerald-50 text-emerald-700 dark:bg-emerald-950 dark:text-emerald-300">
                        <Icon className="h-4 w-4" aria-hidden="true" />
                      </span>
                      <div className="min-w-0">
                        <dt className="text-xs font-medium text-slate-500 dark:text-slate-400">
                          {item.label}
                        </dt>
                        <dd className="mt-1 break-words text-sm font-semibold text-slate-950 dark:text-white">
                          {item.value}
                        </dd>
                      </div>
                    </div>
                  );
                })}
              </dl>
            </CardContent>
          </Card>
        </section>

        <aside className="space-y-4 lg:sticky lg:top-24">
          <DoctorScheduleBooking
            doctorId={doctor.id}
            doctorName={doctor.name}
            initialScheduleId={initialScheduleId}
          />
        </aside>
      </div>
    </div>
  );
}
