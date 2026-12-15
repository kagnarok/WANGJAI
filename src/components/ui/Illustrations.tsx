import { Art } from './Art';
/** Family-and-tree illustration used on the welcome and brand panels (screen 01). */
export function TreeIllustration({ width = 300 }: { width?: number }) {
  return <Art name="tree" width={width} className="tree" preload />;
}
/** Sample face photo with alignment brackets, shown inside the face-scan frame (screen 06). */
export function FaceIllustration() {
  return <Art name="face" width={200} alt="ภาพตัวอย่างใบหน้าในกรอบสแกน" />;
}
