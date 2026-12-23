"use client";

import { LogOut } from "lucide-react";
import { useRouter } from "next/navigation";
import { useDispatch } from "react-redux";
import { Button } from "@/components/ui/button";
import { useToast } from "@/components/ui/toast";
import { logout } from "@/redux/features/auth/authSlice";
import { useLogoutUserMutation } from "@/redux/features/auth/authApi";
import { AppDispatch } from "@/redux/store";

export function LogoutButton({ className }: { className?: string }) {
  const router = useRouter();
  const dispatch = useDispatch<AppDispatch>();
  const { toast } = useToast();
  const [logoutUser, { isLoading }] = useLogoutUserMutation();

  const handleLogout = async () => {
    await logoutUser().unwrap().catch(() => undefined);
    dispatch(logout());
    toast({
      title: "Signed out",
      description: "You have been logged out securely.",
      variant: "success",
    });
    router.replace("/login");
  };

  return (
    <Button
      type="button"
      variant="outline"
      size="sm"
      disabled={isLoading}
      onClick={handleLogout}
      className={className}
    >
      <LogOut className="h-4 w-4" aria-hidden="true" />
      {isLoading ? "Signing out..." : "Logout"}
    </Button>
  );
}
