import { useRouter } from "next/navigation";
import { useDispatch } from "react-redux";
import { useToast } from "@/components/ui/toast";
import { resolvePostAuthPath } from "@/lib/auth";
import { RegisterFormValues } from "@/lib/validations/auth.schema";
import {
  useCreateDoctorMutation,
  useCreatePatientMutation,
  useLoginMutation,
} from "@/redux/features/auth/authApi";
import { setCredentials } from "@/redux/features/auth/authSlice";
import { AppDispatch } from "@/redux/store";
import { RegisterRequest } from "@/types/auth";
import { getRegistrationErrorMessage } from "./registrationErrors";

type UseRegisterSubmitOptions = {
  onError: (message: string) => void;
  redirectTo?: string | null;
};

export function useRegisterSubmit({ onError, redirectTo }: UseRegisterSubmitOptions) {
  const router = useRouter();
  const dispatch = useDispatch<AppDispatch>();
  const { toast } = useToast();
  const [createPatient, { isLoading: isCreatingPatient }] =
    useCreatePatientMutation();
  const [createDoctor, { isLoading: isCreatingDoctor }] =
    useCreateDoctorMutation();
  const [login, { isLoading: isLoggingIn }] = useLoginMutation();

  const isLoading = isCreatingPatient || isCreatingDoctor || isLoggingIn;

  const submitRegistration = async (values: RegisterFormValues) => {
    try {
      const payload: RegisterRequest = {
        ...values,
        name: values.name.trim(),
        email: values.email.trim(),
        contactNumber: values.contactNumber.trim(),
        address: values.address.trim(),
        gender: values.gender ? values.gender : undefined,
      };

      if (payload.role === "doctor") {
        await createDoctor(payload).unwrap();
      } else {
        await createPatient(payload).unwrap();
      }

      const result = await login({
        email: payload.email,
        password: payload.password,
      }).unwrap();

      dispatch(setCredentials(result));
      toast({
        title: "Account created",
        description: `Welcome to your ${result.user.role} dashboard, ${result.user.name}.`,
        variant: "success",
      });
      router.replace(resolvePostAuthPath(result.user.role, redirectTo));
    } catch (error) {
      const message = getRegistrationErrorMessage(error);

      onError(message);
      toast({
        title: "Registration failed",
        description: message,
        variant: "error",
      });
    }
  };

  return {
    isLoading,
    submitRegistration,
  };
}
