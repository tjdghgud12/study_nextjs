"use client";

import { Button } from "@/components/ui/button";
import { Form, FormControl, FormField, FormItem } from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { useLoginUserInfo } from "@/store/useLoginUserInfo";
import { zodResolver } from "@hookform/resolvers/zod";
import axios from "axios";
import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useForm } from "react-hook-form";
import { toast } from "sonner";
import { z } from "zod";

const loginInfoSchema = z.object({
  id: z.string(),
  password: z.string(),
});

type TloginFormData = z.infer<typeof loginInfoSchema>;

const LoginPage = (): React.ReactElement => {
  const router = useRouter();
  const { setLoginUserInfo } = useLoginUserInfo((state) => state);

  const formDefaultValue = {
    id: "",
    password: "",
  };

  const form = useForm<TloginFormData>({
    resolver: zodResolver(loginInfoSchema),
    defaultValues: formDefaultValue,
    mode: "all",
  });

  const onSubmit = (datas: TloginFormData): void => {
    toast.promise(axios.post(`/login/api`, datas), {
      success: (res) => {
        window.sessionStorage.setItem("userInfo", JSON.stringify(res.data));
        const resUserInfo = { id: res.data.id, role: res.data.role, name: res.data.name };
        setLoginUserInfo(resUserInfo);
        router.push(`/`);
        return `안녕하세요. ${res.data.name}님. 환영합니다.`;
      },
      error: (err) => {
        return err.response.data.message;
      },
    });
  };

  return (
    <div className="h-full flex flex-col mx-auto lg:w-fit">
      <Link href="/" className="text-lg mx-auto p-5">
        <div className="w-[150px] h-[150px] relative">
          <Image src="/yeoyuy-logo.jpg" alt="yeoyuy logo" fill priority sizes="150px" />
        </div>
      </Link>
      <Form {...form}>
        <form onSubmit={form.handleSubmit(onSubmit)} className="w-full flex flex-col gap-4 p-3 my-auto">
          <FormField
            control={form.control}
            name="id"
            render={({ field }) => (
              <FormItem className="lg:gap-3">
                <FormControl>
                  <Input
                    placeholder="아이디"
                    className={`w-full text-center lg:h-[50px]`}
                    {...field}
                    onKeyDown={(e) => {
                      if (e.key === " ") e.preventDefault();
                    }}
                    onChange={(e) => field.onChange(e.target.value.replace(/\s/g, ""))}
                  />
                </FormControl>
              </FormItem>
            )}
          />
          <FormField
            control={form.control}
            name="password"
            render={({ field }) => (
              <FormItem className="lg:gap-3">
                <FormControl>
                  <Input
                    placeholder="비밀번호"
                    type="password"
                    className={`w-full text-center lg:h-[50px]`}
                    {...field}
                    onKeyDown={(e) => {
                      if (e.key === " ") e.preventDefault();
                    }}
                    onChange={(e) => field.onChange(e.target.value.replace(/\s/g, ""))}
                  />
                </FormControl>
              </FormItem>
            )}
          />
          <Button className="w-full h-[50px] text-center lg:w-[480px]" type="submit">
            Submit
          </Button>
          <div className="flex gap-3 text-gray-400">
            <Link href="/signup?type=user">일반 회원가입</Link>
            <p>/</p>
            <Link href="/signup?type=counselor">상담사 회원가입</Link>
          </div>
        </form>
      </Form>
    </div>
  );
};

export default LoginPage;
