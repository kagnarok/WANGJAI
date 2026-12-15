import type { SectionDef, SectionKey } from '@/types/schema';
import { DIS, DOCT, LST, UNDECIDED, YN3 } from './options';
import type { Ctx } from '@/types/schema';

const is =
  (k: string, v: string) =>
  (c: Ctx): boolean =>
    c[k] === v;

export const SECTIONS: Record<SectionKey, SectionDef> = {
 personal:{n:'ข้อมูลส่วนตัว',en:'Personal Information',ic:'user',fields:[
  {k:'name',l:'ชื่อ-นามสกุล',t:'text',req:true},{k:'dob',l:'วันเดือนปีเกิด',t:'date',req:true,past:true},
  {k:'idno',l:'เลขประจำตัวประชาชน',t:'text',mask:true,hint:'เก็บเท่าที่จำเป็น และแสดงแบบปิดบางส่วน'},
  {k:'phone',l:'เบอร์โทรศัพท์',t:'tel',req:true},{k:'email',l:'อีเมล',t:'email'},
  {k:'address',l:'ที่อยู่',t:'textarea',full:true}]},
 health:{n:'ประวัติสุขภาพ',en:'Health Profile',ic:'pulse',fields:[
  {t:'group',l:'โรคประจำตัว (Chronic Diseases)'},
  {k:'chronic',l:'มีโรคประจำตัวหรือไม่',t:'radio',opts:['มี','ไม่มี','ไม่แน่ใจ'],req:true},
  {k:'diseases',l:'รายการโรค',t:'list',one:'โรค',show:is('chronic','มี'),title:i=>i.name==='อื่น ๆ'?i.other:i.name,fields:[
    {k:'name',l:'ชื่อโรค',t:'select',opts:DIS,req:true},{k:'other',l:'ระบุชื่อโรค',t:'text',show:is('name','อื่น ๆ'),req:true},
    {k:'diag',l:'วันที่วินิจฉัย',t:'date',past:true},{k:'provider',l:'โรงพยาบาล/แพทย์ผู้ดูแล',t:'text'},
    {k:'tstatus',l:'สถานะการรักษา',t:'radio',opts:['กำลังรักษา','ควบคุมอาการได้','หายแล้ว','อยู่ระหว่างติดตาม'],full:true},
    {k:'detail',l:'รายละเอียดเพิ่มเติม',t:'textarea',full:true}]},
  {t:'group',l:'ยาประจำ (Current Medications)'},
  {k:'meds',l:'รายการยา',t:'list',one:'ยา',title:i=>i.name,fields:[
    {k:'name',l:'ชื่อยา (ชื่อสามัญ/ชื่อการค้า)',t:'text',req:true},{k:'form',l:'รูปแบบยา',t:'select',opts:['เม็ด','แคปซูล','น้ำ','ฉีด','อื่น ๆ']},
    {k:'dose',l:'ขนาดยา',t:'text',ph:'เช่น 500 mg'},{k:'qty',l:'จำนวนที่ใช้ต่อครั้ง',t:'text'},
    {k:'freq',l:'ความถี่และช่วงเวลา',t:'text',ph:'เช่น วันละ 2 ครั้ง หลังอาหาร'},{k:'purpose',l:'ใช้รักษาโรค/อาการ',t:'text'},
    {k:'doctor',l:'แพทย์ผู้สั่งและโรงพยาบาล',t:'text'},{k:'start',l:'วันที่เริ่มใช้',t:'date'},{k:'stop',l:'วันที่หยุดใช้',t:'date'},
    {k:'label',l:'รูปฉลากยา (ถ้ามี)',t:'file'},{k:'mstatus',l:'สถานะ',t:'radio',opts:['กำลังใช้','หยุดใช้'],full:true}]},
  {t:'group',l:'ประวัติแพ้ยาและอาหาร (Allergies)'},
  {k:'drugA',l:'การแพ้ยา',t:'radio',opts:['ไม่เคยแพ้','เคยแพ้','ไม่ทราบ'],req:true},
  {k:'foodA',l:'การแพ้อาหาร',t:'radio',opts:['ไม่เคยแพ้','เคยแพ้','ไม่ทราบ'],req:true},
  {k:'allergies',l:'รายการที่แพ้',t:'list',one:'รายการแพ้',show:c=>c.drugA==='เคยแพ้'||c.foodA==='เคยแพ้',title:i=>(i.kind?i.kind+': ':'')+(i.name||''),fields:[
    {k:'kind',l:'ประเภท',t:'radio',opts:['ยา','อาหาร'],req:true},{k:'name',l:'ชื่อยา/อาหารที่แพ้',t:'text',req:true},
    {k:'sym',l:'อาการที่เกิดขึ้น',t:'checks',opts:['ผื่น','คัน','บวม','หายใจลำบาก','อาเจียน','อื่น ๆ'],full:true},
    {k:'sev',l:'ระดับความรุนแรง',t:'radio',opts:['ไม่รุนแรง','ปานกลาง','รุนแรง','ไม่ทราบ'],full:true},
    {k:'date',l:'วันที่เกิดอาการ',t:'date',past:true},{k:'place',l:'สถานพยาบาลที่รักษา',t:'text'},{k:'proof',l:'เอกสารยืนยัน (ถ้ามี)',t:'file'}]},
  {t:'group',l:'โรงพยาบาลและแพทย์ (Healthcare Providers)'},
  {k:'providers',l:'สถานพยาบาลและแพทย์',t:'list',one:'สถานพยาบาล/แพทย์',title:i=>i.name,fields:[
    {k:'ptype',l:'ประเภท',t:'radio',opts:['โรงพยาบาล','แพทย์'],req:true,full:true},{k:'name',l:'ชื่อ',t:'text',req:true},
    {k:'dept',l:'แผนก / สาขาความเชี่ยวชาญ',t:'text'},{k:'addr',l:'ที่อยู่ / โรงพยาบาลที่สังกัด',t:'text'},{k:'tel',l:'เบอร์ติดต่อ',t:'tel'},
    {k:'hn',l:'HN (ไม่บังคับ)',t:'text',show:is('ptype','โรงพยาบาล')},{k:'main',l:'ใช้เป็น',t:'radio',opts:['โรงพยาบาลหลัก','โรงพยาบาลสำรอง'],show:is('ptype','โรงพยาบาล')},
    {k:'cares',l:'โรค/อาการที่ดูแล',t:'text',show:is('ptype','แพทย์')}]},
  {t:'group',l:'ผู้ติดต่อฉุกเฉิน (Emergency Contacts)'},
  {k:'emerg',l:'ผู้ติดต่อฉุกเฉิน (เรียงตามลำดับการติดต่อ)',t:'list',one:'ผู้ติดต่อ',order:true,call:'tel1',title:i=>i.name,fields:[
    {k:'name',l:'ชื่อ-นามสกุล',t:'text',req:true},{k:'rel',l:'ความสัมพันธ์',t:'text'},
    {k:'tel1',l:'เบอร์โทรหลัก',t:'tel',req:true},{k:'tel2',l:'เบอร์โทรสำรอง',t:'tel'},{k:'note',l:'หมายเหตุ',t:'text',full:true}]}]},
 care:{n:'ความประสงค์ด้านการรักษา',en:'Medical Preferences',ic:'med',fields:[
  {t:'group',l:'ความประสงค์ทั่วไปด้านการรักษา'},
  {k:'treat',l:'แนวทางการรักษาที่ต้องการ',t:'radio',opts:['ต้องการรักษาเต็มที่','เน้นคุณภาพชีวิต','ต้องการปรึกษาแพทย์ก่อน',UNDECIDED],req:true},
  {k:'treatAt',l:'รับการรักษาที่ใดเมื่อเหมาะสม',t:'radio',opts:['โรงพยาบาล','บ้าน',UNDECIDED]},
  {k:'decide',l:'บุคคลที่ต้องการให้ร่วมตัดสินใจหรือรับทราบ',t:'contacts'},
  {k:'treatNote',l:'รายละเอียดเพิ่มเติม',t:'textarea'},
  {t:'group',l:'การดูแลแบบประคับประคอง (Palliative Care)'},
  {t:'note',x:'Palliative Care มุ่งเน้นคุณภาพชีวิตและบรรเทาความทุกข์ ไม่ได้หมายถึงการหยุดการรักษาทั้งหมดโดยอัตโนมัติ'},
  {k:'pal',l:'ความประสงค์',t:'radio',opts:['ต้องการ','ยังไม่ต้องการในขณะนี้','ขอปรึกษาแพทย์ก่อน',UNDECIDED],req:true},
  {k:'palNeeds',l:'ความต้องการด้านการดูแล',t:'checks',opts:['บรรเทาปวดหรืออาการทุกข์ทรมาน','ดูแลด้านจิตใจ/อารมณ์/จิตวิญญาณ','สนับสนุนครอบครัวและผู้ดูแล'],show:is('pal','ต้องการ')},
  {k:'palPlace',l:'สถานที่ดูแล',t:'radio',opts:['โรงพยาบาล','บ้าน','สถานดูแล','ปรึกษาทีมแพทย์'],show:is('pal','ต้องการ')},
  {k:'palWith',l:'บุคคลที่ต้องการให้อยู่ด้วย',t:'text',show:is('pal','ต้องการ')},
  {t:'group',l:'CPR / การกู้ชีพ (Resuscitation Preferences)'},
  {t:'note',w:true,x:'ตัวเลือกในแอปไม่ถือเป็นคำสั่ง DNR หรือคำสั่งทางการแพทย์โดยอัตโนมัติ ต้องตรวจสอบเอกสารแสดงเจตนาและข้อกำหนดที่เกี่ยวข้อง'},
  {k:'cpr',l:'กรณีหัวใจหยุดเต้นหรือหยุดหายใจ',t:'radio',opts:['ต้องการให้ทีมแพทย์พยายาม CPR','ไม่ประสงค์ CPR ในสถานการณ์ที่เข้าเงื่อนไขตามเอกสารแสดงเจตนาและกฎหมาย','ต้องการปรึกษาแพทย์ก่อน',UNDECIDED],req:true},
  {k:'cprCond',l:'เงื่อนไข / เหตุผล',t:'textarea'},{k:'cprReview',l:'วันที่ทบทวนครั้งถัดไป',t:'date'},{k:'cprDoc',l:'เอกสารประกอบ',t:'file'},
  {t:'group',l:'การรักษาที่ยื้อชีวิต (Life-Sustaining Treatment)'},
  {t:'note',x:'บันทึกแยกเป็นรายวิธี — การไม่ประสงค์รับการรักษาวิธีหนึ่ง ไม่ได้หมายถึงไม่ประสงค์รับการรักษาทุกชนิด'},
  {k:'l_vent',l:'เครื่องช่วยหายใจ',t:'radio',opts:LST},{k:'l_cpr',l:'การปั๊มหัวใจ',t:'radio',opts:LST},{k:'l_dial',l:'การฟอกไต',t:'radio',opts:LST},
  {k:'l_tube',l:'การให้อาหารทางสาย',t:'radio',opts:LST},{k:'l_fluid',l:'การให้สารน้ำ',t:'radio',opts:LST},{k:'l_icu',l:'การรักษาใน ICU',t:'radio',opts:LST},
  {k:'lstNote',l:'เงื่อนไข / เหตุผล / หมายเหตุ',t:'textarea'},
  {t:'group',l:'สภาพสุขภาพที่ไม่ต้องการยอมรับ'},
  {t:'note',x:'ระบบไม่ตัดสินแทนคุณว่าคุณภาพชีวิตแบบใดควรหรือไม่ควรยอมรับ'},
  {k:'unacc',l:'สภาพที่ไม่ต้องการให้เกิดขึ้น',t:'checks',opts:['ไม่สามารถสื่อสารหรือรับรู้ตามคุณค่าของตน','ช่วยเหลือตัวเองไม่ได้อย่างถาวร','มีความเจ็บปวดหรือทุกข์ทรมานรุนแรง','ต้องพึ่งพาเครื่องมือแพทย์ระยะยาว','ไม่สามารถใช้ชีวิตตามคุณค่าของตน']},
  {k:'unaccWhy',l:'เหตุผล ความหมายต่อคุณ และความประสงค์ด้านการดูแล',t:'textarea'},
  {t:'group',l:'สถานที่ที่ต้องการรับการดูแล (Preferred Place of Care)'},
  {k:'place',l:'สถานที่',t:'radio',opts:['บ้าน','โรงพยาบาล','สถานดูแล','อื่น ๆ',UNDECIDED]},
  {k:'placeAddr',l:'ที่อยู่หรือสถานที่',t:'text'},{k:'caregiver',l:'ผู้ดูแลหลัก',t:'text'},{k:'placeWhy',l:'เหตุผล',t:'textarea'},
  {t:'group',l:'การสื่อสารในช่วงท้ายของชีวิต'},
  {k:'informWho',l:'ผู้ที่ควรรับทราบอาการ',t:'contacts'},{k:'comm',l:'ผู้สื่อสารหลัก (เลือกจากผู้รับรู้)',t:'contact'},
  {k:'howTell',l:'วิธีแจ้งข่าว',t:'radio',opts:['แจ้งโดยตรง','ผ่านบุคคลที่กำหนด',UNDECIDED]},{k:'meet',l:'บุคคลที่ต้องการพบ',t:'text'}]},
 donation:{n:'ความประสงค์ในการบริจาค',en:'Donation Wishes',ic:'gift',fields:[
  {t:'group',l:'บริจาคอวัยวะ (Organ Donation)'},
  {k:'organ',l:'ความประสงค์',t:'radio',opts:YN3,req:true},
  {k:'organTypes',l:'อวัยวะหรือเนื้อเยื่อ',t:'checks',opts:['หัวใจ','ปอด','ตับ','ไต','กระจกตา','ผิวหนัง','เนื้อเยื่ออื่น ๆ'],show:is('organ','ประสงค์')},
  {k:'organAgency',l:'หน่วยงานที่ลงทะเบียน',t:'text',show:is('organ','ประสงค์')},{k:'organNo',l:'เลขทะเบียน',t:'text',show:is('organ','ประสงค์')},
  {k:'organDate',l:'วันที่ลงทะเบียน',t:'date',past:true,show:is('organ','ประสงค์')},{k:'organCard',l:'เอกสาร/บัตรผู้บริจาค',t:'file',show:is('organ','ประสงค์')},
  {k:'organKnow',l:'ผู้รับรู้ที่รับทราบ',t:'contacts',show:is('organ','ประสงค์')},
  {t:'note',x:'การบริจาคจริงขึ้นอยู่กับการประเมินทางการแพทย์และเงื่อนไขของหน่วยงานรับบริจาค'},
  {t:'group',l:'บริจาคร่างกาย (Body Donation)'},
  {k:'body',l:'ความประสงค์',t:'radio',opts:YN3,req:true},
  {k:'bodyInst',l:'สถาบัน/มหาวิทยาลัย/หน่วยงานรับบริจาค',t:'text',show:is('body','ประสงค์')},{k:'bodyNo',l:'เลขทะเบียน',t:'text',show:is('body','ประสงค์')},
  {k:'bodyDate',l:'วันที่ลงทะเบียน',t:'date',past:true,show:is('body','ประสงค์')},{k:'bodyTel',l:'เบอร์ติดต่อหน่วยงาน',t:'tel',show:is('body','ประสงค์')},
  {k:'bodyDoc',l:'เอกสารยืนยัน',t:'file',show:is('body','ประสงค์')},{k:'bodyKnow',l:'ผู้รับรู้ที่รับทราบ',t:'contacts',show:is('body','ประสงค์')}]},
 funeral:{n:'ความประสงค์หลังเสียชีวิต',en:'Funeral & Final Wishes',ic:'lotus',fields:[
  {t:'group',l:'รูปแบบพิธี'},
  {k:'cer',l:'รูปแบบพิธี',t:'radio',opts:['ศาสนาหรือพิธีตามที่ระบุ','พิธีเรียบง่าย','ไม่ประสงค์จัด','อื่น ๆ',UNDECIDED],req:true},
  {k:'cerDetail',l:'ระบุศาสนา/พิธี',t:'text',show:c=>c.cer==='ศาสนาหรือพิธีตามที่ระบุ'||c.cer==='อื่น ๆ'},
  {t:'group',l:'สถานที่จัดงาน'},
  {k:'venue',l:'สถานที่',t:'radio',opts:['วัด','ศาสนสถาน','บ้าน','สถานที่อื่น',UNDECIDED]},
  {k:'venueAddr',l:'ชื่อสถานที่ / ที่อยู่',t:'text'},{k:'venueTel',l:'เบอร์ติดต่อสถานที่',t:'tel'},{k:'coord',l:'ผู้ประสานงาน',t:'text'},
  {t:'group',l:'การจัดการร่างและรายละเอียดพิธี'},
  {k:'bodyH',l:'การจัดการร่าง',t:'radio',opts:['ฌาปนกิจ','ฝัง','บริจาคร่างกาย','อื่น ๆ',UNDECIDED],req:true},
  {k:'days',l:'ระยะเวลาจัดงาน',t:'text',ph:'เช่น สวดอภิธรรม 3 คืน'},
  {k:'details',l:'รายละเอียดพิธี (เพลง/บทสวด ดอกไม้ ของตกแต่ง)',t:'textarea'},
  {k:'guests',l:'บุคคลที่ต้องการเชิญ',t:'textarea'},{k:'host',l:'ผู้ดำเนินพิธี',t:'text'},{k:'budget',l:'งบประมาณโดยประมาณ (บาท)',t:'number'}]},
 docs:{n:'เอกสารสำคัญ',en:'Important Documents',ic:'file',listOnly:'items',fields:[
  {k:'items',l:'รายการเอกสาร',t:'list',one:'เอกสาร',title:i=>i.title,fields:[
   {k:'title',l:'ชื่อเอกสาร',t:'text',req:true},{k:'dtype',l:'ประเภท',t:'select',opts:DOCT,req:true},
   {k:'file',l:'ไฟล์แนบ',t:'file',req:true},{k:'note',l:'หมายเหตุ',t:'text'},
   {k:'orig',l:'สถานที่เก็บต้นฉบับ',t:'text',ph:'เช่น ตู้เซฟห้องนอน ลิ้นชักบน'},{k:'knows',l:'ผู้รับรู้ที่ทราบตำแหน่ง',t:'contacts',full:true}]}]},
 legacy:{n:'เรื่องราวและสิ่งที่ฝากไว้',en:'Personal Legacy',ic:'book',fields:[
  {k:'story',l:'เรื่องราวที่อยากเล่าให้คนที่รัก',t:'textarea'},
  {k:'msgs',l:'ข้อความสุดท้าย',t:'list',one:'ข้อความ',title:i=>'ถึง '+(i.to||''),fields:[
   {k:'to',l:'ถึง (ครอบครัว คู่สมรส บุตร เพื่อน)',t:'text',req:true},{k:'body',l:'ข้อความ',t:'textarea',req:true,full:true},
   {k:'media',l:'ไฟล์เสียง/วิดีโอ (ถ้ามี)',t:'file'},{k:'when',l:'เปิดเผยเมื่อ',t:'select',opts:['หลังคำขอได้รับอนุมัติ','ครบ 1 ปีหลังเสียชีวิต','วันสำคัญที่ระบุในข้อความ']},
   {k:'see',l:'ผู้มีสิทธิ์เห็น',t:'contacts',full:true}]}]}
};
