import { Lock, Mail, MapPin, Phone, UserRound } from "lucide-react";
import { useWatch } from "react-hook-form";
import {
  FormControl,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { PasswordInput } from "@/components/ui/password-input";
import { RegisterFormApi } from "./types";

type RegisterCommonFieldsProps = {
  form: RegisterFormApi;
};

function getPasswordStrength(password: string) {
  if (!password) return { score: 0, label: "", barClass: "" };
  let score = 0;
  if (password.length >= 6) score += 1;
  if (password.length >= 10) score += 1;
  if (/[A-Z]/.test(password) && /[a-z]/.test(password)) score += 1;
  if (/\d/.test(password) || /[^A-Za-z0-9]/.test(password)) score += 1;

  if (score <= 1) {
    return { score: 1, label: "Weak", barClass: "bg-red-500" };
  }
  if (score <= 2) {
    return { score: 2, label: "Fair", barClass: "bg-amber-500" };
  }
  return { score: 3, label: "Strong", barClass: "bg-emerald-500" };
}

export function RegisterCommonFields({ form }: RegisterCommonFieldsProps) {
  const passwordValue = useWatch({ control: form.control, name: "password" }) ?? "";
  const strength = getPasswordStrength(passwordValue);

  const nameError = form.formState.errors.name?.message;
  const emailError = form.formState.errors.email?.message;
  const passwordError = form.formState.errors.password?.message;
  const contactError = form.formState.errors.contactNumber?.message;
  const addressError = form.formState.errors.address?.message;

  const inputBase =
    "h-11 rounded-xl pl-10 dark:border-slate-700 dark:bg-slate-950 dark:text-white";

  return (
    <div className="space-y-4">
      <FormItem>
        <FormLabel htmlFor="register-name">Full name</FormLabel>
        <FormControl>
          <div className="relative">
            <UserRound
              className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400"
              aria-hidden="true"
            />
            <Input
              id="register-name"
              autoComplete="name"
              placeholder="Ayesha Rahman"
              aria-invalid={Boolean(nameError)}
              aria-describedby={nameError ? "register-name-error" : undefined}
              className={`${inputBase} ${nameError ? "border-red-400 focus-visible:ring-red-500" : ""}`}
              {...form.register("name")}
            />
          </div>
        </FormControl>
        <FormMessage id="register-name-error">{nameError}</FormMessage>
      </FormItem>

      <FormItem>
        <FormLabel htmlFor="register-email">Email address</FormLabel>
        <FormControl>
          <div className="relative">
            <Mail
              className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400"
              aria-hidden="true"
            />
            <Input
              id="register-email"
              type="email"
              autoComplete="email"
              placeholder="you@example.com"
              aria-invalid={Boolean(emailError)}
              aria-describedby={emailError ? "register-email-error" : undefined}
              className={`${inputBase} ${emailError ? "border-red-400 focus-visible:ring-red-500" : ""}`}
              {...form.register("email")}
            />
          </div>
        </FormControl>
        <FormMessage id="register-email-error">{emailError}</FormMessage>
      </FormItem>

      <FormItem>
        <FormLabel htmlFor="register-password">Password</FormLabel>
        <FormControl>
          <div className="relative">
            <Lock
              className="pointer-events-none absolute left-3.5 top-1/2 z-10 h-4 w-4 -translate-y-1/2 text-slate-400"
              aria-hidden="true"
            />
            <PasswordInput
              id="register-password"
              autoComplete="new-password"
              placeholder="Minimum 6 characters"
              aria-invalid={Boolean(passwordError)}
              aria-describedby={passwordError ? "register-password-error" : "register-password-hint"}
              className={`${inputBase} ${passwordError ? "border-red-400 focus-visible:ring-red-500" : ""}`}
              {...form.register("password")}
            />
          </div>
        </FormControl>
        {passwordValue ? (
          <div id="register-password-hint" className="pt-1">
            <div className="flex gap-1.5" aria-hidden="true">
              {[1, 2, 3].map((level) => (
                <span
                  key={level}
                  className={`h-1.5 flex-1 rounded-full transition-colors ${
                    level <= strength.score
                      ? strength.barClass
                      : "bg-slate-200 dark:bg-slate-800"
                  }`}
                />
              ))}
            </div>
            <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
              Password strength: <span className="font-semibold">{strength.label}</span>
            </p>
          </div>
        ) : (
          <p id="register-password-hint" className="text-xs text-slate-500 dark:text-slate-400">
            Use at least 6 characters with letters and numbers.
          </p>
        )}
        <FormMessage id="register-password-error">{passwordError}</FormMessage>
      </FormItem>

      <div className="grid gap-4 sm:grid-cols-2">
        <FormItem>
          <FormLabel htmlFor="register-contact">Contact number</FormLabel>
          <FormControl>
            <div className="relative">
              <Phone
                className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400"
                aria-hidden="true"
              />
              <Input
                id="register-contact"
                type="tel"
                autoComplete="tel"
                placeholder="+880 1712 345678"
                aria-invalid={Boolean(contactError)}
                aria-describedby={contactError ? "register-contact-error" : undefined}
                className={`${inputBase} ${contactError ? "border-red-400 focus-visible:ring-red-500" : ""}`}
                {...form.register("contactNumber")}
              />
            </div>
          </FormControl>
          <FormMessage id="register-contact-error">{contactError}</FormMessage>
        </FormItem>

        <FormItem>
          <FormLabel htmlFor="register-address">Address</FormLabel>
          <FormControl>
            <div className="relative">
              <MapPin
                className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400"
                aria-hidden="true"
              />
              <Input
                id="register-address"
                autoComplete="street-address"
                placeholder="Dhanmondi, Dhaka"
                aria-invalid={Boolean(addressError)}
                aria-describedby={addressError ? "register-address-error" : undefined}
                className={`${inputBase} ${addressError ? "border-red-400 focus-visible:ring-red-500" : ""}`}
                {...form.register("address")}
              />
            </div>
          </FormControl>
          <FormMessage id="register-address-error">{addressError}</FormMessage>
        </FormItem>
      </div>
    </div>
  );
}
