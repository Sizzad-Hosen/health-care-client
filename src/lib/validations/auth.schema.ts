import { z } from "zod";

const phoneRegex = /^[+]?[\d\s\-()]{7,20}$/;

export const loginSchema = z.object({
  email: z
    .string()
    .trim()
    .min(1, "Email address is required")
    .email("Enter a valid email address"),
  password: z
    .string()
    .min(1, "Password is required")
    .min(6, "Password must be at least 6 characters"),
});

export const forgotPasswordSchema = z.object({
  email: z
    .string()
    .trim()
    .min(1, "Email address is required")
    .email("Enter a valid email address"),
});

export const resetPasswordSchema = z
  .object({
    token: z.string().trim().min(1, "Reset token is required"),
    password: z
      .string()
      .min(6, "Password must be at least 6 characters"),
    confirmPassword: z
      .string()
      .min(6, "Please confirm your password"),
  })
  .refine((values) => values.password === values.confirmPassword, {
    path: ["confirmPassword"],
    message: "Passwords do not match",
  });

export const changePasswordSchema = z
  .object({
    oldPassword: z
      .string()
      .min(6, "Current password must be at least 6 characters"),
    newPassword: z
      .string()
      .min(6, "New password must be at least 6 characters"),
    confirmPassword: z
      .string()
      .min(6, "Please confirm your new password"),
  })
  .refine((values) => values.newPassword === values.confirmPassword, {
    path: ["confirmPassword"],
    message: "Passwords do not match",
  });

export const registerSchema = z
  .object({
    name: z
      .string()
      .trim()
      .min(2, "Full name must be at least 2 characters"),
    email: z
      .string()
      .trim()
      .min(1, "Email address is required")
      .email("Enter a valid email address"),
    password: z
      .string()
      .min(6, "Password must be at least 6 characters"),
    contactNumber: z
      .string()
      .trim()
      .min(7, "Enter a valid contact number")
      .regex(phoneRegex, "Enter a valid phone number (7–20 digits)"),
    address: z
      .string()
      .trim()
      .min(3, "Address must be at least 3 characters"),
    role: z.enum(["patient", "doctor"]),
    registrationNumber: z.string().trim().optional(),
    experience: z.string().trim().optional(),
    gender: z.union([z.enum(["MALE", "FEMALE"]), z.literal("")]).optional(),
    appointmentFee: z.string().trim().optional(),
    qualification: z.string().trim().optional(),
    currentWorkingPlace: z.string().trim().optional(),
    designation: z.string().trim().optional(),
  })
  .superRefine((values, ctx) => {
    if (values.role !== "doctor") {
      return;
    }

    const requiredDoctorFields: Array<{
      field: keyof typeof values;
      message: string;
    }> = [
      { field: "registrationNumber", message: "Medical registration number is required" },
      { field: "gender", message: "Please select your gender" },
      { field: "qualification", message: "Qualification is required (e.g., MBBS, FCPS)" },
      { field: "currentWorkingPlace", message: "Current workplace or hospital is required" },
      { field: "designation", message: "Designation is required (e.g., Consultant)" },
    ];

    requiredDoctorFields.forEach(({ field, message }) => {
      const value = values[field];
      if (!value || (typeof value === "string" && value.trim().length === 0)) {
        ctx.addIssue({
          code: z.ZodIssueCode.custom,
          path: [field],
          message,
        });
      }
    });

    if (values.experience !== undefined && values.experience !== "") {
      const exp = Number(values.experience);
      if (!Number.isFinite(exp) || exp < 0 || exp > 70) {
        ctx.addIssue({
          code: z.ZodIssueCode.custom,
          path: ["experience"],
          message: "Experience must be between 0 and 70 years",
        });
      }
    }

    const fee = Number(values.appointmentFee);
    if (!values.appointmentFee || !Number.isFinite(fee) || fee <= 0) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        path: ["appointmentFee"],
        message: "Appointment fee must be greater than 0",
      });
    }
  });

export type LoginFormValues = z.infer<typeof loginSchema>;
export type ForgotPasswordFormValues = z.infer<typeof forgotPasswordSchema>;
export type ResetPasswordFormValues = z.infer<typeof resetPasswordSchema>;
export type ChangePasswordFormValues = z.infer<typeof changePasswordSchema>;
export type RegisterFormValues = z.infer<typeof registerSchema>;
