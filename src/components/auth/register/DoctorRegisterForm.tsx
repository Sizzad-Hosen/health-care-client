import {
  FormControl,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { RegisterCommonFields } from "./RegisterCommonFields";
import { RegisterFormApi } from "./types";

type DoctorRegisterFormProps = {
  form: RegisterFormApi;
};

export function DoctorRegisterForm({ form }: DoctorRegisterFormProps) {
  const regError = form.formState.errors.registrationNumber?.message;
  const genderError = form.formState.errors.gender?.message;
  const experienceError = form.formState.errors.experience?.message;
  const feeError = form.formState.errors.appointmentFee?.message;
  const qualificationError = form.formState.errors.qualification?.message;
  const workplaceError = form.formState.errors.currentWorkingPlace?.message;
  const designationError = form.formState.errors.designation?.message;

  const inputBase =
    "h-11 rounded-xl dark:border-slate-700 dark:bg-slate-950 dark:text-white";

  return (
    <div className="space-y-5">
      <RegisterCommonFields form={form} />

      <div className="space-y-4 border-t border-slate-100 pt-5 dark:border-slate-800">
        <p className="text-xs font-semibold uppercase tracking-wider text-emerald-700 dark:text-emerald-300">
          Professional Credentials
        </p>

        <div className="grid gap-4 sm:grid-cols-2">
          <FormItem>
            <FormLabel htmlFor="register-bmdc">Registration number</FormLabel>
            <FormControl>
              <Input
                id="register-bmdc"
                placeholder="BMDC-A-12345"
                aria-invalid={Boolean(regError)}
                aria-describedby={regError ? "register-bmdc-error" : undefined}
                className={`${inputBase} ${regError ? "border-red-400 focus-visible:ring-red-500" : ""}`}
                {...form.register("registrationNumber")}
              />
            </FormControl>
            <FormMessage id="register-bmdc-error">{regError}</FormMessage>
          </FormItem>

          <FormItem>
            <FormLabel htmlFor="register-gender">Gender</FormLabel>
            <FormControl>
              <select
                id="register-gender"
                aria-invalid={Boolean(genderError)}
                aria-describedby={genderError ? "register-gender-error" : undefined}
                className={`flex h-11 w-full rounded-xl border border-slate-200 bg-white px-3.5 py-2 text-sm text-slate-900 shadow-sm transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-500 dark:border-slate-700 dark:bg-slate-950 dark:text-white ${
                  genderError ? "border-red-400 focus-visible:ring-red-500" : ""
                }`}
                {...form.register("gender")}
              >
                <option value="">Select gender</option>
                <option value="MALE">Male</option>
                <option value="FEMALE">Female</option>
              </select>
            </FormControl>
            <FormMessage id="register-gender-error">{genderError}</FormMessage>
          </FormItem>
        </div>

        <div className="grid gap-4 sm:grid-cols-2">
          <FormItem>
            <FormLabel htmlFor="register-experience">Experience (years)</FormLabel>
            <FormControl>
              <Input
                id="register-experience"
                type="number"
                min="0"
                max="70"
                placeholder="5"
                aria-invalid={Boolean(experienceError)}
                aria-describedby={experienceError ? "register-experience-error" : undefined}
                className={`${inputBase} ${experienceError ? "border-red-400 focus-visible:ring-red-500" : ""}`}
                {...form.register("experience")}
              />
            </FormControl>
            <FormMessage id="register-experience-error">{experienceError}</FormMessage>
          </FormItem>

          <FormItem>
            <FormLabel htmlFor="register-fee">Consultation fee (BDT)</FormLabel>
            <FormControl>
              <Input
                id="register-fee"
                type="number"
                min="1"
                placeholder="1000"
                aria-invalid={Boolean(feeError)}
                aria-describedby={feeError ? "register-fee-error" : undefined}
                className={`${inputBase} ${feeError ? "border-red-400 focus-visible:ring-red-500" : ""}`}
                {...form.register("appointmentFee")}
              />
            </FormControl>
            <FormMessage id="register-fee-error">{feeError}</FormMessage>
          </FormItem>
        </div>

        <FormItem>
          <FormLabel htmlFor="register-qualification">Qualification</FormLabel>
          <FormControl>
            <Input
              id="register-qualification"
              placeholder="MBBS, FCPS (Medicine)"
              aria-invalid={Boolean(qualificationError)}
              aria-describedby={qualificationError ? "register-qualification-error" : undefined}
              className={`${inputBase} ${qualificationError ? "border-red-400 focus-visible:ring-red-500" : ""}`}
              {...form.register("qualification")}
            />
          </FormControl>
          <FormMessage id="register-qualification-error">{qualificationError}</FormMessage>
        </FormItem>

        <div className="grid gap-4 sm:grid-cols-2">
          <FormItem>
            <FormLabel htmlFor="register-workplace">Current workplace</FormLabel>
            <FormControl>
              <Input
                id="register-workplace"
                placeholder="Square Hospitals Ltd."
                aria-invalid={Boolean(workplaceError)}
                aria-describedby={workplaceError ? "register-workplace-error" : undefined}
                className={`${inputBase} ${workplaceError ? "border-red-400 focus-visible:ring-red-500" : ""}`}
                {...form.register("currentWorkingPlace")}
              />
            </FormControl>
            <FormMessage id="register-workplace-error">{workplaceError}</FormMessage>
          </FormItem>

          <FormItem>
            <FormLabel htmlFor="register-designation">Designation</FormLabel>
            <FormControl>
              <Input
                id="register-designation"
                placeholder="Senior Consultant"
                aria-invalid={Boolean(designationError)}
                aria-describedby={designationError ? "register-designation-error" : undefined}
                className={`${inputBase} ${designationError ? "border-red-400 focus-visible:ring-red-500" : ""}`}
                {...form.register("designation")}
              />
            </FormControl>
            <FormMessage id="register-designation-error">{designationError}</FormMessage>
          </FormItem>
        </div>
      </div>
    </div>
  );
}
