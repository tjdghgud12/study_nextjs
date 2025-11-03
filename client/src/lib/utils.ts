import { clsx, type ClassValue } from "clsx";
import { twMerge } from "tailwind-merge";

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

const formatKRPhoneNumber = (e164: string): string => {
  // +821012341234 → 010-1234-1234
  if (!e164.startsWith("+82")) return e164;

  const number = e164.replace("+82", "0"); // 국가번호 제거
  const pattern = /^(\d{3})(\d{3,4})(\d{4})$/;
  const match = number.match(pattern);
  if (!match) return number;

  return `${match[1]}-${match[2]}-${match[3]}`;
};

const formatDate = (dateTime: string, separator: string = "."): string => {
  const date = new Date(dateTime);
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");

  return `${year}${separator}${month}${separator}${day}`;
};

export { formatDate, formatKRPhoneNumber };
