import type { RuleRender } from "antd/es/form";

/** Rule for a password that has to be typed twice. */
export const sameAs =
  (field: string): RuleRender =>
  ({ getFieldValue }) => ({
    validator: (_, value) =>
      !value || getFieldValue(field) === value
        ? Promise.resolve()
        : Promise.reject(new Error("รหัสผ่านสองช่องไม่ตรงกัน")),
  });
