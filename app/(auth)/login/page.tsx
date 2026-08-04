"use client"

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Eye, EyeClosed } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

import { LoginFormData } from "@/models/auth";
import { validateForm } from "@/utils/validator";
import { loginUser } from "./actions";


const LoginPage = () => {
  const router = useRouter();
  const [isVisiblePassword, setIsVisiblePassword] = useState(false);
  const [formData, setFormData] = useState<LoginFormData>({
    email: '',
    password: '',
  });
  const [errors, setErrors] = useState<
    Partial<Record<keyof LoginFormData, string[]>>
  >({});
  const [serverError, setServerError] = useState<string>();

  const submitHandler = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();

    setErrors({});
    setServerError(undefined);

    const errors = validateForm(formData);

    if (Object.keys(errors).length > 0) {
      setErrors(errors);
      return;
    }

    const response = await loginUser(formData);

    if (!response.success) {
      setServerError(response.message);
      return;
    }

    router.push("/");
  };

  return (
    <Card className="w-full max-w-[550px] rounded-none p-5">
      <CardHeader>
        <CardTitle className="text-center text-2xl">Login</CardTitle>
      </CardHeader>

      <CardContent className="border border-black-500 p-5">
        <form className="space-y-4" onSubmit={submitHandler}>
          <div className="space-y-2">
            <Label>Email</Label>
            <Input type="email" onChange={e => setFormData({ ...formData, email: e.target.value })} />
            <p className="mt-1 text-sm text-red-500">{errors["email"]}</p>
          </div>

          <div className="space-y-2">
            <Label>Password</Label>
            <div className="relative">
              <Input id="password" type={isVisiblePassword ? "text" : "password"} className="pr-10" onChange={e => setFormData({ ...formData, password: e.target.value })} />
              <button type="button" className="absolute left-[92%] top-[50%] -translate-y-1/2" onClick={() => setIsVisiblePassword(!isVisiblePassword)}>
                {isVisiblePassword ? <EyeClosed /> : <Eye />}
              </button>
            </div>
            {errors["password"]?.map(error => <p key={error} className="mt-1 text-sm text-red-500">{error}</p>)}
          </div>

          <Button type="submit" className="w-full">
            Sign In
          </Button>
          {serverError && (
            <p className="text-sm text-red-500">
              {serverError}
            </p>
          )}
        </form>
      </CardContent>
    </Card>
  )
};

export default LoginPage;