/**
 * Runtime copies of the design assets. Mobile crops come from
 * `resources/design/wangjai_mobile_assets/` (screen number in the comment).
 * Width and height are the intrinsic pixel size of each file.
 */
export const ART = {
  logo: { src: '/images/wangjai/mobile/logo-heart.png', width: 87, height: 70 }, // 01
  logoClear: { src: '/images/wangjai/mobile/logo-heart-white.png', width: 87, height: 70 }, // 01, blue tile removed
  tree: { src: '/images/wangjai/mobile/tree-family.png', width: 221, height: 147 }, // 01
  idCard: { src: '/images/wangjai/mobile/id-card.png', width: 183, height: 113 }, // 02
  otp: { src: '/images/wangjai/mobile/otp-phone.png', width: 80, height: 83 }, // 04
  pin: { src: '/images/wangjai/mobile/pin-lock.png', width: 56, height: 60 }, // 05
  face: { src: '/images/wangjai/mobile/face-scan.png', width: 171, height: 210 }, // 06
  success: { src: '/images/wangjai/mobile/success-check.png', width: 72, height: 70 }, // 03, 07
  folderLock: { src: '/images/wangjai/mobile/folder-lock.png', width: 216, height: 80 }, // 14
} as const;
export type ArtName = keyof typeof ART;
/** Portrait photos (screens 08 and 13). Contacts without a photo fall back to initials. */
export const OWNER_AVATAR = '/images/wangjai/avatar-owner.png';
const CONTACT_AVATARS: Record<string, string> = {
  c1: '/images/wangjai/avatar-contact-1.png',
  c2: '/images/wangjai/avatar-contact-2.png',
};
export const contactAvatar = (id: string | undefined): string | undefined => (id ? CONTACT_AVATARS[id] : undefined);
