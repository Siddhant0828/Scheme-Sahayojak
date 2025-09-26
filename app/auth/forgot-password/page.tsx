"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { useForm } from "react-hook-form";
import { Header } from "@/components/layout/header";
import { Footer } from "@/components/layout/footer";
import { useLanguage } from "@/components/providers/language-provider";
import { useToast } from "@/components/providers/toast-provider";
import { api } from "@/lib/api";
import { ArrowLeft, Mail, Loader2, Eye, EyeOff } from "lucide-react";

interface EmailForm {
  email: string;
}

interface OTPForm {
  otp: string;
}

interface PasswordForm {
  password: string;
  confirmPassword: string;
}

export default function ForgotPasswordPage() {
  const { t } = useLanguage();
  const { showToast } = useToast();
  const router = useRouter();
  const [step, setStep] = useState<"email" | "otp" | "password">("email");
  const [email, setEmail] = useState<string>("");
  const [isLoading, setIsLoading] = useState<boolean>(false);
  const [showPassword, setShowPassword] = useState<boolean>(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState<boolean>(false);

  const emailForm = useForm<EmailForm>();
  const otpForm = useForm<OTPForm>();
  const passwordForm = useForm<PasswordForm>();

  const onEmailSubmit = async (data: EmailForm) => {
    setIsLoading(true);
    try {
      await api.forgotPassword({ email: data.email });
      setEmail(data.email);
      setStep("otp");
      showToast("OTP sent to your email", "success");
    } catch (error: any) {
      showToast(error.message || "Failed to send OTP", "error");
    } finally {
      setIsLoading(false);
    }
  };

  const onOTPSubmit = async (data: OTPForm) => {
    if (!email) return showToast("Email missing", "error");
    setIsLoading(true);
    try {
      await api.verifyForgotPasswordOtp({ email, otp: data.otp });
      setStep("password");
      showToast("OTP verified successfully", "success");
    } catch (error: any) {
      showToast(error.message || "Invalid OTP", "error");
    } finally {
      setIsLoading(false);
    }
  };

  const onPasswordSubmit = async (data: PasswordForm) => {
    if (data.password !== data.confirmPassword) {
      showToast("Passwords do not match", "error");
      return;
    }
    if (!email) {
      showToast("Email missing", "error");
      return;
    }
    const otpValue = otpForm.getValues("otp");
    if (!otpValue) {
      showToast("OTP required to reset password", "error");
      return;
    }
    setIsLoading(true);
    try {
      await api.resetPassword({
        email,
        otp: otpValue,
        newPassword: data.password,
        confirmPassword: data.confirmPassword,
      });
      showToast("Password reset successfully", "success");
      router.push("/auth/login");
    } catch (error: any) {
      showToast(error.message || "Failed to reset password", "error");
    } finally {
      setIsLoading(false);
    }
  };

  const resendOtp = async () => {
    if (!email) return showToast("Email missing", "error");
    setIsLoading(true);
    try {
      await api.resendForgotPasswordOtp({ email });
      showToast("OTP resent to your email", "success");
    } catch (error: any) {
      showToast(error.message || "Failed to resend OTP", "error");
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-indigo-50 via-white to-purple-50">
      <Header />
      <main className="flex-1 flex items-center justify-center py-12 px-4 sm:px-6 lg:px-8">
        <div className="max-w-md w-full space-y-8">
          <div className="text-center">
            <h2 className="text-3xl font-bold text-indigo-900 mb-2">Reset Password</h2>
            <p className="text-indigo-700">
              {step === "email" && "Enter your email to receive a reset code"}
              {step === "otp" && "Enter the 6-digit code sent to your email"}
              {step === "password" && "Create a new password for your account"}
            </p>
          </div>
          <div className="card bg-white rounded-2xl shadow p-8 border border-indigo-100">
            <div className="mb-6">
              <Link
                href="/auth/login"
                className="inline-flex items-center text-sm text-indigo-600 hover:text-indigo-500 transition-colors duration-200"
              >
                <ArrowLeft className="h-4 w-4 mr-2" />
                Back to Login
              </Link>
            </div>

            {/* Step 1: Email */}
            {step === "email" && (
              <form onSubmit={emailForm.handleSubmit(onEmailSubmit)} className="space-y-6">
                <div>
                  <label htmlFor="email" className="block text-sm font-medium text-indigo-700 mb-2">
                    Email Address
                  </label>
                  <div className="relative">
                    <Mail className="absolute left-3 top-1/2 transform -translate-y-1/2 h-5 w-5 text-indigo-400" />
                    <input
                      id="email"
                      type="email"
                      {...emailForm.register("email", {
                        required: "Email is required",
                        pattern: {
                          value: /^[^\s@]+@[^\s@]+\.[^\s@]+$/,
                          message: "Invalid email address",
                        },
                      })}
                      className="form-input pl-10"
                      placeholder="Enter your email address"
                    />
                  </div>
                  {emailForm.formState.errors.email && (
                    <p className="mt-1 text-sm text-red-600">{emailForm.formState.errors.email.message}</p>
                  )}
                </div>
                <button
                  type="submit"
                  disabled={isLoading}
                  className="w-full btn-primary flex items-center justify-center"
                >
                  {isLoading ? (
                    <>
                      <Loader2 className="animate-spin -ml-1 mr-3 h-5 w-5" />
                      Sending OTP...
                    </>
                  ) : (
                    "Send Reset Code"
                  )}
                </button>
              </form>
            )}

            {/* Step 2: OTP */}
            {step === "otp" && (
              <form onSubmit={otpForm.handleSubmit(onOTPSubmit)} className="space-y-6">
                <div>
                  <label htmlFor="otp" className="block text-sm font-medium text-indigo-700 mb-2">
                    Verification Code
                  </label>
                  <input
                    id="otp"
                    type="text"
                    maxLength={6}
                    {...otpForm.register("otp", {
                      required: "OTP is required",
                      pattern: {
                        value: /^\d{6}$/,
                        message: "OTP must be 6 digits",
                      },
                    })}
                    className="form-input text-center text-2xl tracking-widest"
                    placeholder="000000"
                  />
                  {otpForm.formState.errors.otp && (
                    <p className="mt-1 text-sm text-red-600">{otpForm.formState.errors.otp.message}</p>
                  )}
                  <p className="mt-2 text-sm text-indigo-600">
                    Code sent to: <span className="font-medium">{email}</span>
                  </p>
                </div>
                <button
                  type="submit"
                  disabled={isLoading}
                  className="w-full btn-primary flex items-center justify-center"
                >
                  {isLoading ? (
                    <>
                      <Loader2 className="animate-spin -ml-1 mr-3 h-5 w-5" />
                      Verifying...
                    </>
                  ) : (
                    "Verify Code"
                  )}
                </button>
                <div className="text-center">
                  <button
                    type="button"
                    onClick={resendOtp}
                    disabled={isLoading}
                    className="text-sm text-indigo-600 hover:text-indigo-500 transition-colors duration-200"
                  >
                    Didn't receive code? Resend
                  </button>
                </div>
              </form>
            )}

            {/* Step 3: Reset Password */}
            {step === "password" && (
              <form onSubmit={passwordForm.handleSubmit(onPasswordSubmit)} className="space-y-6">
                <div>
                  <label htmlFor="password" className="block text-sm font-medium text-indigo-700 mb-2">
                    New Password
                  </label>
                  <div className="relative">
                    <input
                      id="password"
                      type={showPassword ? "text" : "password"}
                      {...passwordForm.register("password", {
                        required: "Password is required",
                        minLength: { value: 8, message: "Password must be at least 8 characters" },
                      })}
                      className="form-input pr-10"
                      placeholder="Enter new password"
                    />
                    <button
                      type="button"
                      onClick={() => setShowPassword(!showPassword)}
                      className="absolute inset-y-0 right-0 pr-3 flex items-center"
                    >
                      {showPassword ? <EyeOff className="h-5 w-5 text-indigo-400" /> : <Eye className="h-5 w-5 text-indigo-400" />}
                    </button>
                  </div>
                  {passwordForm.formState.errors.password && (
                    <p className="mt-1 text-sm text-red-600">{passwordForm.formState.errors.password.message}</p>
                  )}
                </div>
                <div>
                  <label htmlFor="confirmPassword" className="block text-sm font-medium text-indigo-700 mb-2">
                    Confirm New Password
                  </label>
                  <div className="relative">
                    <input
                      id="confirmPassword"
                      type={showConfirmPassword ? "text" : "password"}
                      {...passwordForm.register("confirmPassword", {
                        required: "Please confirm your password",
                      })}
                      className="form-input pr-10"
                      placeholder="Confirm new password"
                    />
                    <button
                      type="button"
                      onClick={() => setShowConfirmPassword(!showConfirmPassword)}
                      className="absolute inset-y-0 right-0 pr-3 flex items-center"
                    >
                      {showConfirmPassword ? <EyeOff className="h-5 w-5 text-indigo-400" /> : <Eye className="h-5 w-5 text-indigo-400" />}
                    </button>
                  </div>
                  {passwordForm.formState.errors.confirmPassword && (
                    <p className="mt-1 text-sm text-red-600">{passwordForm.formState.errors.confirmPassword.message}</p>
                  )}
                </div>
                <button
                  type="submit"
                  disabled={isLoading}
                  className="w-full btn-primary flex items-center justify-center"
                >
                  {isLoading ? (
                    <>
                      <Loader2 className="animate-spin -ml-1 mr-3 h-5 w-5" />
                      Resetting Password...
                    </>
                  ) : (
                    "Reset Password"
                  )}
                </button>
              </form>
            )}
          </div>
        </div>
      </main>
      <Footer />
    </div>
  );
}