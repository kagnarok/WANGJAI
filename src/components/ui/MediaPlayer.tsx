'use client';
import { Icon } from './Icon';

/** Value stored by a `file` field. `url` is an in-memory object URL, kept only for audio and video. */
export interface FileValue {
  name: string;
  size?: number;
  type?: string;
  url?: string;
}

/**
 * Builds the stored value of an uploaded file. Audio and video get an object URL so the demo can play them back;
 * the URL lives only as long as the page, like the rest of the demo data.
 */
export function toFileValue(file: File): FileValue {
  const media = /^(audio|video)\//.test(file.type);
  return { name: file.name, size: file.size, type: file.type, ...(media ? { url: URL.createObjectURL(file) } : {}) };
}

export const isPlayable = (v: unknown): v is FileValue & { url: string } =>
  !!v && typeof v === 'object' && typeof (v as FileValue).url === 'string';

/** Plays an uploaded audio or video file, or names the file when there is nothing to play. */
export function MediaPlayer({ file, label, onPlay }: { file: FileValue; label?: string; onPlay?: () => void }) {
  if (!isPlayable(file))
    return (
      <p className="sm mut media-none">
        <Icon name="file" size={14} /> {file.name} · ไฟล์ตัวอย่าง ไม่มีไฟล์จริงในเดโม
      </p>
    );
  return file.type?.startsWith('audio/') ? (
    <audio
      className="media"
      controls
      preload="metadata"
      src={file.url}
      aria-label={label || file.name}
      onPlay={onPlay}
    />
  ) : (
    <video
      className="media"
      controls
      playsInline
      preload="metadata"
      src={file.url}
      aria-label={label || file.name}
      onPlay={onPlay}
    />
  );
}
