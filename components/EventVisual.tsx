import { EVENT_IMAGES, IMAGE_GRADIENTS } from "@/lib/constants";
export default function EventVisual({ imageKey, className = "", children }: { imageKey: string; className?: string; children?: React.ReactNode }) {
  return <div className={`event-visual ${className}`} style={{ backgroundColor: IMAGE_GRADIENTS[imageKey] ?? "#494859", backgroundImage: `linear-gradient(180deg, rgba(14,15,19,.02) 25%, rgba(14,15,19,.36) 100%), url("${EVENT_IMAGES[imageKey] ?? EVENT_IMAGES.music}")` }}>{children}</div>;
}
