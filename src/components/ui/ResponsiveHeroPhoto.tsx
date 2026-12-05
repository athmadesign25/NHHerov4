import Image, { getImageProps, type ImageProps } from "next/image";

type Props = Pick<ImageProps, "alt" | "className" | "style" | "sizes" | "priority" | "loading" | "onLoad" | "onAnimationEnd"> & {
  src: string;
  mobileSrc: string;
};

export default function ResponsiveHeroPhoto({ mobileSrc, sizes = "100vw", priority, loading, ...photo }: Props) {
  const mobile = getImageProps({ src: mobileSrc, alt: photo.alt, fill: true, sizes });

  return (
    <picture>
      <source media="(max-width: 768px) and (orientation: portrait)" sizes={sizes} srcSet={mobile.props.srcSet} />
      <Image {...photo} alt={photo.alt} fill sizes={sizes} loading={loading ?? (priority ? "eager" : "lazy")} fetchPriority={priority ? "high" : undefined} />
    </picture>
  );
}
