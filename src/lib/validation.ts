import { z } from "zod";
import type { CardTheme } from "@/types/question";

export const CARD_THEMES: {
  id: CardTheme;
  label: string;
  subtitle: string;
}[] = [
  { id: "wood", label: "Mèo Thần Tài", subtitle: "Thẻ gỗ mật ong" },
  { id: "mai", label: "Hoa Mai Vàng", subtitle: "Nắng xuân rực rỡ" },
  { id: "dao", label: "Hoa Đào Hồng", subtitle: "Sắc xuân dịu ngọt" },
  { id: "crimson", label: "Đỏ Cam Lễ Hội", subtitle: "Đèn lồng phát sáng" },
];

export const createQuestionSchema = z.object({
  authorName: z
    .string()
    .trim()
    .max(40, "Tên hiển thị tối đa 40 ký tự.")
    .optional()
    .transform((v) => (v && v.length > 0 ? v : "Ẩn danh")),
  content: z
    .string()
    .trim()
    .min(3, "Câu hỏi cần ít nhất 3 ký tự.")
    .max(600, "Câu hỏi tối đa 600 ký tự."),
  visibility: z.enum(["PUBLIC", "PRIVATE"]).default("PUBLIC"),
  cardTheme: z.enum(["wood", "mai", "dao", "crimson"]).default("wood"),
});

export const updateQuestionSchema = z
  .object({
    answer: z
      .string()
      .trim()
      .max(2000, "Câu trả lời tối đa 2000 ký tự.")
      .nullable()
      .optional(),
    isHidden: z.boolean().optional(),
  })
  .refine(
    (data) => data.answer !== undefined || data.isHidden !== undefined,
    "Cần cung cấp ít nhất một trường để cập nhật."
  );

export const adminLoginSchema = z.object({
  password: z
    .string()
    .min(1, "Vui lòng nhập mật khẩu.")
    .max(128, "Mật khẩu không hợp lệ."),
});

export const secretLookupSchema = z.object({
  token: z
    .string()
    .trim()
    .min(1, "Vui lòng nhập mã hoặc đường dẫn mật thư.")
    .max(300, "Mã mật thư không hợp lệ."),
});
