/* eslint-disable @next/next/no-img-element */
type Props = {
  src: string;
  alt: string;
  className?: string;
  ratio?: "square" | "portrait" | "landscape" | "auto";
  priority?: boolean;
};

const ratioCls: Record<NonNullable<Props["ratio"]>, string> = {
  square: "aspect-square",
  portrait: "aspect-[3/4]",
  landscape: "aspect-[4/3]",
  auto: "",
};

export function ImageBox({ src, alt, className = "", ratio = "auto", priority = false }: Props) {
  return (
    <img
      src={src}
      alt={alt}
      loading={priority ? "eager" : "lazy"}
      decoding="async"
      className={
        "block w-full border border-ink/10 bg-sakura/20 object-cover " +
        ratioCls[ratio] +
        " " +
        className
      }
    />
  );
}
