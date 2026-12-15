/** User-facing text for a scan failure code (DOMException name, 'noframes', 'timeout' or 'model'). */
export function faceErrorText(name: string): string {
  if (name === 'NotAllowedError')
    return 'ไม่ได้รับอนุญาตให้ใช้กล้อง กรุณาอนุญาตการใช้กล้องสำหรับเว็บนี้ในการตั้งค่าเบราว์เซอร์ แล้วกด “ลองอีกครั้ง”';
  if (name === 'NotFoundError') return 'ไม่พบกล้องบนอุปกรณ์นี้';
  if (['NotReadableError', 'AbortError', 'noframes'].includes(name))
    return 'กล้องไม่ส่งภาพ อาจมีแอปหรือแท็บอื่นใช้กล้องอยู่ ปิดแอปหรือแท็บนั้นแล้วกด “ลองอีกครั้ง”';
  if (name === 'timeout')
    return 'ทำตามขั้นตอนไม่สำเร็จภายในเวลาที่กำหนด อยู่ในที่ที่มีแสงเพียงพอ ไม่สวมแว่นกันแดดหรือหน้ากาก แล้วกด “ลองอีกครั้ง”';
  if (name === 'model') return 'โหลดตัวตรวจจับใบหน้าไม่สำเร็จ ตรวจการเชื่อมต่ออินเทอร์เน็ตแล้วกด “ลองอีกครั้ง”';
  if (name === 'unsupported') return 'เบราว์เซอร์นี้ใช้กล้องไม่ได้ (ต้องเปิดผ่าน https หรือ localhost)';
  return `เปิดกล้องไม่สำเร็จ (${name || 'error'})`;
}
