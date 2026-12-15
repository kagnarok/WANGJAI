# WANGJAI editable vector screens

หน้าจอสร้างใหม่จาก `../03-mobile-ui-screens.png` โดยรักษาข้อความ สี และองค์ประกอบ UI ให้แก้ไขได้ในโปรแกรมที่รองรับ SVG เช่น Figma, Illustrator และ Inkscape

## Files

- `mobile/screen-01.svg` – `mobile/screen-14.svg`: mobile artboards ขนาด 390 × 844 px
- `desktop/screen-01.svg` – `desktop/screen-14.svg`: desktop artboards ขนาด 1440 × 1024 px
- `assets/images/`: ภาพใบหน้า raster ที่ตัดออกจากหน้าจอต้นฉบับ
- `assets/illustrations/`: ภาพประกอบ SVG ที่แยกเป็นไฟล์และแก้ไขได้
- `assets/buttons/`: ปุ่ม SVG แยกสำหรับใช้เป็น design reference
- `assets/manifest.json`: รายการ asset และหน้าจอที่ใช้งาน
- `generate.py`: ตัวสร้าง SVG ทั้งหมด

ภายใน screen SVG รูป ปุ่ม แถวรายการ และ bottom navigation ถูกแยกเป็นกลุ่ม `data-component` เพื่อให้เลือกแก้ไขได้โดยไม่ต้อง flatten หน้าจอ ภาพใบหน้าถูกฝังเป็น base64 จึงย้าย screen SVG ไปใช้แยกต่างหากได้โดยไม่ต้องคัดลอกโฟลเดอร์ `assets`

## Editing

- ข้อความทั้งหมดเป็น SVG `<text>` และใช้ `IBM Plex Sans Thai` โดยมี `Noto Sans Thai` และ Arial เป็น fallback
- สี เส้น รูปทรง ปุ่ม ไอคอน และภาพประกอบเป็น vector
- ภาพถ่ายใบหน้าเป็น raster image ที่ฝังอยู่ใน SVG เพราะไม่เหมาะกับการแปลงเป็นเส้น vector
- รูปอยู่ในกลุ่ม `data-component="image"`; ปุ่มอยู่ใน `data-component="button"`; แถวรายการและ navigation แยกเป็นกลุ่มของตัวเอง
- ไฟล์ใช้งานบนเว็บอยู่ใน `public/images/wangjai/` ตามกฎ `.kiro/steering/design-assets.md`
- mobile screens 01–07 เป็น onboarding flow
- desktop screens 01–07 ใช้ split-screen onboarding layout
- mobile screens 08–14 ใช้ bottom navigation
- desktop screens 08–14 ใช้ sidebar navigation และ responsive content grid

## Regenerate

```sh
python3 resources/design/vector-screens/generate.py
```

คำสั่งนี้เขียนทับไฟล์ใน `mobile/`, `desktop/`, `assets/buttons/` และ `assets/illustrations/` พร้อมซิงก์รูปใช้งานไปที่ `public/images/wangjai/` หากต้องการแก้เฉพาะไฟล์ SVG ใน Figma หรือ Illustrator ไม่ต้องรันคำสั่งนี้อีก
