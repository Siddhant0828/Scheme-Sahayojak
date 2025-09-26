"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { useForm } from "react-hook-form";
import { Header } from "@/components/layout/header";
import { Footer } from "@/components/layout/footer";
import { ScrollAnimation } from "@/components/ui/scroll-animation";
import { useLanguage } from "@/components/providers/language-provider";
import { useToast } from "@/components/providers/toast-provider";
import { api } from "@/lib/api";
import { Eye, EyeOff, Loader2 } from "lucide-react";

interface LoginForm {
  identifier: string;
  password: string;
  userType: "user" | "admin";
}

export default function LoginPage() {
  const { t } = useLanguage();
  const { showToast } = useToast();
  const router = useRouter();
  const [showPassword, setShowPassword] = useState(false);
  const [isLoading, setIsLoading] = useState(false);

  const {
    register,
    handleSubmit,
    formState: { errors },
    watch,
  } = useForm<LoginForm>({
    defaultValues: {
      userType: "user",
      identifier: "",
      password: "",
    },
  });

  const userType = watch("userType");

  const onSubmit = async (data: LoginForm) => {
    setIsLoading(true);
    try {
      let response: any;
      if (data.userType === "admin") {
        response = await api.adminLogin({ identifier: data.identifier, password: data.password });
      } else {
        response = await api.userLogin({ identifier: data.identifier, password: data.password });
      }

      const token = response?.token;
      if (!token) {
        const errMsg = response?.message || "Invalid credentials";
        showToast(errMsg, "error");
        return;
      }

      const tokenKey = data.userType === "admin" ? "adminToken" : "userToken";
      localStorage.setItem(tokenKey, token);
      showToast(t("auth.loginSuccess") || "Login successful", "success");

      if (data.userType === "admin") {
        router.push("/admin/dashboard");
      } else {
        router.push("/schemes");
      }
    } catch (err: any) {
      showToast(err.message || t("auth.invalidCredentials") || "Login failed", "error");
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-background transition-colors duration-300">
      <Header />
      <main className="flex-1 flex items-center justify-center py-12 px-4 sm:px-6 lg:px-8">
        <div className="max-w-md w-full space-y-8">
          <ScrollAnimation animation="reveal" delay={200}>
            <div className="text-center">
              <h2 className="text-3xl font-bold text-foreground mb-2">{t("auth.login")}</h2>
              <p className="text-muted-foreground">Sign in to access your account</p>
            </div>
          </ScrollAnimation>

          <ScrollAnimation animation="slide-in-bottom" delay={400}>
            <div className="card">
              <ScrollAnimation animation="reveal-up" delay={600}>
                <div className="mb-6 p-4 bg-blue-50 border border-blue-200 rounded-lg dark:bg-blue-950 dark:border-blue-800">
                  <h3 className="text-sm font-medium text-blue-900 dark:text-blue-100 mb-2">Demo Credentials:</h3>
                  <div className="text-xs text-blue-700 dark:text-blue-300 space-y-1">
                    <p>
                      <strong>User:</strong> user@example.com / user123
                    </p>
                    <p>
                      <strong>Admin:</strong> admin / admin123
                    </p>
                  </div>
                </div>
              </ScrollAnimation>

              <ScrollAnimation animation="form-slide-up" delay={800}>
                <form onSubmit={handleSubmit(onSubmit)} className="space-y-6">
                  {/* User Type */}
                  <div>
                    <label className="block text-sm font-medium text-foreground mb-2">Account Type</label>
                    <div className="flex space-x-4">
                      <label className="flex items-center">
                        <input type="radio" value="user" {...register("userType")} className="mr-2" />
                        <span className="text-sm text-foreground">User</span>
                      </label>
                      <label className="flex items-center">
                        <input type="radio" value="admin" {...register("userType")} className="mr-2" />
                        <span className="text-sm text-foreground">Admin</span>
                      </label>
                    </div>
                  </div>

                  {/* Identifier */}
                  <div>
                    <label htmlFor="identifier" className="block text-sm font-medium text-foreground mb-2">
                      {userType === "admin" ? "Username or Email" : "Email or Phone"}
                    </label>
                    <input
                      id="identifier"
                      type="text"
                      {...register("identifier", { required: "This field is required" })}
                      className="form-input"
                      placeholder={userType === "admin" ? "Enter username or email" : "Enter email or phone"}
                    />
                    {errors.identifier && <p className="mt-1 text-sm text-red-600">{errors.identifier.message}</p>}
                  </div>

                  {/* Password */}
                  <div>
                    <label htmlFor="password" className="block text-sm font-medium text-foreground mb-2">
                      {t("auth.password")}
                    </label>
                    <div className="relative">
                      <input
                        id="password"
                        type={showPassword ? "text" : "password"}
                        {...register("password", {
                          required: "Password is required",
                          minLength: { value: 6, message: "Password must be at least 6 characters" },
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
                          <EyeOff className="h-5 w-5 text-muted-foreground" />
                        ) : (
                          <Eye className="h-5 w-5 text-muted-foreground" />
                        )}
                      </button>
                    </div>
                    {errors.password && <p className="mt-1 text-sm text-red-600">{errors.password.message}</p>}
                  </div>

                  {/* Forgot Password (user only) */}
                  {userType === "user" && (
                    <div className="text-right">
                      <Link href="/auth/forgot-password" className="text-sm text-primary hover:text-primary/80">
                        {t("auth.forgotPassword")}
                      </Link>
                    </div>
                  )}

                  {/* Submit */}
                  <button
                    type="submit"
                    disabled={isLoading}
                    className="w-full btn-primary flex items-center justify-center animate-button-glow"
                  >
                    {isLoading ? (
                      <>
                        <Loader2 className="animate-spin -ml-1 mr-3 h-5 w-5" />
                        {t("common.loading")}
                      </>
                    ) : (
                      t("auth.login")
                    )}
                  </button>
                </form>
              </ScrollAnimation>

              <ScrollAnimation animation="reveal-up" delay={1000}>
                <div className="mt-6 text-center">
                  <p className="text-sm text-muted-foreground">
                    {"Don't have an account? "}
                    <Link href="/auth/register" className="font-medium text-primary hover:text-primary/80">
                      {t("auth.register")}
                    </Link>
                  </p>
                </div>
              </ScrollAnimation>
            </div>
          </ScrollAnimation>
        </div>
      </main>
      <Footer />
    </div>
  );
}