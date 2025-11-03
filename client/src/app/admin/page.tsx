"use client";

import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import { Button } from "@/components/ui/button";
import { Form, FormControl, FormField, FormItem } from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { Pagination, PaginationContent, PaginationEllipsis, PaginationItem, PaginationLink, PaginationNext, PaginationPrevious } from "@/components/ui/pagination";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Switch } from "@/components/ui/switch";
import { Table, TableBody, TableCell, TableFooter, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import api from "@/lib/axios";
import { zodResolver } from "@hookform/resolvers/zod";
import Image from "next/image";
import Link from "next/link";
import { useEffect, useMemo, useState } from "react";
import { useFieldArray, useForm } from "react-hook-form";
import { toast } from "sonner";
import { z } from "zod";

const userAuthDataSchema = z.object({
  userId: z.string(),
  role: z.string(),
  confirm: z.boolean(),
});
const formSchema = z.object({ data: z.array(userAuthDataSchema) });
type TuserAuthDatas = z.infer<typeof formSchema>;

const AdminPage = (): React.ReactElement => {
  const [page, setPage] = useState<number>(0);
  const [maxPage, setMaxPage] = useState<number>(0);
  const [showAround, setShowAround] = useState<number>(2);
  const [onePageElement, setOnePageElement] = useState<string>("10");
  const [idSearch, setIdSearch] = useState<string>("");
  const [dialogOpen, setDialogOpen] = useState<boolean>(false);
  const [selectedRowId, setSelectedRowId] = useState<string>("");

  const form = useForm<TuserAuthDatas>({
    resolver: zodResolver(formSchema),
    defaultValues: { data: [] },
    mode: "onBlur",
  });

  const { fields } = useFieldArray({
    name: "data",
    control: form.control,
  });

  const onSumbit = (datas: TuserAuthDatas): void => {
    const selectedUser = datas.data.find((d) => d.userId === selectedRowId);

    toast.promise(api.post(`/admin/counselor/confirm`, selectedUser), {
      success: (res) => {
        return `${res.data.id} 승인 상태 저장에 성공했습니다.`;
      },
      error: (err) => {
        return err.response.data.message;
      },
    });

    setDialogOpen(false);
  };

  const tableRows = useMemo(() => {
    const onePageElements = Number(onePageElement);
    const drawRows = fields.filter((item) => item.userId.includes(idSearch));
    setMaxPage(Math.max(Math.ceil(drawRows.length / Number(onePageElement)) - 1, 0));

    return drawRows.slice(page * onePageElements, (page + 1) * onePageElements).map((item, i) => {
      const index = i + onePageElements * page;
      return (
        <TableRow key={item.id} className="w-full">
          <TableCell className="max-w-0 w-1/3 text-center">
            <div className="truncate" title={item.userId}>
              {item.userId}
            </div>
          </TableCell>
          <TableCell className="max-w-0 w-1/3 text-center">
            <div className="truncate" title={item.role}>
              {item.role}
            </div>
          </TableCell>
          <TableCell>
            <FormField
              control={form.control}
              name={`data.${index}.confirm`}
              render={({ field }) => (
                <FormItem className="flex">
                  <FormControl>
                    <Switch className="m-auto" defaultChecked={field.value} onCheckedChange={field.onChange} />
                  </FormControl>
                </FormItem>
              )}
            />
          </TableCell>
          <TableCell>
            <FormField
              control={form.control}
              name={`data.${index}.userId`}
              render={({ field }) => (
                <FormItem className="flex">
                  <Button
                    type="button"
                    size={"sm"}
                    onClick={() => {
                      setSelectedRowId(field.value);
                      setDialogOpen(true);
                    }}
                  >
                    저장
                  </Button>
                </FormItem>
              )}
            />
          </TableCell>
        </TableRow>
      );
    });
  }, [fields, page, form.control, idSearch, onePageElement]);

  const pageNumbers = useMemo(() => {
    if (maxPage < showAround * 2 + 1) return Array.from({ length: maxPage + 1 }, (_, i) => i);

    const start = Math.max(page - showAround, 0);
    const end = Math.min(page + showAround, maxPage);
    const pages: (string | number)[] = Array.from({ length: end - start + 1 }, (_, i) => start + i);

    if (start === 0) {
      return [...pages, "ellipsis", maxPage];
    }
    if (end === maxPage) {
      return [0, "ellipsis", ...pages];
    } else {
      if (start > 1) pages.unshift("ellipsis");
      if (end < maxPage - 1) pages.push("ellipsis");

      return [0, ...pages, maxPage];
    }
  }, [maxPage, page, showAround]);

  useEffect(() => {
    try {
      api.get("/userAuth").then((res) => {
        const dumyData = Array.from({ length: 30 }, (_, i) => ({ userId: `testtesttesttesttesttest${i}`, role: "user", confirm: false }));
        const datas = res.data.map((raw: { id: string; role: string; confirm: boolean }) => ({ ...raw, userId: raw.id })).concat(dumyData);
        setMaxPage(Math.max(Math.ceil(datas.length / Number(onePageElement)) - 1, 0));
        form.setValue("data", datas);
      });
    } catch (err) {
      console.log(err);
    }

    const handleResize = (): void => setShowAround(window.innerWidth < 768 ? 1 : 2);
    handleResize();
    window.addEventListener("resize", handleResize);

    return (): void => window.removeEventListener("resize", handleResize);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [form]);

  return (
    <div className="w-full h-full flex flex-col mx-auto">
      <Link href="/" className="text-lg mx-auto p-5">
        <div className="w-[150px] h-[150px] relative">
          <Image src="/yeoyuy-logo.jpg" alt="yeoyuy logo" fill priority sizes="150px" />
        </div>
      </Link>
      <AlertDialog open={dialogOpen}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>상담사 승인</AlertDialogTitle>
            <AlertDialogDescription>해당 상담사의 가입을 승인 내용을 저장 하시겠습니까?</AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel onClick={() => setDialogOpen(false)}>취소</AlertDialogCancel>
            <AlertDialogAction asChild>
              <Button
                type="button"
                onClick={form.handleSubmit(onSumbit, (err) => {
                  console.log(err);
                })}
              >
                저장
              </Button>
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>

      <Form {...form}>
        <form
          id="page form"
          onSubmit={form.handleSubmit(onSumbit, (err) => {
            console.log(err);
          })}
          className="w-[90%] mx-auto"
        >
          <Input
            className="w-2/3 mb-5"
            placeholder="ID Search..."
            value={idSearch}
            onKeyDown={(e) => {
              if (e.key === " ") e.preventDefault();
            }}
            onChange={(e) => setIdSearch(e.target.value)}
          />
          <div className="border rounded-xl">
            <Table>
              <TableHeader className="w-full">
                <TableRow>
                  <TableHead className="w-1/3 text-center font-bold">ID</TableHead>
                  <TableHead className="w-1/3 text-center font-bold">권한</TableHead>
                  <TableHead className="w-1/3 text-center font-bold">승인 여부</TableHead>
                  <TableHead className="w-1/3 text-center font-bold">저장</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody className="w-full">{tableRows}</TableBody>
              <TableFooter>
                <TableRow>
                  <TableCell colSpan={3}>
                    <Pagination>
                      <Select defaultValue={onePageElement} onValueChange={(v) => setOnePageElement(v)}>
                        <SelectTrigger className="border-t-0 border-x-0 border-b-gray-300 shadow-none rounded-none">
                          <SelectValue placeholder="number" />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="5">5</SelectItem>
                          <SelectItem value="10">10</SelectItem>
                          <SelectItem value="20">20</SelectItem>
                          <SelectItem value="50">50</SelectItem>
                          <SelectItem value="100">100</SelectItem>
                        </SelectContent>
                      </Select>
                      <PaginationContent>
                        <PaginationItem>
                          <PaginationPrevious href="#" onClick={() => setPage((prev) => Math.max(1, prev - 1))} />
                        </PaginationItem>
                        {pageNumbers.map((p, index) =>
                          typeof p === "string" ? (
                            <PaginationItem key={`ellipsis-${index}`}>
                              <PaginationEllipsis />
                            </PaginationItem>
                          ) : (
                            <PaginationItem key={`admin-table-pagination-item-${index}`}>
                              <PaginationLink
                                href="#"
                                onClick={(e) => {
                                  e.preventDefault();
                                  setPage(p);
                                }}
                                isActive={p === page}
                              >
                                {p + 1}
                              </PaginationLink>
                            </PaginationItem>
                          ),
                        )}
                        <PaginationItem>
                          <PaginationNext href="#" onClick={() => setPage((prev) => Math.min(maxPage, prev + 1))} />
                        </PaginationItem>
                      </PaginationContent>
                    </Pagination>
                  </TableCell>
                </TableRow>
              </TableFooter>
            </Table>
          </div>
        </form>
      </Form>
    </div>
  );
};

export default AdminPage;
