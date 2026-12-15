import Image from 'next/image';
import { ART, type ArtName } from '@/config/design-assets';
import { initials } from '@/lib/format';
interface ArtProps {
  name: ArtName;
  /** Rendered width in CSS pixels. Height follows the asset's aspect ratio. */
  width: number;
  className?: string;
  /** Leave empty for decorative illustrations. */
  alt?: string;
  preload?: boolean;
}
/** Illustration cropped from the mobile design screens. */
export function Art({ name, width, className, alt = '', preload }: ArtProps) {
  const a = ART[name];
  return (
    <Image
      src={a.src}
      width={width}
      height={Math.round((width * a.height) / a.width)}
      alt={alt}
      className={['art', className].filter(Boolean).join(' ')}
      preload={preload}
    />
  );
}
/** Heart logo tile used for the brand (screen 01). */
export function BrandLogo({ size = 40 }: { size?: number }) {
  return (
    <div className="logo" style={{ width: size, height: size }}>
      <Image src={ART.logo.src} width={size} height={size} alt="WANGJAI" />
    </div>
  );
}
interface AvatarProps {
  name: string;
  src?: string;
  size?: number;
  className?: string;
}
/** Round portrait. Falls back to initials when no photo exists. */
export function Avatar({ name, src, size = 44, className }: AvatarProps) {
  return (
    <div
      className={['av', className].filter(Boolean).join(' ')}
      style={{ width: size, height: size, fontSize: Math.round(size * 0.38) }}
    >
      {src ? <Image src={src} width={size} height={size} alt={`รูปของ${name}`} /> : initials(name)}
    </div>
  );
}
