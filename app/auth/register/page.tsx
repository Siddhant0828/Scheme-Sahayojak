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
import { Eye, EyeOff, Loader2 } from "lucide-react";

interface RegisterForm {
  fullName: string;
  username?: string;
  email: string;
  phone?: string;
  password: string;
  confirmPassword: string;
  registrationCode?: string; // admin secret code
  departmentName?: string; // admin department
  state?: string;
  district?: string;
  pincode?: string;
  userType: "user" | "admin";
}

export default function RegisterPage() {
  const { t } = useLanguage();
  const { showToast } = useToast();
  const router = useRouter();
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [isLoading, setIsLoading] = useState(false);

  const {
    register,
    handleSubmit,
    formState: { errors },
    watch,
  } = useForm<RegisterForm>({
    defaultValues: {
      userType: "user",
    },
  });

  const userType = watch("userType");
  const password = watch("password");

  const onSubmit = async (data: RegisterForm) => {
    if (data.password !== data.confirmPassword) {
      showToast("Passwords do not match", "error");
      return;
    }

    setIsLoading(true);

    try {
      let response: any;

      if (data.userType === "admin") {
        if (!data.username || !data.departmentName || !data.registrationCode) {
          showToast("Please fill all required admin fields", "error");
          setIsLoading(false);
          return;
        }

        response = await api.adminRegister({
          fullName: data.fullName,
          username: data.username,
          email: data.email,
          departmentName: data.departmentName,
          password: data.password,
          confirmPassword: data.confirmPassword,
          registrationCode: data.registrationCode,
        });
      } else {
        // user
        if (!data.phone || !data.state || !data.district || !data.pincode) {
          showToast("Please fill all required user fields", "error");
          setIsLoading(false);
          return;
        }

        response = await api.userRegister({
          fullName: data.fullName,
          email: data.email,
          phone: data.phone,
          state: data.state,
          district: data.district,
          pincode: data.pincode,
          password: data.password,
          confirmPassword: data.confirmPassword,
        });
      }

      // Normalize success determination
      const success =
        response?.success === true ||
        (data.userType === "admin" && response?.token) ||
        (data.userType === "user" && response?.message);

      if (!success) {
        const errMsg = response?.error || response?.message || "Registration failed";
        showToast(errMsg, "error");
        setIsLoading(false);
        return;
      }

      showToast(
        data.userType === "user" ? t("auth.registerSuccess") : "Admin registered successfully",
        "success"
      );

      if (data.userType === "user") {
        // redirect to OTP verification
        router.push(`/auth/verify-otp?email=${encodeURIComponent(data.email)}`);
      } else {
        // admin -> go to login
        router.push("/auth/login");
      }
    } catch (err: any) {
      console.error("Registration error:", err);
      showToast("Network error occurred", "error");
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
            <h2 className="text-3xl font-bold text-indigo-900 mb-2">{t("auth.register")}</h2>
            <p className="text-indigo-700">Create your account to get started</p>
          </div>

          <div className="bg-white rounded-2xl shadow-xl p-8 border border-indigo-100">
            <form onSubmit={handleSubmit(onSubmit)} className="space-y-6">
              {/* User Type Selection */}
              <div>
                <label className="block text-sm font-medium text-indigo-900 mb-2">Account Type</label>
                <div className="flex space-x-4">
                  <label className="flex items-center">
                    <input type="radio" value="user" {...register("userType")} className="mr-2" />
                    <span className="text-sm text-indigo-700">User</span>
                  </label>
                  <label className="flex items-center">
                    <input type="radio" value="admin" {...register("userType")} className="mr-2" />
                    <span className="text-sm text-indigo-700">Admin</span>
                  </label>
                </div>
              </div>

              {/* Full Name */}
              <div>
                <label htmlFor="fullName" className="block text-sm font-medium text-indigo-900 mb-2">
                  {t("auth.fullName")}
                </label>
                <input
                  id="fullName"
                  type="text"
                  {...register("fullName", {
                    required: "Full name is required",
                    minLength: {
                      value: 2,
                      message: "Name must be at least 2 characters",
                    },
                  })}
                  className="form-input"
                  placeholder="Enter your full name"
                />
                {errors.fullName && <p className="mt-1 text-sm text-red-600">{errors.fullName.message}</p>}
              </div>

              {/* Username (Admin only) */}
              {userType === "admin" && (
                <div>
                  <label htmlFor="username" className="block text-sm font-medium text-indigo-900 mb-2">
                    {t("auth.username")}
                  </label>
                  <input
                    id="username"
                    type="text"
                    {...register("username", {
                      required: userType === "admin" ? "Username is required" : false,
                      minLength: {
                        value: 3,
                        message: "Username must be at least 3 characters",
                      },
                    })}
                    className="form-input"
                    placeholder="Enter username"
                  />
                  {errors.username && <p className="mt-1 text-sm text-red-600">{errors.username.message}</p>}
                </div>
              )}

              {/* Email */}
              <div>
                <label htmlFor="email" className="block text-sm font-medium text-indigo-900 mb-2">
                  {t("auth.email")}
                </label>
                <input
                  id="email"
                  type="email"
                  {...register("email", {
                    required: "Email is required",
                    pattern: {
                      value: /^[A-Z0-9._%+-]+@[A-Z0-9.-]+\.[A-Z]{2,}$/i,
                      message: "Invalid email address",
                    },
                  })}
                  className="form-input"
                  placeholder="Enter your email"
                />
                {errors.email && <p className="mt-1 text-sm text-red-600">{errors.email.message}</p>}
              </div>

              {/* Phone (User only) */}
              {userType === "user" && (
                <div>
                  <label htmlFor="phone" className="block text-sm font-medium text-indigo-900 mb-2">
                    {t("auth.phone")}
                  </label>
                  <input
                    id="phone"
                    type="tel"
                    {...register("phone", {
                      required: userType === "user" ? "Phone number is required" : false,
                      pattern: {
                        value: /^[0-9]{10}$/,
                        message: "Phone number must be 10 digits",
                      },
                    })}
                    className="form-input"
                    placeholder="Enter 10-digit phone number"
                  />
                  {errors.phone && <p className="mt-1 text-sm text-red-600">{errors.phone.message}</p>}
                </div>
              )}

              {/* State / District / Pincode (User only) */}
              {userType === "user" && (
                <>
                  <div>
                    <label htmlFor="state" className="block text-sm font-medium text-indigo-900 mb-2">
                      State
                    </label>
                    <input
                      id="state"
                      type="text"
                      {...register("state", {
                        required: userType === "user" ? "State is required" : false,
                      })}
                      className="form-input"
                      placeholder="Enter your state"
                    />
                    {errors.state && <p className="mt-1 text-sm text-red-600">{errors.state.message}</p>}
                  </div>

                  <div>
                    <label htmlFor="district" className="block text-sm font-medium text-indigo-900 mb-2">
                      District
                    </label>
                    <input
                      id="district"
                      type="text"
                      {...register("district", {
                        required: userType === "user" ? "District is required" : false,
                      })}
                      className="form-input"
                      placeholder="Enter your district"
                    />
                    {errors.district && <p className="mt-1 text-sm text-red-600">{errors.district.message}</p>}
                  </div>

                  <div>
                    <label htmlFor="pincode" className="block text-sm font-medium text-indigo-900 mb-2">
                      Pincode
                    </label>
                    <input
                      id="pincode"
                      type="text"
                      {...register("pincode", {
                        required: userType === "user" ? "Pincode is required" : false,
                        pattern: {
                          value: /^[0-9]{6}$/,
                          message: "Pincode must be 6 digits",
                        },
                      })}
                      className="form-input"
                      placeholder="Enter 6-digit pincode"
                    />
                    {errors.pincode && (
                      <p className="mt-1 text-sm text-red-600">{errors.pincode.message}</p>
                    )}
                  </div>
                </>
              )}

              {/* Department & Secret (Admin only) */}
              {userType === "admin" && (
                <>
                  <div>
                    <label htmlFor="departmentName" className="block text-sm font-medium text-indigo-900 mb-2">
                      Department
                    </label>
                    <input
                      id="departmentName"
                      type="text"
                      {...register("departmentName", {
                        required: userType === "admin" ? "Department is required" : false,
                      })}
                      className="form-input"
                      placeholder="Enter your department"
                    />
                    {errors.departmentName && (
                      <p className="mt-1 text-sm text-red-600">{errors.departmentName.message}</p>
                    )}
                  </div>
                  <div>
                    <label htmlFor="registrationCode" className="block text-sm font-medium text-indigo-900 mb-2">
                      Admin Secret Code
                    </label>
                    <input
                      id="registrationCode"
                      type="text"
                      {...register("registrationCode", {
                        required: userType === "admin" ? "Secret code is required" : false,
                      })}
                      className="form-input"
                      placeholder="Enter admin registration code"
                    />
                    {errors.registrationCode && (
                      <p className="mt-1 text-sm text-red-600">{errors.registrationCode.message}</p>
                    )}
                  </div>
                </>
              )}

              {/* Password */}
              <div>
                <label htmlFor="password" className="block text-sm font-medium text-indigo-900 mb-2">
                  {t("auth.password")}
                </label>
                <div className="relative">
                  <input
                    id="password"
                    type={showPassword ? "text" : "password"}
                    {...register("password", {
                      required: "Password is required",
                      minLength: {
                        value: 6,
                        message: "Password must be at least 6 characters",
                      },
                    })}
                    className="form-input pr-10"
                    placeholder="Enter your password"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword(!showPassword)}
                    className="absolute inset-y-0 right-0 pr-3 flex items-center"
                  >
                    {showPassword ? (
                      <EyeOff className="h-5 w-5 text-indigo-400" />
                    ) : (
                      <Eye className="h-5 w-5 text-indigo-400" />
                    )}
                  </button>
                </div>
                {errors.password && <p className="mt-1 text-sm text-red-600">{errors.password.message}</p>}
              </div>

              {/* Confirm Password */}
              <div>
                <label htmlFor="confirmPassword" className="block text-sm font-medium text-indigo-900 mb-2">
                  {t("auth.confirmPassword")}
                </label>
                <div className="relative">
                  <input
                    id="confirmPassword"
                    type={showConfirmPassword ? "text" : "password"}
                    {...register("confirmPassword", {
                      required: "Please confirm your password",
                      validate: (value) => value === password || "Passwords do not match",
                    })}
                    className="form-input pr-10"
                    placeholder="Confirm your password"
                  />
                  <button
                    type="button"
                    onClick={() => setShowConfirmPassword(!showConfirmPassword)}
                    className="absolute inset-y-0 right-0 pr-3 flex items-center"
                  >
                    {showConfirmPassword ? (
                      <EyeOff className="h-5 w-5 text-indigo-400" />
                    ) : (
                      <Eye className="h-5 w-5 text-indigo-400" />
                    )}
                  </button>
                </div>
                {errors.confirmPassword && (
                  <p className="mt-1 text-sm text-red-600">{errors.confirmPassword.message}</p>
                )}
              </div>

              {/* Submit Button */}
              <button
                type="submit"
                disabled={isLoading}
                className="w-full btn-primary flex items-center justify-center"
              >
                {isLoading ? (
                  <>
                    <Loader2 className="animate-spin -ml-1 mr-3 h-5 w-5" />
                    {t("common.loading")}
                  </>
                ) : (
                  t("auth.register")
                )}
              </button>
            </form>

            <div className="mt-6 text-center">
              <p className="text-sm text-indigo-700">
                Already have an account?{" "}
                <Link href="/auth/login" className="font-medium text-indigo-600 hover:text-indigo-500">
                  {t("auth.login")}
                </Link>
              </p>
            </div>
          </div>
        </div>
      </main>

      <Footer />
    </div>
  );
}
