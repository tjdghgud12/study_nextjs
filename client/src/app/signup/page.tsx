"use client";

import ImageInput from "@/app/globalComponents/ImageInput";
import { Button } from "@/components/ui/button";
import { Form, FormControl, FormField, FormItem, FormMessage } from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import api from "@/lib/axios";
import { zodResolver } from "@hookform/resolvers/zod";
import { parsePhoneNumberFromString } from "libphonenumber-js";
import Image from "next/image";
import Link from "next/link";
import { notFound, useRouter, useSearchParams } from "next/navigation";
import { useEffect } from "react";
import { useForm } from "react-hook-form";
import { toast } from "sonner";
import { z } from "zod";

const signupInfoSchema = z.object({
  id: z.string().min(1, { error: "필수 입력 항목입니다." }),
  password: z
    .string()
    .min(6, { error: "비밀번호는 최소 6자 이상이어야 합니다." })
    .regex(/[!@#$^*]/, { error: "비밀번호에는 !, @, #, $, ^, * 중 하나 이상의 특수문자를 포함해야 합니다." }),
  name: z.string().trim().min(1, { error: "필수 입력 항목입니다." }),
  phone: z
    .string()
    .trim()
    .min(1, { error: "휴대폰 번호는 필수 입력 항목입니다." }) // 필수 처리
    .max(13, { error: "유효한 전화번호가 아닙니다." }) // 필수 처리
    .refine(
      (s) => {
        return /^01[016789]-\d{3,4}-\d{4}$/.test(s);
      },
      { error: "올바른 핸드폰 번호 형식이 아닙니다." },
    )
    .refine(
      (s) => {
        const p = parsePhoneNumberFromString(s, "KR");
        return !!p && p.isValid();
      },
      { error: "유효한 전화번호가 아닙니다." },
    )
    .transform((s) => {
      const p = parsePhoneNumberFromString(s, "KR")!;
      return p.number.toString(); // "+821012345678" 같은 E.164 문자열
    }),
  email: z.email({ error: "유효한 이메일 주소를 입력해주세요." }).trim().nonempty({ error: "이메일을 입력해주세요." }),
});

const SignupPage = (): React.ReactElement => {
  const router = useRouter();
  const searchParams = useSearchParams();
  const counselorInfo = z.object({ idPhoto: z.file({ error: "등록할 사진을 선택해주세요." }), license: z.file({ error: "등록할 사진을 선택해주세요." }) });
  const typeSchema = z.enum(["user", "counselor"]);

  const type = typeSchema.safeParse(searchParams.get("type"));

  if (!type.success) notFound(); // 404 페이지로

  const formSchema = z.discriminatedUnion("type", [
    signupInfoSchema.extend({
      type: z.literal("user"),
    }),
    signupInfoSchema.extend(counselorInfo.shape).extend({
      type: z.literal("counselor"),
    }),
  ]);

  const formDefaultValue = {
    type: type.data,
    id: "",
    password: "",
    name: "",
    phone: "",
    email: "",
    idPhoto: undefined,
    license: undefined,
  };

  const form = useForm<z.infer<typeof formSchema>>({
    resolver: zodResolver(formSchema),
    defaultValues: formDefaultValue,
    mode: "all",
  });

  const onSubmit = (datas: z.infer<typeof formSchema>): void => {
    const formData = new FormData();

    Object.entries(datas).forEach(([key, value]) => {
      if (value instanceof File) {
        formData.append(key, value); // 파일은 직접 추가
      } else if (value !== null && value !== undefined) {
        formData.append(key, String(value)); // 다른 값들은 문자열로 변환
      }
    });
    toast.promise(api.post(`/signup`, formData), {
      success: (res) => {
        router.push(`/login`);
        return `회원가입에 성공했습니다.`;
      },
      error: (err) => {
        console.log(err);
        return "회원가입에 실패했습니다.";
      },
    });
  };

  useEffect(() => {
    form.setValue("type", type.data);
  }, [type, form]);

  return (
    <div className="h-full flex flex-col mx-auto lg:w-fit">
      <Link href="/" className="text-lg mx-auto p-5">
        <div className="w-[150px] h-[150px] relative">
          <Image src="/yeoyuy-logo.jpg" alt="yeoyuy logo" fill priority sizes="150px" />
        </div>
      </Link>
      <Form {...form}>
        <form
          onSubmit={form.handleSubmit(onSubmit, (err) => {
            console.log(err);
          })}
          className={`w-${type.data === "counselor" ? "full" : "[80%]"}  flex flex-col gap-4 p-3 m-auto lg:m-0`}
        >
          <div className="w-full flex gap-3 lg:w-[480px]">
            {type.data === "counselor" && (
              <FormField
                control={form.control}
                name="idPhoto"
                render={({ field }) => (
                  <FormItem className="w-[50%] lg:flex lg:gap-3">
                    <FormControl>
                      <ImageInput className="w-full aspect-[1:2] text-center lg:w-[230px]" value={field.value} onChange={field.onChange} placeholder="사진" />
                    </FormControl>
                    <FormMessage className="h-fit lg:mx-0" />
                  </FormItem>
                )}
              />
            )}

            <div className="flex-1 flex flex-col gap-4 mx-auto lg:m-0">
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
                        onBlur={async (e) => {
                          api.post("/idavailable", { id: e.target.value }).then((res) => {
                            const data = res.data;
                            if (!data.available) form.setError("id", { type: "manual", message: "이미 사용 중인 아이디입니다." });
                          });
                        }}
                        onChange={(e) => field.onChange(e.target.value.replace(/\s/g, ""))}
                      />
                    </FormControl>
                    <FormMessage className="h-fit lg:mx-0" />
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
                    <FormMessage className="h-fit lg:mx-0" />
                  </FormItem>
                )}
              />
              <FormField
                control={form.control}
                name="name"
                render={({ field }) => (
                  <FormItem className="lg:gap-3">
                    <FormControl>
                      <Input
                        placeholder="이름"
                        className={`w-full text-center lg:h-[50px]`}
                        {...field}
                        onKeyDown={(e) => {
                          if (e.key === " ") e.preventDefault();
                        }}
                        onChange={(e) => field.onChange(e.target.value.replace(/\s/g, ""))}
                      />
                    </FormControl>
                    <FormMessage className="h-fit lg:mx-0" />
                  </FormItem>
                )}
              />
              <FormField
                control={form.control}
                name="phone"
                render={({ field }) => (
                  <FormItem className="lg:gap-3">
                    <FormControl>
                      <Input
                        placeholder="핸드폰"
                        className={`w-full text-center lg:h-[50px]`}
                        {...field}
                        onKeyDown={(e) => {
                          if (e.key === " ") e.preventDefault();
                        }}
                        onChange={(e) => field.onChange(e.target.value.replace(/\s/g, ""))}
                      />
                    </FormControl>
                    <FormMessage className="h-fit lg:mx-0" />
                  </FormItem>
                )}
              />
              <FormField
                control={form.control}
                name="email"
                render={({ field }) => (
                  <FormItem className="lg:gap-3">
                    <FormControl>
                      <Input
                        placeholder="e-mail"
                        className={`w-full text-center lg:h-[50px]`}
                        {...field}
                        onKeyDown={(e) => {
                          if (e.key === " ") e.preventDefault();
                        }}
                        onChange={(e) => field.onChange(e.target.value.replace(/\s/g, ""))}
                      />
                    </FormControl>
                    <FormMessage className="h-fit lg:mx-0" />
                  </FormItem>
                )}
              />
            </div>
          </div>
          {type.data === "counselor" && (
            <FormField
              control={form.control}
              name="license"
              render={({ field }) => (
                <FormItem className="lg:flex lg:gap-3">
                  <FormControl>
                    <ImageInput className="w-full aspect-[1:2] text-center" value={field.value} onChange={field.onChange} placeholder="사진" />
                  </FormControl>
                  <FormMessage className="h-fit lg:mx-0" />
                </FormItem>
              )}
            />
          )}
          <Button className="w-full h-[50px] text-center lg:w-[480px]" type="submit">
            Submit
          </Button>
        </form>
      </Form>
    </div>
  );
};

export default SignupPage;
