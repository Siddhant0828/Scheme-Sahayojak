"use client";

import { useState, useEffect } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { useForm } from "react-hook-form";
import { Header } from "@/components/layout/header";
import { Footer } from "@/components/layout/footer";
import { useLanguage } from "@/components/providers/language-provider";
import { useToast } from "@/components/providers/toast-provider";
import { api } from "@/lib/api";
import { Loader2 } from "lucide-react";

interface OtpForm {
  otp: string;
}

export default function VerifyOtpPage() {
  const { t } = useLanguage();
  const { showToast } = useToast();
  const router = useRouter();
  const searchParams = useSearchParams();
  const [isLoading, setIsLoading] = useState(false);
  const [email, setEmail] = useState("");

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<OtpForm>();

  useEffect(() => {
    const emailParam = searchParams.get("email");
    if (emailParam) {
      setEmail(emailParam);
    } else {
      router.push("/auth/register");
    }
  }, [searchParams, router]);

  const onSubmit = async (data: OtpForm) => {
    if (!email) {
      showToast("Email not found", "error");
      return;
    }

    setIsLoading(true);
    try {
      const response = await api.verifyOtp({
        email,
        otp: data.otp,
      });

      if (response?.message) {
        showToast("Account verified successfully!", "success");
        router.push("/auth/login");
      } else {
        showToast(response?.message || "Invalid OTP", "error");
      }
    } catch (err: any) {
      showToast(err.message || "Network error occurred", "error");
    } finally {
      setIsLoading(false);
    }
  };

  const resendOtp = async () => {
    if (!email) {
      showToast("Email missing", "error");
      return;
    }
    setIsLoading(true);
    try {
      await api.resendRegistrationOtp({ email });
      showToast("OTP resent to email", "success");
    } catch (err: any) {
      showToast(err.message || "Failed to resend OTP", "error");
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-gray-50">
      <Header />

      <main className="flex-1 flex items-center justify-center py-12 px-4 sm:px-6 lg:px-8">
        <div className="max-w-md w-full space-y-8">
          <div className="text-center">
            <h2 className="text-3xl font-bold text-gray-900 mb-2">{t("auth.verifyOtp")}</h2>
            <p className="text-gray-600">We've sent a verification code to</p>
            <p className="text-indigo-600 font-medium">{email}</p>
          </div>

          <div className="card bg-white rounded-2xl shadow p-8 border border-gray-100">
            <form onSubmit={handleSubmit(onSubmit)} className="space-y-6">
              <div>
                <label htmlFor="otp" className="block text-sm font-medium text-gray-700 mb-2">
                  {t("auth.otp")}
                </label>
                <input
                  id="otp"
                  type="text"
                  maxLength={6}
                  {...register("otp", {
                    required: "OTP is required",
                    pattern: {
                      value: /^[0-9]{6}$/,
                      message: "OTP must be 6 digits",
                    },
                  })}
                  className="form-input text-center text-2xl tracking-widest w-full border rounded-md px-3 py-2"
                  placeholder="000000"
                />
                {errors.otp && <p className="mt-1 text-sm text-red-600">{errors.otp.message}</p>}
              </div>

              <button
                type="submit"
                disabled={isLoading}
                className="w-full btn-primary flex items-center justify-center py-2 rounded-md"
              >
                {isLoading ? (
                  <>
                    <Loader2 className="animate-spin -ml-1 mr-3 h-5 w-5" />
                    Verifying...
                  </>
                ) : (
                  "Verify OTP"
                )}
              </button>
            </form>

            <div className="mt-6 text-center">
              <p className="text-sm text-gray-600">
                Didn't receive the code?{" "}
                <button
                  onClick={resendOtp}
                  disabled={isLoading}
                  className="font-medium text-indigo-600 hover:text-indigo-500"
                >
                  Resend OTP
                </button>
              </p>
            </div>
          </div>
        </div>
      </main>

      <Footer />
    </div>
  );
}