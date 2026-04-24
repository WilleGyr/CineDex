import type { HTMLAttributes } from "react";

type Props = HTMLAttributes<HTMLElement> & {
  html: string | null | undefined;
  as?: "span" | "p" | "div" | "blockquote";
};

// Letterboxd reviews may contain simple formatting (<i>, <em>, <b>, <strong>,
// <br>, <a>). This is the user's own export so we render it verbatim.
export function RichText({ html, as = "span", className, ...rest }: Props) {
  if (!html) return null;
  const Tag = as;
  return (
    <Tag
      {...rest}
      className={className}
      dangerouslySetInnerHTML={{ __html: html }}
    />
  );
}
