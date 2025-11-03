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
import { notFound, useSearchParams } from "next/navigation";
import { useEffect } from "react";
import { useForm, useWatch } from "react-hook-form";
import { toast } from "sonner";
import { z } from "zod";
import { formatKRPhoneNumber } from "../../lib/utils";

const userInfoSchema = z.object({
  userAuth: z.literal(true),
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

const unAuthUserInfoSchema = z.object({
  userAuth: z.literal(false),
  id: z.string().min(1, { error: "필수 입력 항목입니다." }),
  password: z
    .string()
    .min(6, { error: "비밀번호는 최소 6자 이상이어야 합니다." })
    .regex(/[!@#$^*]/, { error: "비밀번호에는 !, @, #, $, ^, * 중 하나 이상의 특수문자를 포함해야 합니다." }),
});

const UserInfoPage = () => {
  const searchParams = useSearchParams();
  const counselorInfo = z.object({ idPhoto: z.file({ error: "등록할 사진을 선택해주세요." }), license: z.file({ error: "등록할 사진을 선택해주세요." }) });
  const typeSchema = z.enum(["user", "counselor", "admin"]);
  const type = typeSchema.safeParse(searchParams.get("type"));

  if (!type.success) notFound(); // 404 페이지로
  const formSchema = z.discriminatedUnion("userAuth", [
    z.discriminatedUnion("type", [
      userInfoSchema.extend({
        type: z.literal("admin"),
      }),
      userInfoSchema.extend({
        type: z.literal("user"),
      }),
      userInfoSchema.extend(counselorInfo.shape).extend({
        type: z.literal("counselor"),
      }),
    ]),
    z.discriminatedUnion("type", [
      unAuthUserInfoSchema.extend({
        type: z.literal("admin"),
      }),
      unAuthUserInfoSchema.extend({
        type: z.literal("user"),
      }),
      unAuthUserInfoSchema.extend({
        type: z.literal("counselor"),
      }),
    ]),
  ]);

  const formDefaultValue: z.infer<typeof formSchema> = {
    userAuth: false,
    type: type.data,
    id: searchParams.get("id") || "",
    password: "",
  };

  const form = useForm<z.infer<typeof formSchema>>({
    resolver: zodResolver(formSchema),
    defaultValues: formDefaultValue,
    mode: "all",
  });
  const userAuth = useWatch({ name: "userAuth", control: form.control });
  const idPhoto = useWatch({ name: "idPhoto", control: form.control });

  const onSubmit = (datas: z.infer<typeof formSchema>): void => {
    const formData = new FormData();

    Object.entries(datas).forEach(([key, value]) => {
      if (value instanceof File) {
        formData.append(key, value); // 파일은 직접 추가
      } else if (value !== null && value !== undefined) {
        formData.append(key, String(value)); // 다른 값들은 문자열로 변환
      }
    });
    toast.promise(api.post("/userInfo", datas.userAuth ? formData : datas), {
      success: async (res) => {
        const userInfo = res.data;
        if (datas.userAuth) {
          return `${userInfo.name}님 정보 갱신에 성공했습니다.`;
        } else {
          if (type.data === "counselor") {
            const photo = await api.post("/photo", { url: res.data.photo }, { responseType: "blob" });
            const license = await api.post("/photo", { url: res.data.license }, { responseType: "blob" });

            const photoFile = new File([photo.data], "idPhoto.jpg", { type: photo.headers["content-type"] });
            const licenseFile = new File([license.data], "license.jpg", { type: license.headers["content-type"] });
            form.reset({
              userAuth: true,
              type: "counselor", // 리터럴 타입으로 명시
              id: userInfo.id,
              password: datas.password,
              name: userInfo.name,
              phone: formatKRPhoneNumber(userInfo.phone),
              email: userInfo.email,
              idPhoto: photoFile,
              license: licenseFile,
            });
          } else {
            form.reset({
              userAuth: true,
              type: type.data,
              id: userInfo.id,
              password: datas.password,
              name: userInfo.name,
              phone: formatKRPhoneNumber(userInfo.phone),
              email: userInfo.email,
            });
          }

          return `인증에 성공했습니다.`;
        }
      },
      error: (err) => {
        console.log(err);
        if (datas.userAuth) {
        } else {
          return "비밀번호가 틀렸습니다.";
        }
      },
    });
  };

  useEffect(() => {
    form.setValue("type", type.data);
  }, [type, form]);

  return (
    <div className="h-full flex flex-col m-auto lg:w-fit">
      <Link href="/" className="text-lg mx-auto p-5">
        <div className="w-[150px] h-[150px] relative">
          <Image src="/yeoyuy-logo.jpg" alt="yeoyuy logo" fill priority sizes="150px" />
        </div>
      </Link>
      {userAuth ? (
        <Form {...form}>
          <form
            onSubmit={form.handleSubmit(onSubmit, (err) => {
              console.log(err);
            })}
            className={`w-${type.data === "counselor" ? "full" : "[80%]"} flex flex-col gap-4 p-3 m-auto lg:mx-0`}
          >
            <div className="w-full flex gap-3 lg:w-[480px]">
              {form.getValues("type") === "counselor" && (
                <FormField
                  control={form.control}
                  name="idPhoto"
                  render={({ field }) => (
                    <FormItem className="w-[50%] lg:flex lg:gap-3">
                      <FormControl>
                        <ImageInput className="w-full aspect-[1:2] text-center lg:w-[230px]" value={idPhoto} onChange={field.onChange} placeholder="사진" />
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
                        <Input placeholder="아이디" className={`w-full text-center lg:h-[50px]`} {...field} disabled />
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
      ) : (
        <Form {...form}>
          <form
            onSubmit={form.handleSubmit(onSubmit, (err) => {
              console.log(err);
            })}
            className={`w-${type.data === "counselor" ? "full" : "[80%]"} flex flex-col gap-4 p-3 m-auto lg:mx-0`}
          >
            <div className="w-full flex gap-3 lg:w-[480px]">
              <FormField
                control={form.control}
                name="password"
                render={({ field }) => (
                  <FormItem className="w-full lg:gap-3">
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
            </div>
            <Button className="w-full h-[50px] text-center lg:w-[480px]" type="submit">
              Submit
            </Button>
          </form>
        </Form>
      )}
    </div>
  );
};

export default UserInfoPage;
