"use client";

import { Button } from "@/components/ui/button";
import { Form, FormControl, FormField, FormItem } from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import api from "@/lib/axios";
import { useLoginUserInfo } from "@/store/useLoginUserInfo";
import { zodResolver } from "@hookform/resolvers/zod";
import { useRouter } from "next/navigation";
import React, { useEffect } from "react";
import { useForm, useWatch } from "react-hook-form";
import { toast } from "sonner";
import z from "zod";

const noticeDetailSchema = z.object({
  no: z.number().nullable(),
  title: z.string(),
  content: z.string(),
  createId: z.string(),
  createDate: z.string().nullable(),
});

type INoticeDetail = z.infer<typeof noticeDetailSchema>;

const NoticeDetailClient = ({ notice }: { notice: INoticeDetail }): React.ReactElement => {
  const { no } = notice;
  const { id, role } = useLoginUserInfo((state) => state);
  const router = useRouter();

  const form = useForm<INoticeDetail>({
    resolver: zodResolver(noticeDetailSchema),
    defaultValues: notice,
    mode: "all",
  });
  useWatch({ name: "createId", control: form.control });

  const onSubmit = (value: INoticeDetail): void => {
    if (role === "admin") {
      const save = no === null ? api.post : api.put;
      toast.promise(save(`/notice/${no}`, value), {
        success: (res) => {
          router.push(`/notice/${res.data.no}`);
          return `공지사항 저장에 성공했습니다.`;
        },
        error: (err) => {
          return err.response.data.message;
        },
      });
    }
  };

  const onClickDelete = (): void => {
    if (role === "admin") {
      toast.promise(api.delete(`/notice/${no}`), {
        success: (res) => {
          router.push(`/notice`);
          return `공지사항 저장에 성공했습니다.`;
        },
        error: (err) => {
          return err.response.data.message;
        },
      });
    }
  };

  useEffect(() => {
    form.setValue("createId", id || "");
  }, [notice, id, form]);

  return (
    <>
      <Form {...form}>
        <form className="w-[70%] flex flex-col gap-5 mx-auto" onSubmit={form.handleSubmit(onSubmit)}>
          <h1 className="text-2xl font-semibold text-gray-800 mb-8 tracking-tight">공지사항 작성</h1>

          <div className="flex flex-col gap-6">
            <div className="flex flex-col gap-2">
              <div className="flex">
                <Label className="text-sm font-bold text-gray-600">제목</Label>
                {no !== null && (
                  <div className="flex gap-1 ml-auto mr-3">
                    <Label className="text-sm font-bold text-gray-400">{form.getValues("createId")}</Label>
                    <Label className="text-sm font-bold text-gray-400">/</Label>
                    <Label className="text-sm font-bold text-gray-400">{form.getValues("createDate")}</Label>
                  </div>
                )}
              </div>
              <FormField
                control={form.control}
                name="title"
                render={({ field }) => (
                  <FormItem className="lg:gap-3">
                    <FormControl>
                      <Input
                        {...field}
                        placeholder="제목을 입력하세요"
                        className="h-11 text-[15px] placeholder:text-gray-400 focus-visible:ring-2 rounded-xl"
                        required
                        readOnly={role !== "admin"}
                      />
                    </FormControl>
                  </FormItem>
                )}
              />
            </div>

            <div className="flex flex-col gap-2">
              <Label className="text-sm font-bold text-gray-600">내용</Label>
              <FormField
                control={form.control}
                name="content"
                render={({ field }) => (
                  <FormItem className="lg:gap-3">
                    <FormControl>
                      <Textarea
                        {...field}
                        placeholder="공지 내용을 입력하세요"
                        className="resize-none min-h-[200px] text-[15px] leading-relaxed placeholder:text-gray-400 focus-visible:ring-2 rounded-xl"
                        readOnly={role !== "admin"}
                        required
                      />
                    </FormControl>
                  </FormItem>
                )}
              />
            </div>
          </div>
          {role === "admin" && (
            <div className="flex justify-end gap-3 mt-8">
              <Button type="button" variant="outline" onClick={onClickDelete} className="rounded-xl border-gray-300">
                삭제
              </Button>
              <Button type="submit" className="rounded-xl px-6 lg:w-[100px]">
                저장
              </Button>
            </div>
          )}
        </form>
      </Form>
    </>
  );
};

export default NoticeDetailClient;
