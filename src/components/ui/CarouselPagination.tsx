import styles from "./CarouselPagination.module.css";

interface Props {
  count: number;
  activeIndex: number;
  onSelect: (index: number) => void;
  label: string;
  controls?: string;
  className?: string;
  surface?: "light" | "dark";
}

export default function CarouselPagination({ count, activeIndex, onSelect, label, controls, className, surface = "light" }: Props) {
  if (count < 2) return null;

  return <div className={`${styles.pagination} ${className ?? ""}`} role="group" aria-label={`${label} positions`} data-carousel-pagination data-surface={surface}>
    {Array.from({ length: count }, (_, index) =>
      <button type="button" key={index} aria-label={`Go to ${label.toLowerCase()} ${index + 1}`}
        aria-controls={controls} aria-current={activeIndex === index ? "true" : undefined}
        onClick={() => onSelect(index)}>
        <span aria-hidden="true" />
      </button>
    )}
  </div>;
}
