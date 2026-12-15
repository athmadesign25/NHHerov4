import Image from "next/image";
import type { InfographicImage } from "@/data/treatmentsProceduresData";
import styles from "./ProcedureInfographic.module.css";

interface ProcedureInfographicProps {
  image?: InfographicImage;
}

/** Shape from the file name's -<w>x<h> suffix (-1x1, -4x3), so the page reserves the right height before the image loads. */
function intrinsicSize(src: string): { width: number; height: number } {
  const match = /-(\d+)x(\d+)\.\w+$/.exec(src);
  const ratio = match ? Number(match[1]) / Number(match[2]) : 3 / 2;
  return { width: 2000, height: Math.round(2000 / ratio) };
}

/** An article infographic, shown at the full width of the reading column at whatever height its shape needs. The labels are in the picture, so there is no caption. */
export default function ProcedureInfographic({ image }: ProcedureInfographicProps) {
  if (!image) return null;
  const { width, height } = intrinsicSize(image.src);
  return (
    <figure className={styles.figure}>
      <Image
        src={image.src}
        alt={image.alt}
        width={width}
        height={height}
        loading="lazy"
        sizes="(max-width: 768px) 92vw, 1060px"
        className={styles.image}
      />
    </figure>
  );
}
