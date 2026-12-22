"use client";

import { useState } from "react";
import { zodResolver } from "@hookform/resolvers/zod";
import {
  AlertCircle,
  CheckCircle2,
  Loader2,
  Mail,
  MessageSquare,
  Send,
  UserRound,
} from "lucide-react";
import { FieldErrors, useForm, useWatch } from "react-hook-form";
import { z } from "zod";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import {
  Form,
  FormControl,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { useToast } from "@/components/ui/toast";

const contactSchema = z.object({
  fullName: z
    .string()
    .trim()
    .min(2, "Full name must be at least 2 characters"),
  email: z
    .string()
    .trim()
    .min(1, "Email address is required")
    .email("Enter a valid email address"),
  subject: z
    .string()
    .trim()
    .min(3, "Subject must be at least 3 characters")
    .max(120, "Subject must be 120 characters or fewer"),
  message: z
    .string()
    .trim()
    .min(10, "Message must be at least 10 characters")
    .max(1500, "Message must be 1500 characters or fewer"),
});

type ContactFormValues = z.infer<typeof contactSchema>;

function getFirstValidationError(errors: FieldErrors<ContactFormValues>) {
  const firstError = Object.values(errors).find((item) => item?.message);
  return firstError?.message ?? "Please complete all required fields.";
}

export function ContactForm() {
  const { toast } = useToast();
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [formError, setFormError] = useState<string | null>(null);
  const [successMessage, setSuccessMessage] = useState<string | null>(null);

  const form = useForm<ContactFormValues>({
    resolver: zodResolver(contactSchema),
    mode: "onTouched",
    defaultValues: {
      fullName: "",
      email: "",
      subject: "",
      message: "",
    },
  });

  const messageValue = useWatch({ control: form.control, name: "message" }) ?? "";

  const onSubmit = async (values: ContactFormValues) => {
    setFormError(null);
    setSuccessMessage(null);
    setIsSubmitting(true);

    try {
      await new Promise((resolve) => window.setTimeout(resolve, 450));

      const confirmation = `Thank you, ${values.fullName}. Your message regarding "${values.subject}" has been received. Our support team will reply to ${values.email} shortly.`;
      setSuccessMessage(confirmation);
      form.reset();

      toast({
        title: "Message sent successfully",
        description: "We received your inquiry and will get back to you soon.",
        variant: "success",
      });
    } catch {
      const errorText = "Could not send your message right now. Please try again.";
      setFormError(errorText);
      toast({
        title: "Failed to send message",
        description: errorText,
        variant: "error",
      });
    } finally {
      setIsSubmitting(false);
    }
  };

  const onInvalid = (errors: FieldErrors<ContactFormValues>) => {
    setSuccessMessage(null);
    const message = getFirstValidationError(errors);
    setFormError(message);
    toast({
      title: "Please check your message",
      description: message,
      variant: "error",
    });
  };

  const nameError = form.formState.errors.fullName?.message;
  const emailError = form.formState.errors.email?.message;
  const subjectError = form.formState.errors.subject?.message;
  const messageError = form.formState.errors.message?.message;

  return (
    <div className="rounded-2xl border border-slate-200/90 bg-white p-6 shadow-sm sm:p-8 dark:border-slate-800 dark:bg-slate-900">
      <div className="mb-6">
        <h2 className="text-xl font-semibold text-slate-950 dark:text-white">
          Send us a message
        </h2>
        <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
          Fill out the form below and our patient support team will respond promptly.
        </p>
      </div>

      <Form
        onSubmit={form.handleSubmit(onSubmit, onInvalid)}
        aria-label="Contact support form"
        className="space-y-5"
      >
        {formError ? (
          <Alert
            role="alert"
            className="rounded-xl border-red-200 bg-red-50 text-red-800 dark:border-red-900/60 dark:bg-red-950/40 dark:text-red-200"
          >
            <AlertCircle className="h-4 w-4 shrink-0" aria-hidden="true" />
            <AlertDescription>{formError}</AlertDescription>
          </Alert>
        ) : null}

        {successMessage ? (
          <Alert
            role="status"
            aria-live="polite"
            className="rounded-xl border-emerald-200 bg-emerald-50 text-emerald-900 dark:border-emerald-900/60 dark:bg-emerald-950/40 dark:text-emerald-200"
          >
            <CheckCircle2 className="h-4 w-4 shrink-0" aria-hidden="true" />
            <AlertDescription>{successMessage}</AlertDescription>
          </Alert>
        ) : null}

        <div className="grid gap-4 sm:grid-cols-2">
          <FormItem>
            <FormLabel htmlFor="contact-name">Full name</FormLabel>
            <FormControl>
              <div className="relative">
                <UserRound
                  className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400"
                  aria-hidden="true"
                />
                <Input
                  id="contact-name"
                  autoComplete="name"
                  placeholder="Ayesha Rahman"
                  aria-invalid={Boolean(nameError)}
                  aria-describedby={nameError ? "contact-name-error" : undefined}
                  className={`h-11 rounded-xl pl-10 dark:border-slate-700 dark:bg-slate-950 dark:text-white ${
                    nameError ? "border-red-400 focus-visible:ring-red-500" : ""
                  }`}
                  {...form.register("fullName")}
                />
              </div>
            </FormControl>
            <FormMessage id="contact-name-error">{nameError}</FormMessage>
          </FormItem>

          <FormItem>
            <FormLabel htmlFor="contact-email">Email address</FormLabel>
            <FormControl>
              <div className="relative">
                <Mail
                  className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400"
                  aria-hidden="true"
                />
                <Input
                  id="contact-email"
                  type="email"
                  autoComplete="email"
                  placeholder="you@example.com"
                  aria-invalid={Boolean(emailError)}
                  aria-describedby={emailError ? "contact-email-error" : undefined}
                  className={`h-11 rounded-xl pl-10 dark:border-slate-700 dark:bg-slate-950 dark:text-white ${
                    emailError ? "border-red-400 focus-visible:ring-red-500" : ""
                  }`}
                  {...form.register("email")}
                />
              </div>
            </FormControl>
            <FormMessage id="contact-email-error">{emailError}</FormMessage>
          </FormItem>
        </div>

        <FormItem>
          <FormLabel htmlFor="contact-subject">Subject</FormLabel>
          <FormControl>
            <div className="relative">
              <MessageSquare
                className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400"
                aria-hidden="true"
              />
              <Input
                id="contact-subject"
                placeholder="Appointment inquiry, billing support, or clinic onboarding"
                aria-invalid={Boolean(subjectError)}
                aria-describedby={subjectError ? "contact-subject-error" : undefined}
                className={`h-11 rounded-xl pl-10 dark:border-slate-700 dark:bg-slate-950 dark:text-white ${
                  subjectError ? "border-red-400 focus-visible:ring-red-500" : ""
                }`}
                {...form.register("subject")}
              />
            </div>
          </FormControl>
          <FormMessage id="contact-subject-error">{subjectError}</FormMessage>
        </FormItem>

        <FormItem>
          <div className="flex items-center justify-between gap-2">
            <FormLabel htmlFor="contact-message">Message</FormLabel>
            <span className="text-xs text-slate-400 dark:text-slate-500">
              {messageValue.length}/1500
            </span>
          </div>
          <FormControl>
            <textarea
              id="contact-message"
              rows={5}
              placeholder="Tell us how we can help you..."
              aria-invalid={Boolean(messageError)}
              aria-describedby={messageError ? "contact-message-error" : undefined}
              className={`w-full rounded-xl border border-slate-200 bg-white px-3.5 py-2.5 text-sm text-slate-900 shadow-sm outline-none transition-colors placeholder:text-slate-400 focus-visible:ring-2 focus-visible:ring-emerald-500 dark:border-slate-700 dark:bg-slate-950 dark:text-white ${
                messageError ? "border-red-400 focus-visible:ring-red-500" : ""
              }`}
              {...form.register("message")}
            />
          </FormControl>
          <FormMessage id="contact-message-error">{messageError}</FormMessage>
        </FormItem>

        <Button
          type="submit"
          disabled={isSubmitting}
          className="h-11 w-full rounded-xl bg-emerald-600 px-6 text-white shadow-sm transition-all hover:bg-emerald-700 focus-visible:ring-2 focus-visible:ring-emerald-500 focus-visible:ring-offset-2 sm:w-auto"
        >
          {isSubmitting ? (
            <>
              <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
              Sending message...
            </>
          ) : (
            <>
              <Send className="h-4 w-4" aria-hidden="true" />
              Send message
            </>
          )}
        </Button>
      </Form>
    </div>
  );
}
