"use client";

import * as React from "react";
import { Label } from "@/components/ui/label";
import { cn } from "@/lib/utils";

const Form = ({ children, ...props }: React.ComponentProps<"form">) => (
  <form noValidate {...props}>
    {children}
  </form>
);

function FormItem({ className, ...props }: React.ComponentProps<"div">) {
  return <div className={cn("space-y-1.5", className)} {...props} />;
}

function FormLabel({ className, ...props }: React.ComponentProps<typeof Label>) {
  return (
    <Label
      className={cn("text-slate-700 dark:text-slate-200", className)}
      {...props}
    />
  );
}

function FormControl({ className, ...props }: React.ComponentProps<"div">) {
  return <div className={className} {...props} />;
}

function FormMessage({
  className,
  children,
  ...props
}: React.ComponentProps<"p">) {
  if (!children) {
    return null;
  }

  return (
    <p
      role="alert"
      aria-live="polite"
      className={cn("text-xs font-medium text-red-600 dark:text-red-400", className)}
      {...props}
    >
      {children}
    </p>
  );
}

export { Form, FormControl, FormItem, FormLabel, FormMessage };
