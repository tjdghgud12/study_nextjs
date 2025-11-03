"use client";
import { Button } from "@/components/ui/button";
import { Pagination, PaginationContent, PaginationEllipsis, PaginationItem, PaginationLink, PaginationNext, PaginationPrevious } from "@/components/ui/pagination";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Table, TableBody, TableCell, TableFooter, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import api from "@/lib/axios";
import { formatDate } from "@/lib/utils";
import { useLoginUserInfo } from "@/store/useLoginUserInfo";
import Image from "next/image";
import Link from "next/link";
import { useEffect, useMemo, useState } from "react";

interface Inotice {
  no: number;
  title: string;
  content: string;
  createId: string;
  createDate: string;
  updateId: string;
  updateDate: string;
  deleteDate: string;
}

const NoticePage = (): React.ReactElement => {
  const { role } = useLoginUserInfo((state) => state);
  const [page, setPage] = useState<number>(0);
  const [maxPage, setMaxPage] = useState<number>(0);
  const [showAround, setShowAround] = useState<number>(2);
  const [onePageElement, setOnePageElement] = useState<string>("10");
  const [notices, setNotices] = useState<Inotice[]>([]);

  const tableRows = useMemo(() => {
    const onePageElements = Number(onePageElement);

    return notices.slice(page * onePageElements, (page + 1) * onePageElements).map((item, i) => {
      return (
        <TableRow key={`notice-row-${item.no}`}>
          <TableCell className="w-fit text-center pl-6">{item.no}</TableCell>
          <TableCell className="w-full ">
            <Link href={`/notice/${item.no}`} className="text-center truncate">
              {item.title}
            </Link>
          </TableCell>
          <TableCell className="w-fit text-center">{item.createId}</TableCell>
          <TableCell className="w-fit text-center pr-6">{formatDate(item.createDate, "-")}</TableCell>
        </TableRow>
      );
    });
  }, [notices, page, onePageElement]);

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
    api
      .get("/notices")
      .then((res) => {
        setMaxPage(Math.max(Math.ceil(res.data.length / Number(onePageElement)) - 1, 0));
        setNotices(res.data);
      })
      .catch((err) => {
        console.log(err);
      });

    const handleResize = (): void => setShowAround(window.innerWidth < 768 ? 1 : 2);
    handleResize();
    window.addEventListener("resize", handleResize);

    return (): void => window.removeEventListener("resize", handleResize);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  return (
    <div className="w-full h-full flex flex-col gap-2 mx-auto">
      <Link href="/" className="text-lg mx-auto p-5">
        <div className="w-[150px] h-[150px] relative">
          <Image src="/yeoyuy-logo.jpg" alt="yeoyuy logo" fill priority sizes="150px" />
        </div>
      </Link>
      <div className="w-[90%] border rounded-xl mx-auto">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead className="text-center font-bold pl-6">No</TableHead>
              <TableHead className="text-center font-bold">Title</TableHead>
              <TableHead className="text-center font-bold">작성자</TableHead>
              <TableHead className="text-center font-bold pr-6">작성일</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody className="w-full">{tableRows}</TableBody>
          <TableFooter>
            <TableRow>
              <TableCell colSpan={4}>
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
      {role === "admin" && (
        <Link href={`/notice/create`} className={`w-fit mr-[5%] ml-auto`}>
          <Button className="font-bold">글쓰기</Button>
        </Link>
      )}
    </div>
  );
};

export default NoticePage;
