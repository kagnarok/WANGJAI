'use client';
import Image from 'next/image';
import { useAppNavigation } from '@/components/layout/NavigationGuard';
import { Icon } from '@/components/ui/Icon';
import type { IconName } from '@/components/ui/icon-paths';

const FEATURES: { icon: IconName; en: string; th: string }[] = [
  { icon: 'heart', en: 'Health Planning', th: 'วางแผนสุขภาพ' },
  { icon: 'edit', en: 'Living Will', th: 'บันทึกความประสงค์' },
  { icon: 'users', en: 'Family Care', th: 'ดูแลครอบครัว' },
  { icon: 'shield', en: 'Data Security', th: 'ข้อมูลปลอดภัย' },
  { icon: 'chip', en: 'AI Assistant', th: 'ผู้ช่วย AI' },
];

const PHONE_TILES: IconName[] = ['file', 'pulse', 'users', 'cal'];

export function HomeScreen() {
  const nav = useAppNavigation();
  return (
    <main className="home">
      <header className="hm-bar">
        <div className="hm-brand">
          <span className="hm-logo">
            <Icon name="heart" size={22} />
          </span>
          <b>WANGJAI</b>
          <span className="hm-lab">LAB</span>
        </div>
        <button className="hm-login" onClick={() => nav.push('/owner/login')}>
          เข้าสู่ระบบ
        </button>
      </header>

      <section className="hm-hero">
        <div className="hm-copy">
          <p className="hm-eyebrow">Hackathon Team · ผลงาน</p>
          <h1>
            <span className="hm-th">วางใจ</span>
            <span className="hm-en">WANGJAI</span>
          </h1>
          <p className="hm-tag">Innovating Care, Empowering Life.</p>
          <p className="hm-sub">วางแผนชีวิต ฝากความตั้งใจ ส่งต่อสิ่งสำคัญให้คนที่ไว้ใจ</p>
          <div className="hm-cta">
            <button className="hm-btn" onClick={() => nav.push('/owner/register')}>
              เริ่มต้นใช้งาน
            </button>
            <button className="hm-btn ol" onClick={() => nav.push('/owner/login')}>
              เข้าสู่ระบบ
            </button>
          </div>
        </div>
        <div className="hm-phone" aria-hidden="true">
          <div className="hm-notch" />
          {PHONE_TILES.map((n, i) => (
            <span className="hm-tile" key={n} style={{ ['--i' as string]: i }}>
              <Icon name={n} size={30} />
            </span>
          ))}
        </div>
        <div className="hm-sun" aria-hidden="true" />
      </section>

      <section className="hm-feat" aria-label="ฟีเจอร์หลัก">
        {FEATURES.map((f) => (
          <div className="hm-f" key={f.en}>
            <Icon name={f.icon} size={30} />
            <b>{f.en}</b>
            <span>{f.th}</span>
          </div>
        ))}
      </section>

      <section className="hm-kv">
        <Image
          src="/images/key-visual-wangjai-lab.png"
          alt="WANGJAI LAB: ครอบครัวมองพระอาทิตย์ขึ้น และแอปมือถือที่มีเอกสาร สุขภาพ ครอบครัว และนัดหมาย"
          width={1672}
          height={941}
          sizes="(min-width: 860px) 960px, 100vw"
        />
      </section>

      <footer className="hm-foot">
        Prototype: DOPA, Face Recognition, OTP, SMS/Push และการตรวจใบมรณะบัตรเป็นการจำลองทั้งหมด
      </footer>
    </main>
  );
}
