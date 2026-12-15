#!/usr/bin/env python3
"""Generate editable mobile and desktop SVG screens for WANGJAI."""
from pathlib import Path
from html import escape
import base64
import shutil

ROOT = Path(__file__).parent
MOBILE = ROOT / "mobile"
DESKTOP = ROOT / "desktop"
ASSETS = ROOT / "assets"
IMAGES = ASSETS / "images"
ILLUSTRATIONS = ASSETS / "illustrations"
BUTTONS = ASSETS / "buttons"
PUBLIC = ROOT.parents[2] / "public" / "images" / "wangjai"
PUBLIC_ILLUSTRATIONS = PUBLIC / "illustrations"
for folder in (MOBILE, DESKTOP, IMAGES, ILLUSTRATIONS, BUTTONS, PUBLIC, PUBLIC_ILLUSTRATIONS):
    folder.mkdir(parents=True, exist_ok=True)

C = {
    "bg":"#F4F2FD", "card":"#FFFFFF", "ink":"#1D1A38", "mut":"#6B6891",
    "line":"#E5E0F8", "soft":"#EFEBFF", "p":"#6B4EF0", "p2":"#8A6DFF",
    "blue":"#4A86F0", "ok":"#19A866", "okb":"#E7F7EC", "warn":"#B45309",
    "warnb":"#FDF3E2", "info":"#1D5FD1", "infob":"#E6EFFF", "white":"#FFFFFF"
}

def data_uri(filename):
    p = IMAGES / filename
    return "data:image/png;base64," + base64.b64encode(p.read_bytes()).decode()

PORTRAITS = {
    "face": data_uri("face-registration.png"),
    "owner": data_uri("avatar-owner.png"),
    "contact1": data_uri("avatar-contact-1.png"),
    "contact2": data_uri("avatar-contact-2.png"),
}

def rect(x,y,w,h,fill="none",r=0,stroke="none",sw=1,extra=""):
    return f'<rect x="{x}" y="{y}" width="{w}" height="{h}" rx="{r}" fill="{fill}" stroke="{stroke}" stroke-width="{sw}" {extra}/>'

def circle(x,y,r,fill="none",stroke="none",sw=1,extra=""):
    return f'<circle cx="{x}" cy="{y}" r="{r}" fill="{fill}" stroke="{stroke}" stroke-width="{sw}" {extra}/>'

def line(x1,y1,x2,y2,stroke,sw=2,dash=""):
    d = f' stroke-dasharray="{dash}"' if dash else ""
    return f'<line x1="{x1}" y1="{y1}" x2="{x2}" y2="{y2}" stroke="{stroke}" stroke-width="{sw}" stroke-linecap="round"{d}/>'

def text(x,y,s,size=16,weight=400,fill=None,anchor="start",cls="",opacity=1):
    fill = fill or C["ink"]
    return f'<text x="{x}" y="{y}" class="t {cls}" font-size="{size}" font-weight="{weight}" fill="{fill}" text-anchor="{anchor}" opacity="{opacity}">{escape(s)}</text>'

def multiline(x,y,lines,size=16,weight=400,fill=None,anchor="start",gap=None):
    gap = gap or round(size*1.45)
    return "".join(text(x,y+i*gap,s,size,weight,fill,anchor) for i,s in enumerate(lines))

def image(x,y,w,h,uri,r=0,label="Photo"):
    clip = f'clip-path="inset(0 round {r}px)"' if r else ""
    return f'<g data-component="image" inkscape:label="{escape(label)}"><image x="{x}" y="{y}" width="{w}" height="{h}" href="{uri}" preserveAspectRatio="xMidYMid slice" {clip}/></g>'

def icon(kind,x,y,size=24,color=None,sw=2):
    color = color or C["p"]
    s=size/24; tr=f'translate({x} {y}) scale({s})'
    paths={
      "back":'<path d="M15 18l-6-6 6-6M9 12h11"/>',
      "check":'<path d="M5 12l4 4L19 6"/>',
      "lock":'<rect x="5" y="10" width="14" height="11" rx="2"/><path d="M8 10V7a4 4 0 018 0v3M12 14v3"/>',
      "phone":'<path d="M7 3l3 4-2 2c1.6 3.2 3.8 5.4 7 7l2-2 4 3-2 4C10 20 4 14 3 5z"/>',
      "user":'<circle cx="12" cy="7" r="4"/><path d="M4 21a8 8 0 0116 0"/>',
      "users":'<circle cx="9" cy="8" r="3"/><circle cx="17" cy="9" r="3"/><path d="M3 20a6 6 0 0112 0M13 20a5 5 0 018 0"/>',
      "wallet":'<rect x="3" y="6" width="18" height="14" rx="3"/><path d="M3 9h15M15 13h6v4h-6z"/>',
      "doc":'<path d="M6 2h8l4 4v16H6zM14 2v5h5M9 12h6M9 16h6"/>',
      "shield":'<path d="M12 2l8 4v6c0 5-3 8-8 10-5-2-8-5-8-10V6zM9 12l2 2 4-5"/>',
      "bell":'<path d="M6 9a6 6 0 0112 0v5l2 3H4l2-3zM10 20h4"/>',
      "home":'<path d="M3 11l9-8 9 8v10h-6v-7H9v7H3z"/>',
      "camera":'<rect x="3" y="6" width="18" height="14" rx="3"/><circle cx="12" cy="13" r="4"/><path d="M8 6l2-3h4l2 3"/>',
      "sun":'<circle cx="12" cy="12" r="4"/><path d="M12 2v2M12 20v2M2 12h2M20 12h2M5 5l1.5 1.5M17.5 17.5L19 19M19 5l-1.5 1.5M6.5 17.5L5 19"/>',
      "eye":'<path d="M2 12s4-7 10-7 10 7 10 7-4 7-10 7S2 12 2 12z"/><circle cx="12" cy="12" r="3"/>',
      "id":'<rect x="2" y="5" width="20" height="14" rx="3"/><circle cx="8" cy="11" r="3"/><path d="M4 17c1-3 7-3 8 0M14 9h5M14 13h5"/>',
      "plus":'<path d="M12 5v14M5 12h14"/>',
      "folder":'<path d="M3 6h7l2 2h9v12H3z"/>',
      "heart":'<path d="M12 21S3 15 3 8a5 5 0 019-3 5 5 0 019 3c0 7-9 13-9 13z"/>',
      "bank":'<path d="M3 9h18L12 3zM5 10v8M9 10v8M15 10v8M19 10v8M3 21h18"/>',
      "car":'<path d="M4 14l2-6h12l2 6v5H4zM7 19v2M17 19v2M6 14h12"/>',
      "chart":'<path d="M4 20V10M10 20V4M16 20v-7M22 20H2"/>',
      "more":'<circle cx="5" cy="12" r="1" fill="currentColor"/><circle cx="12" cy="12" r="1" fill="currentColor"/><circle cx="19" cy="12" r="1" fill="currentColor"/>',
    }
    body=paths.get(kind, paths["more"])
    return f'<g transform="{tr}" fill="none" stroke="{color}" stroke-width="{sw}" stroke-linecap="round" stroke-linejoin="round">{body}</g>'

def icon_tile(x,y,kind,size=44,fill=None,color=None,r=13):
    fill=fill or C["soft"]; color=color or C["p"]
    return rect(x,y,size,size,fill,r)+icon(kind,x+(size-24)/2,y+(size-24)/2,24,color)

def button(x,y,w,label,secondary=False,h=52):
    variant = "secondary-outline" if secondary else "primary"
    if secondary:
        content = rect(x,y,w,h,C["card"],26,C["p"],1.5)+text(x+w/2,y+h/2+6,label,16,600,C["p"],"middle")
    else:
        content = rect(x,y,w,h,"url(#grad)",26)+text(x+w/2,y+h/2+6,label,16,600,C["white"],"middle")
    return f'<g data-component="button" data-variant="{variant}" inkscape:label="Button — {escape(label)}">{content}</g>'

def chip(x,y,label,kind="p",w=None):
    colors={"p":(C["soft"],C["p"]),"ok":(C["okb"],C["ok"]),"blue":(C["infob"],C["info"]),"warn":(C["warnb"],C["warn"])}
    bg,fg=colors[kind]; w=w or max(62,len(label)*7.6+20)
    return rect(x,y,w,27,bg,14)+text(x+w/2,y+18,label,12,600,fg,"middle")

def check_badge(x,y,r=12):
    return circle(x,y,r,C["ok"])+icon("check",x-8,y-8,16,C["white"],2.5)

def card(x,y,w,h,r=20,fill=None,shadow=True):
    extra='filter="url(#shadow)"' if shadow else ''
    return rect(x,y,w,h,fill or C["card"],r,C["line"],1,extra)

def field(x,y,w,label,value,required=False):
    out=text(x,y,label+(" *" if required else ""),13,600,C["ink"])
    out+=rect(x,y+9,w,46,C["card"],11,C["line"],1.5)
    out+=text(x+14,y+39,value,14,400,C["ink"])
    return out

def row_card(x,y,w,title,subtitle="",kind="doc",status="",h=72):
    out=card(x,y,w,h,16)
    out+=icon_tile(x+12,y+(h-42)/2,kind,42)
    out+=text(x+66,y+29,title,15,600)
    if subtitle: out+=text(x+66,y+50,subtitle,11.5,400,C["mut"])
    if status=="check": out+=check_badge(x+w-25,y+h/2,10)
    elif status: out+=chip(x+w-92,y+22,status,"ok",78)
    else: out+=text(x+w-22,y+h/2+6,"›",28,400,C["mut"],"middle")
    return f'<g data-component="row-button" inkscape:label="Row — {escape(title)}">{out}</g>'

def status_bar(w=390):
    return text(20,25,"9:41",12,600,C["white"])+text(w-20,25,"▮▮  ◉  ▰",10,600,C["white"],"end")

def logo(x,y,scale=1,color=None):
    color=color or C["white"]
    p=f'<path d="M0 12C0-5 19-8 28 8C37-8 56-5 56 12C56 27 39 39 28 48C17 39 0 27 0 12Z" fill="none" stroke="{color}" stroke-width="5" stroke-linecap="round"/>'
    return f'<g transform="translate({x} {y}) scale({scale})">{p}</g>'

def svg_open(w,h,title):
    return f'''<?xml version="1.0" encoding="UTF-8"?>
<svg xmlns="http://www.w3.org/2000/svg" xmlns:xlink="http://www.w3.org/1999/xlink" xmlns:inkscape="http://www.inkscape.org/namespaces/inkscape" width="{w}" height="{h}" viewBox="0 0 {w} {h}" role="img" aria-labelledby="title desc">
<title id="title">{escape(title)}</title><desc id="desc">Editable WANGJAI interface design. Text remains editable; portrait photos are embedded raster images.</desc>
<defs>
 <linearGradient id="grad" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#4A86F0"/><stop offset="0.52" stop-color="#6B4EF0"/><stop offset="1" stop-color="#9B70F5"/></linearGradient>
 <linearGradient id="softGrad" x1="0" y1="0" x2="0" y2="1"><stop stop-color="#EFF6FF"/><stop offset="0.5" stop-color="#F1E9FF"/><stop offset="1" stop-color="#FFF0EE"/></linearGradient>
 <filter id="shadow" x="-20%" y="-20%" width="140%" height="150%"><feDropShadow dx="0" dy="4" stdDeviation="8" flood-color="#4B30B0" flood-opacity="0.10"/></filter>
 <clipPath id="screenClip"><rect width="390" height="844" rx="32"/></clipPath>
</defs>
<style>.t{{font-family:'IBM Plex Sans Thai','Noto Sans Thai',Arial,sans-serif}} text{{dominant-baseline:auto}} .editable{{isolation:isolate}}</style>
'''

def svg_close(): return "</svg>\n"

def mobile_shell(title, body, back=True, hero_icon=None, body_y=122, nav=False):
    out='<g inkscape:groupmode="layer" inkscape:label="Background" clip-path="url(#screenClip)">'
    out+=rect(0,0,390,844,C["bg"])+rect(0,0,390,190,"url(#grad)")
    out+=status_bar()
    if back: out+=icon("back",16,43,27,C["white"])
    if hero_icon:
        out+=circle(195,78,34,C["white"],C["line"],1)+icon(hero_icon,181,64,28,C["p"])
    else: out+=text(195,72,title,21,600,C["white"],"middle")
    out+=f'<path d="M0 {body_y+26} Q45 {body_y+45} 92 {body_y+26} H390 V844 H0Z" fill="{C["card"]}"/>'
    out+=rect(0,body_y,390,844-body_y,C["card"],28,C["line"],1)
    out+='</g><g inkscape:groupmode="layer" inkscape:label="Editable content" class="editable">'
    if hero_icon: out+=text(195,body_y+52,title,20,600,C["ink"],"middle")
    out+=body
    if nav: out+=bottom_nav()
    out+='</g>'
    return out

def bottom_nav(active=0):
    labels=[("home","หน้าหลัก"),("id","ข้อมูลของฉัน"),("users","ผู้รับรู้"),("shield","การเข้าถึง")]
    out=rect(0,764,390,80,C["card"],0,C["line"],1)
    for i,(ic,lb) in enumerate(labels):
        x=49+i*97.5; col=C["p"] if i==active else C["mut"]
        item=icon(ic,x-12,778,24,col)+text(x,820,lb,11,600 if i==active else 400,col,"middle")
        out+=f'<g data-component="navigation-button" inkscape:label="Navigation — {escape(lb)}">{item}</g>'
    return f'<g inkscape:label="Bottom navigation" data-component="navigation">{out}</g>'

def steps(x,y,current=1,w=280):
    out=line(x+18,y+16,x+w-18,y+16,C["line"],4)
    for i in range(4):
        cx=x+i*(w/3); active=i+1<=current
        out+=circle(cx,y+16,16,C["p"] if active else C["card"],C["line"],2)
        out+=text(cx,y+22,str(i+1),13,700,C["white"] if active else C["p"],"middle")
    return out

SCREEN_TITLES=["เริ่มต้นใช้งาน","ลงทะเบียน","ตรวจสอบข้อมูลกับ DOPA","ยืนยันเบอร์มือถือ","ตั้งรหัส PIN","ลงทะเบียนใบหน้า","ลงทะเบียนสำเร็จ","หน้าหลัก","ข้อมูลผู้กรอก","การดูแลแบบประคับประคอง","ข้อมูลทรัพย์สิน","เอกสารสำคัญ","ข้อมูลผู้รับรู้","การเข้าถึงข้อมูล"]

def mobile_screen(n):
    title=SCREEN_TITLES[n-1]
    if n==1:
        b=rect(0,0,390,844,"url(#softGrad)")+rect(0,0,390,360,"url(#grad)",0,extra='opacity="0.88"')+status_bar()
        b+=logo(154,82,1.45)+text(195,183,"WANGJAI",31,700,C["white"],"middle")+text(195,216,"วางใจ",27,500,C["white"],"middle")
        b+=multiline(195,258,["วางแผนชีวิต ฝากความตั้งใจ","ส่งต่อสิ่งสำคัญให้คนที่ไว้ใจ"],16,400,C["white"],"middle",25)
        b+='<path d="M35 555 Q195 370 355 555" fill="#E4D9FF" opacity=".7"/><path d="M45 554 Q200 445 345 554" fill="#D2C1FA"/>'
        b+='<path d="M195 530v-135M195 430l-72-62M195 440l70-71M145 405l-35-42M245 402l35-46" stroke="#765BE1" stroke-width="9" stroke-linecap="round"/>'
        for cx,cy,r in [(112,350,48),(157,335,54),(208,344,62),(263,355,52),(145,387,55),(230,390,57)]: b+=circle(cx,cy,r,"#755DE3",extra='opacity=".88"')
        b+=line(160,555,160,522,C["p"],6)+circle(160,510,10,C["p"])+line(216,555,216,512,C["p"],6)+circle(216,498,12,C["p"])+line(188,555,188,530,C["p"],5)+circle(188,519,8,C["p"])
        for i,(ic,lab) in enumerate([("doc","บันทึกความประสงค์"),("wallet","จัดการทรัพย์สิน"),("shield","ส่งต่ออย่างปลอดภัย")]):
            x=65+i*130;b+=icon_tile(x-22,588,ic,44,C["card"],C["p"],14)+multiline(x,652,lab.split(" "),11,500,C["ink"],"middle",16)
        b+=button(28,724,334,"เริ่มต้นใช้งาน")+button(28,786,334,"เข้าสู่ระบบ",True,44)
        return svg_open(390,844,title)+'<g clip-path="url(#screenClip)">'+b+'</g>'+svg_close()
    if n==2:
        body=steps(56,152,1,278)+text(24,221,"ยืนยันตัวตนด้วยบัตรประชาชน",17,600)
        body+=card(24,241,342,170,18,fill=C["infob"],shadow=False)+text(195,266,"บัตรประจำตัวประชาชน",12,600,C["info"],"middle")
        body+=rect(45,284,54,39,"#E8BC52",8)+line(52,296,91,296,"#C29432",1)+line(52,308,91,308,"#C29432",1)
        body+=circle(301,307,26,"#5B83BB")+icon("user",289,295,24,C["white"])
        for y,w in [(290,104),(312,80),(335,150)]: body+=rect(117,y,w,8,"#76A8E5",4)
        for i,(ic,lab) in enumerate([("id","สแกนบัตรประชาชน"),("check","ตรวจสอบข้อมูลกับ DOPA"),("phone","ยืนยันเบอร์มือถือ"),("lock","ตั้งรหัส PIN")]):
            y=438+i*52;body+=icon_tile(27,y-19,ic,38,C["soft"],C["p"],12)+text(78,y+6,lab,14.5,500)
        body+=button(24,766,342,"สแกนบัตรประชาชน")
        return svg_open(390,844,title)+mobile_shell("ลงทะเบียน",body,True,None,112)+svg_close()
    if n==3:
        body=circle(195,232,52,C["okb"])+circle(195,232,36,C["ok"])+icon("check",177,214,36,C["white"],3)
        body+=text(195,313,"ตรวจสอบข้อมูลสำเร็จ",20,700,C["ink"],"middle")+text(195,339,"(DOPA)",16,400,C["ink"],"middle")
        body+=card(24,366,342,181,16,shadow=False)
        for i,(lab,val) in enumerate([("ชื่อ-นามสกุล","คุณวางใจ ใจดี"),("เลขประจำตัวประชาชน","1-2345-67890-12-3"),("วันเดือนปีเกิด","19 พ.ค. 2536")]):
            y=394+i*50;body+=text(40,y,lab,11.5,400,C["mut"])+text(40,y+21,val,15,600)
            if i<2:body+=line(40,y+31,350,y+31,C["line"],1)
        body+=check_badge(38,580,11)+text(58,586,"ข้อมูลตรงตามฐานข้อมูลกรมการปกครอง",12.5,600,C["ok"])+button(24,766,342,"ถัดไป")
        return svg_open(390,844,title)+mobile_shell(title,body,True,"check",112)+svg_close()
    if n==4:
        body=icon_tile(151,205,"phone",88,C["soft"],C["p"],25)+chip(211,239,"OTP","p",61)
        body+=text(195,329,"กรอกรหัส OTP",21,700,C["ink"],"middle")+text(195,360,"ที่ส่งไปยังเบอร์ 081-234-5678",14,400,C["ink"],"middle")
        for i,d in enumerate("247591"):
            x=25+i*58;body+=rect(x,398,50,58,C["card"],12,C["line"],1.5)+text(x+25,436,d,20,700,C["ink"],"middle")
        body+=text(195,506,"ไม่ได้รับรหัส?  ส่งอีกครั้ง (58s)",14,400,C["mut"],"middle")+button(24,766,342,"ถัดไป")
        return svg_open(390,844,title)+mobile_shell(title,body,True,"phone",112)+svg_close()
    if n==5:
        body=icon_tile(151,205,"lock",88,C["soft"],C["p"],25)+text(195,329,"ตั้งรหัส PIN 6 หลัก",19,700,C["ink"],"middle")+text(195,357,"สำหรับเข้าใช้งานแอป",14,400,C["mut"],"middle")
        for i in range(6):
            x=25+i*58;body+=rect(x,394,50,58,C["card"],12,C["line"],1.5)+circle(x+25,423,6,C["ink"])
        body+=text(195,500,"ยืนยันรหัส PIN อีกครั้ง",15,500,C["ink"],"middle")
        for i in range(6): body+=circle(71+i*50,548,5,C["ink"])
        body+=check_badge(36,608,9)+text(54,613,"PIN 6 หลัก",12.5,500)+check_badge(36,640,9)+text(54,645,"ไม่ใช้วันเกิดหรือเลขที่คาดเดาง่าย",12.5,500)+button(24,766,342,"สร้างบัญชี")
        return svg_open(390,844,title)+mobile_shell(title,body,True,"lock",112)+svg_close()
    if n==6:
        body=image(51,178,288,336,PORTRAITS["face"],28)
        for path in ["M74 230v-25h25","M316 230v-25h-25","M74 463v25h25","M316 463v25h-25"]: body+=f'<path d="{path}" fill="none" stroke="#fff" stroke-width="8" stroke-linecap="round"/>'
        hints=[("camera","มองกล้อง","ตรง"),("eye","ไม่สวม","แว่นกันแดด"),("sun","อยู่ใน","ที่แสงเพียงพอ")]
        for i,(ic,a,b) in enumerate(hints):
            x=73+i*122;body+=icon_tile(x-23,544,ic,46,C["soft"],C["p"],23)+text(x,610,a,11.5,500,C["ink"],"middle")+text(x,627,b,11.5,500,C["ink"],"middle")
        body+=button(24,766,342,"สแกนใบหน้า")
        return svg_open(390,844,title)+mobile_shell("ลงทะเบียนใบหน้า",body,True,"lock",112)+svg_close()
    if n==7:
        body=circle(195,237,90,C["white"],extra='opacity=".65"')+circle(195,237,58,"#43C985")+icon("check",165,207,60,C["white"],3)
        body+=text(195,370,"ลงทะเบียนสำเร็จ",25,700,C["ink"],"middle")+multiline(195,423,["คุณสามารถเริ่มจัดการข้อมูล","และบันทึกความประสงค์ได้แล้ว"],15,400,C["mut"],"middle",27)+button(24,766,342,"เข้าสู่หน้าหลัก")
        return svg_open(390,844,title)+mobile_shell("",body,False,None,92)+svg_close()
    if n==8:
        b=rect(0,0,390,844,C["bg"])+rect(0,0,390,150,"url(#grad)")+status_bar()+text(22,74,"WANGJAI",21,700,C["white"])+text(22,99,"วางใจ",16,500,C["white"])+icon("bell",338,56,30,C["white"])
        b+=card(14,112,362,116,24)+image(31,130,70,70,PORTRAITS["owner"],35)+text(120,151,"สวัสดี",13,400)+text(120,180,"คุณวางใจ ใจดี",20,700)+chip(120,190,"บัญชีเจ้าของข้อมูล","blue",144)
        b+=card(14,242,362,92,18)+text(30,272,"ความคืบหน้าการจัดทำข้อมูล",13,600)+text(349,272,"65%",20,700,C["p"],"end")+rect(30,292,330,12,"#DDD5FA",6)+rect(30,292,214,12,"url(#grad)",6)
        rows=[("user","1 ข้อมูลผู้กรอก","ข้อมูลชีวิต สุขภาพ ทรัพย์สิน และสวัสดิ์"),("users","2. ข้อมูลผู้รับรู้","บุคคลที่ไว้วางใจทราบและรับแจ้งเตือน"),("wallet","3 การเข้าถึงข้อมูล","ยื่นคำขอและตรวจสอบการอนุมัติ")]
        for i,rw in enumerate(rows): b+=row_card(14,351+i*112,362,rw[1],rw[2],rw[0],"",96)
        b+=bottom_nav(0)
        return svg_open(390,844,title)+'<g clip-path="url(#screenClip)">'+b+'</g>'+svg_close()
    if n==9:
        body=""
        rows=[("id","1. ข้อมูลส่วนตัว","check"),("heart","2. การดูแลการรักษ",""),("doc","3. ช่วงท้ายของชีวิต",""),("wallet","4. ทรัพย์สิน",""),("doc","5. เอกสารสำคัญ",""),("shield","6. การจัดการงานศพ","")]
        for i,(ic,lab,st) in enumerate(rows): body+=row_card(18,145+i*76,354,lab,"",ic,st,62)
        body+=rect(18,617,354,104,C["warnb"],16)+icon_tile(30,630,"bell",36,C["card"],C["warn"],18)+text(79,652,"ก่อนบันทึกข้อมูล",14,700,C["warn"])+multiline(79,675,["ต้องยืนยันตัวตนด้วยใบหน้า (FR)","ทุกครั้ง และเลือกผู้รับรู้"],11.5,400,C["ink"],"start",18)+bottom_nav(0)
        return svg_open(390,844,title)+mobile_shell(title,body,True,None,104)+svg_close()
    if n==10:
        body=text(22,153,"การดูแลแบบประคับประคอง",18,700)+text(22,177,"(Palliative Care)",13,400,C["mut"])+multiline(22,211,["มุ่งพัฒนาคุณภาพชีวิต บรรเทาความเจ็บปวด","เมื่อมีอาการเจ็บป่วยระยะรุนแรง"],12,400,C["ink"],"start",19)
        opts=[("ฉันเห็นด้วยกับแนวทาง","การดูแลแบบประคับประคอง"),("ฉันยังไม่ค่อยเข้าใจ และต้องการ","ข้อมูลเพิ่มเติม"),("ฉันไม่เห็นด้วย และต้องการการรักษา","อย่างเต็มที่ที่สุด")]
        for i,(a,b) in enumerate(opts):
            y=274+i*103;body+=card(18,y,354,88,16,C["soft"] if i==0 else C["card"],False)+circle(44,y+44,12,C["p"] if i==0 else C["card"],C["p"] if i==0 else C["line"],2)
            if i==0:body+=circle(44,y+44,4,C["white"])
            body+=multiline(70,y+34,[a,b],13.5,500,C["ink"],"start",22)
        body+=text(22,706,"2 จาก 6",12,400,C["mut"])+button(18,748,154,"ย้อนกลับ",True)+button(184,748,188,"ถัดไป")
        return svg_open(390,844,title)+mobile_shell("4. ข้อมูลทรัพย์สิน",body,True,None,104)+svg_close()
    if n==11:
        rows=[("bank","บัญชีธนาคาร","2 รายการ"),("shield","ประกันชีวิต / สุขภาพ","1 รายการ"),("home","บ้าน / ที่ดิน","1 รายการ"),("car","รถยนต์ / ยานพาหนะ","1 รายการ"),("chart","หุ้น / กองทุน / การลงทุน","0 รายการ"),("wallet","หนี้สิน / ภาระผูกพัน","1 รายการ")]
        body="".join(row_card(18,140+i*83,354,a,b,ic,"",70) for i,(ic,a,b) in enumerate(rows))+button(18,744,354,"＋  เพิ่มรายการทรัพย์สิน")
        return svg_open(390,844,title)+mobile_shell("4. ข้อมูลทรัพย์สิน",body,True,None,104)+svg_close()
    if n==12:
        body=card(16,140,358,494,18,shadow=False)+field(32,181,326,"ธนาคาร","ธนาคารกรุงเทพ",True)+field(32,260,326,"ประเภทบัญชี","ออมทรัพย์",True)+field(32,339,326,"เลขบัญชี","123-4-567890",True)+field(32,418,326,"ชื่อเจ้าของบัญชี","คุณวางใจ ใจดี")+field(32,497,326,"สาขา / ช่องทางติดต่อ","สาขาพหลโยธิน")
        body+=rect(24,650,342,62,C["infob"],13)+circle(47,681,11,C["info"])+text(47,686,"i",13,700,C["white"],"middle")+text(67,676,"ไม่จัดเก็บ PIN, รหัสผ่าน, CVV หรือ",11.5,500,C["info"])+text(67,696,"OTP ของบัญชีธนาคาร",11.5,500,C["info"])+button(18,750,354,"บันทึก")
        return svg_open(390,844,title)+mobile_shell("5. เอกสารสำคัญ",body,True,None,104)+svg_close()
    if n==13:
        body=""
        contacts=[("contact1","คุณสมใจ ใจดี","คู่สมรส","089-123-4567"),("contact2","คุณสมชาย ใจดี","บุตร","081-456-7890")]
        for i,(pic,name,rel,phone) in enumerate(contacts):
            y=142+i*124;body+=card(18,y,354,108,19)+image(34,y+18,58,58,PORTRAITS[pic],29)+text(110,y+36,name,16,700)+chip(110,y+49,rel,"p",70)+chip(246,y+17,"✓ ยืนยันแล้ว","ok",110)+icon("phone",110,y+80,16,C["mut"])+text(132,y+94,phone,13,500,C["mut"])
        body+=button(18,406,354,"＋  เพิ่มผู้รับรู้",True)
        body+=card(18,480,354,150,18,shadow=False)+text(36,513,"ช่องทางแจ้งเตือน",15,700)
        for i,lab in enumerate(["Push Notification (แนะนำ)","SMS"]):
            y=548+i*43;body+=rect(36,y-15,24,24,C["p"],6)+icon("check",40,y-11,16,C["white"],2.5)+text(74,y+4,lab,13.5,500)
        body+=bottom_nav(2)
        return svg_open(390,844,title)+mobile_shell(title,body,True,None,104)+svg_close()
    if n==14:
        body=icon_tile(141,177,"folder",108,C["soft"],C["p"],30)+icon_tile(202,208,"lock",58,C["card"],C["p"],18)
        body+=text(195,343,"ยื่นคำขอเข้าถึงข้อมูล",21,700,C["ink"],"middle")+text(195,372,"เมื่อเจ้าของข้อมูลเสียชีวิต",17,500,C["mut"],"middle")
        items=["กรอกคำขอและอัปโหลด","ใบมรณบัตร","ตรวจสอบตัวตนและความสัมพันธ์","อนุมัติการเข้าถึงข้อมูลทั้งหมด","ตามที่เจ้าของกำหนด"]
        ys=[436,458,520,542,604,626]; idx=0
        for num,start in enumerate([0,2,4],1):
            y=436+(num-1)*84;body+=circle(42,y,16,C["p"])+text(42,y+6,str(num),14,700,C["white"],"middle")+multiline(75,y-3,items[start:start+2],13.5,500,C["ink"],"start",22)
        body+=button(24,766,342,"ยื่นคำขอ")
        return svg_open(390,844,title)+mobile_shell(title,body,True,None,104)+svg_close()

# Desktop helpers -----------------------------------------------------------
def desktop_auth_shell(title, content, step=None):
    out=rect(0,0,1440,1024,C["bg"])
    out+='<g inkscape:groupmode="layer" inkscape:label="Brand panel">'+rect(0,0,500,1024,"url(#grad)")
    out+=logo(82,92,1.45)+text(82,190,"WANGJAI",32,700,C["white"])+text(82,224,"วางใจ",25,500,C["white"])
    out+=multiline(82,286,["วางแผนชีวิต ฝากความตั้งใจ","ส่งต่อสิ่งสำคัญให้คนที่ไว้ใจ"],18,400,C["white"],"start",30)
    out+='<path d="M35 890 Q250 585 465 890" fill="#fff" opacity=".12"/><path d="M250 845v-200M250 700l-100-80M250 720l105-95" stroke="#fff" stroke-opacity=".5" stroke-width="13" stroke-linecap="round"/>'
    for cx,cy,r in [(145,590,74),(220,565,90),(300,580,95),(365,620,70),(205,650,75)]:out+=circle(cx,cy,r,C["white"],extra='opacity=".16"')
    out+='</g><g inkscape:groupmode="layer" inkscape:label="Editable content">'
    out+=text(548,76,"WANGJAI",18,700,C["p"])+text(1364,76,"ศูนย์ช่วยเหลือ",14,500,C["mut"],"end")
    out+=card(600,118,720,800,28)
    out+=text(650,177,title,29,700)
    if step: out+=text(1270,176,f"ขั้นตอน {step} จาก 4",13,600,C["mut"],"end")+steps(670,205,step,580)
    out+=content
    out+='</g>'
    return out

def sidebar(active=0):
    out=rect(0,0,276,1024,C["card"])+rect(0,0,276,150,"url(#grad)")+logo(28,33,.65)+text(105,68,"WANGJAI",20,700,C["white"])+text(105,94,"วางใจ",14,500,C["white"])
    labels=[("home","หน้าหลัก"),("user","ข้อมูลผู้กรอก"),("wallet","ทรัพย์สิน"),("doc","เอกสารสำคัญ"),("users","ผู้รับรู้"),("shield","การเข้าถึงข้อมูล")]
    for i,(ic,lab) in enumerate(labels):
        y=188+i*66; selected=i==active
        if selected:out+=rect(18,y-20,240,52,C["soft"],14)
        out+=icon(ic,36,y-7,24,C["p"] if selected else C["mut"])+text(77,y+10,lab,15,600 if selected else 500,C["p"] if selected else C["mut"])
    out+=line(24,900,252,900,C["line"],1)+image(28,925,44,44,PORTRAITS["owner"],22)+text(84,945,"คุณวางใจ ใจดี",14,600)+text(84,965,"เจ้าของข้อมูล",11,400,C["mut"])
    return out

def desktop_app_shell(title, content, active=0):
    out=rect(0,0,1440,1024,C["bg"])+sidebar(active)
    out+=rect(276,0,1164,88,C["card"])+text(324,56,title,25,700)+icon("bell",1356,32,28,C["mut"])+circle(1378,33,6,"#E74747")
    out+=content
    return out

def desktop_screen(n):
    title=SCREEN_TITLES[n-1]
    if n==1:
        content=text(960,235,"เริ่มต้นวางแผนสิ่งสำคัญ",31,700,C["ink"],"middle")+multiline(960,283,["จัดเก็บความประสงค์ ทรัพย์สิน และเอกสารสำคัญ","เพื่อส่งต่อให้คนที่คุณไว้ใจอย่างปลอดภัย"],16,400,C["mut"],"middle",28)
        features=[("doc","บันทึกความประสงค์"),("wallet","จัดการทรัพย์สิน"),("shield","ส่งต่อข้อมูลอย่างปลอดภัย")]
        for i,(ic,lab) in enumerate(features):
            x=690+i*180;content+=icon_tile(x,390,ic,72,C["soft"],C["p"],22)+text(x+36,487,lab,14,600,C["ink"],"middle")
        content+=button(720,610,480,"เริ่มต้นใช้งาน")+button(720,680,480,"เข้าสู่ระบบ",True)+text(960,777,"ข้อมูลของคุณเข้ารหัสและควบคุมการเข้าถึงได้",13,400,C["mut"],"middle")
        return svg_open(1440,1024,title)+desktop_auth_shell("ยินดีต้อนรับสู่ WANGJAI",content)+svg_close()
    if n==2:
        c=text(650,302,"ยืนยันตัวตนด้วยบัตรประชาชน",18,700)+card(650,328,620,230,18,C["infob"],False)+text(960,364,"บัตรประจำตัวประชาชน • Thai National ID Card",13,600,C["info"],"middle")
        c+=rect(700,402,72,52,"#E8BC52",10)+circle(1165,434,38,"#5B83BB")+icon("user",1145,414,40,C["white"])
        for y,w in [(396,180),(426,135),(466,270)]:c+=rect(810,y,w,10,"#76A8E5",5)
        c+=multiline(650,614,["• สแกนบัตรประชาชน","• ตรวจสอบข้อมูลกับ DOPA","• ยืนยันเบอร์มือถือ","• ตั้งรหัส PIN"],14,500,C["ink"],"start",38)+button(830,799,440,"สแกนบัตรประชาชน")
        return svg_open(1440,1024,title)+desktop_auth_shell(title,c,1)+svg_close()
    if n==3:
        c=circle(960,345,62,C["okb"])+circle(960,345,43,C["ok"])+icon("check",937,322,46,C["white"],3)+text(960,438,"ตรวจสอบข้อมูลสำเร็จ (DOPA)",22,700,C["ink"],"middle")+card(700,478,520,220,18,shadow=False)
        for i,(a,b) in enumerate([("ชื่อ-นามสกุล","คุณวางใจ ใจดี"),("เลขประจำตัวประชาชน","1-2345-67890-12-3"),("วันเดือนปีเกิด","19 พ.ค. 2536")]):c+=text(730,520+i*56,a,12,400,C["mut"])+text(1000,520+i*56,b,15,600)
        c+=check_badge(714,744,11)+text(735,750,"ข้อมูลตรงตามฐานข้อมูลกรมการปกครอง",13,600,C["ok"])+button(830,808,440,"ถัดไป")
        return svg_open(1440,1024,title)+desktop_auth_shell(title,c,2)+svg_close()
    if n==4:
        c=icon_tile(904,300,"phone",112,C["soft"],C["p"],32)+text(960,447,"กรอกรหัส OTP",25,700,C["ink"],"middle")+text(960,480,"ที่ส่งไปยังเบอร์ 081-234-5678",14,400,C["mut"],"middle")
        for i,d in enumerate("247591"):
            x=748+i*72;c+=rect(x,535,58,66,C["card"],12,C["line"],1.5)+text(x+29,577,d,22,700,C["ink"],"middle")
        c+=text(960,646,"ไม่ได้รับรหัส?  ส่งอีกครั้ง (58s)",14,500,C["p"],"middle")+button(830,808,440,"ถัดไป")
        return svg_open(1440,1024,title)+desktop_auth_shell(title,c,3)+svg_close()
    if n==5:
        c=icon_tile(904,298,"lock",112,C["soft"],C["p"],32)+text(960,446,"ตั้งรหัส PIN 6 หลัก",24,700,C["ink"],"middle")+text(960,477,"สำหรับเข้าใช้งาน WANGJAI",14,400,C["mut"],"middle")
        for row,y in enumerate([535,620]):
            for i in range(6):c+=rect(748+i*72,y,58,58,C["card"],12,C["line"],1.5)+circle(777+i*72,y+29,6,C["ink"])
        c+=text(710,655,"ยืนยันรหัส PIN",13,500,C["mut"],"end")+check_badge(748,731,10)+text(768,737,"PIN 6 หลัก และไม่ใช้เลขที่คาดเดาง่าย",13,500)+button(830,808,440,"สร้างบัญชี")
        return svg_open(1440,1024,title)+desktop_auth_shell(title,c,4)+svg_close()
    if n==6:
        c=image(810,255,300,374,PORTRAITS["face"],28)
        for p in ["M840 320v-30h30","M1080 320v-30h-30","M840 565v30h30","M1080 565v30h-30"]:c+=f'<path d="{p}" stroke="#fff" stroke-width="8" fill="none" stroke-linecap="round"/>'
        for i,(ic,lab) in enumerate([("camera","มองกล้องตรง"),("eye","ไม่สวมแว่นกันแดด"),("sun","อยู่ในที่แสงเพียงพอ")]):
            x=785+i*175;c+=icon_tile(x,676,ic,52,C["soft"],C["p"],26)+text(x+26,750,lab,12,500,C["ink"],"middle")
        c+=button(830,808,440,"สแกนใบหน้า")
        return svg_open(1440,1024,title)+desktop_auth_shell("ลงทะเบียนใบหน้า",c,4)+svg_close()
    if n==7:
        c=circle(960,350,95,C["okb"])+circle(960,350,62,"#43C985")+icon("check",928,318,64,C["white"],3)+text(960,495,"ลงทะเบียนสำเร็จ",29,700,C["ink"],"middle")+multiline(960,542,["คุณสามารถเริ่มจัดการข้อมูล","และบันทึกความประสงค์ได้แล้ว"],16,400,C["mut"],"middle",28)+button(760,680,400,"เข้าสู่หน้าหลัก")
        return svg_open(1440,1024,title)+desktop_auth_shell(title,c)+svg_close()
    if n==8:
        c=card(316,128,690,180,24)+image(350,164,86,86,PORTRAITS["owner"],43)+text(466,175,"สวัสดี",14,400)+text(466,210,"คุณวางใจ ใจดี",25,700)+chip(466,228,"บัญชีเจ้าของข้อมูล","blue",150)
        c+=text(960,170,"ความคืบหน้า",13,600,C["mut"],"end")+text(960,212,"65%",30,700,C["p"],"end")+rect(705,241,255,12,"#DDD5FA",6)+rect(705,241,166,12,"url(#grad)",6)
        rows=[("user","ข้อมูลผู้กรอก","ข้อมูลชีวิต สุขภาพ และความประสงค์"),("users","ข้อมูลผู้รับรู้","บุคคลที่ไว้วางใจและรับแจ้งเตือน"),("wallet","ทรัพย์สิน","6 หมวดหมู่ • 5 รายการ"),("shield","การเข้าถึงข้อมูล","จัดการสิทธิ์และตรวจสอบคำขอ")]
        for i,rw in enumerate(rows):c+=row_card(316+(i%2)*362,344+(i//2)*126,338,rw[1],rw[2],rw[0],"",104)
        c+=card(1048,128,350,468,24)+text(1078,172,"กิจกรรมล่าสุด",18,700)
        for i,(a,b) in enumerate([("แก้ไขข้อมูลส่วนตัว","วันนี้ 09:41"),("เพิ่มบัญชีธนาคาร","เมื่อวาน 18:20"),("ยืนยันผู้รับรู้","12 มิ.ย. 2568")]):c+=circle(1084,220+i*90,8,C["p"])+text(1110,218+i*90,a,14,600)+text(1110,242+i*90,b,12,400,C["mut"])
        return svg_open(1440,1024,title)+desktop_app_shell(title,c,0)+svg_close()
    if n==9:
        rows=[("id","1. ข้อมูลส่วนตัว","check"),("heart","2. การดูแลการรักษ","") ,("doc","3. ช่วงท้ายของชีวิต","") ,("wallet","4. ทรัพย์สิน","") ,("doc","5. เอกสารสำคัญ","") ,("shield","6. การจัดการงานศพ","")]
        c=text(316,140,"เลือกหัวข้อที่ต้องการจัดการ",16,400,C["mut"])
        for i,(ic,lab,st) in enumerate(rows):c+=row_card(316+(i%2)*520,177+(i//2)*104,490,lab,"",ic,st,82)
        c+=rect(316,515,1010,112,C["warnb"],18)+icon_tile(340,542,"bell",52,C["card"],C["warn"],26)+text(414,556,"ก่อนบันทึกข้อมูล",15,700,C["warn"])+multiline(414,580,["ต้องยืนยันตัวตนด้วยใบหน้า (FR) ทุกครั้ง","และเลือกผู้รับรู้ที่ต้องการส่งการแจ้งเตือน"],13,400,C["ink"],"start",22)
        return svg_open(1440,1024,title)+desktop_app_shell(title,c,1)+svg_close()
    if n==10:
        c=card(316,128,1010,720,24)+text(354,180,"การดูแลแบบประคับประคอง",23,700)+text(354,211,"Palliative Care",14,400,C["mut"])+multiline(354,250,["มุ่งพัฒนาคุณภาพชีวิต บรรเทาความเจ็บปวด","เมื่อมีอาการเจ็บป่วยระยะรุนแรงหรืออยู่ในช่วงท้ายของชีวิต"],14,400,C["ink"],"start",24)
        opts=[("ฉันเห็นด้วยกับแนวทางการดูแลแบบประคับประคอง",True),("ฉันยังไม่ค่อยเข้าใจ และต้องการข้อมูลเพิ่มเติม",False),("ฉันไม่เห็นด้วย และต้องการการรักษาอย่างเต็มที่ที่สุด",False)]
        for i,(lab,sel) in enumerate(opts):
            y=338+i*104;c+=rect(354,y,934,78,C["soft"] if sel else C["card"],16,C["p"] if sel else C["line"],1.5)+circle(384,y+39,12,C["p"] if sel else C["card"],C["p"] if sel else C["line"],2)
            if sel:c+=circle(384,y+39,4,C["white"])
            c+=text(414,y+46,lab,15,500)
        c+=button(354,750,180,"ย้อนกลับ",True)+button(1108,750,180,"ถัดไป")
        return svg_open(1440,1024,title)+desktop_app_shell(title,c,1)+svg_close()
    if n==11:
        rows=[("bank","บัญชีธนาคาร","2 รายการ"),("shield","ประกันชีวิต / สุขภาพ","1 รายการ"),("home","บ้าน / ที่ดิน","1 รายการ"),("car","รถยนต์ / ยานพาหนะ","1 รายการ"),("chart","หุ้น / กองทุน / การลงทุน","0 รายการ"),("wallet","หนี้สิน / ภาระผูกพัน","1 รายการ")]
        c=text(316,140,"รายการทรัพย์สินทั้งหมด",16,400,C["mut"])+button(1086,116,312,"＋  เพิ่มรายการทรัพย์สิน")
        for i,(ic,a,b) in enumerate(rows):c+=row_card(316+(i%2)*520,190+(i//2)*110,490,a,b,ic,"",88)
        c+=card(316,550,1010,140,20,C["infob"],False)+icon_tile(344,584,"shield",58,C["card"],C["info"],20)+text(424,599,"ข้อมูลสำคัญของคุณได้รับการปกป้อง",16,700,C["info"])+text(424,628,"ระบบไม่จัดเก็บรหัสผ่าน PIN, CVV หรือ OTP ของบัญชี",13,400,C["ink"])
        return svg_open(1440,1024,title)+desktop_app_shell(title,c,2)+svg_close()
    if n==12:
        c=card(316,128,1010,770,24)+text(354,180,"ข้อมูลบัญชีธนาคาร",20,700)+text(1288,180,"ฟิลด์ที่มี * จำเป็นต้องกรอก",12,400,C["mut"],"end")
        fields=[("ธนาคาร","ธนาคารกรุงเทพ",True),("ประเภทบัญชี","ออมทรัพย์",True),("เลขบัญชี","123-4-567890",True),("ชื่อเจ้าของบัญชี","คุณวางใจ ใจดี",False),("สาขา / ช่องทางติดต่อ","สาขาพหลโยธิน",False)]
        for i,(a,b,rq) in enumerate(fields):c+=field(354+(i%2)*467,235+(i//2)*104,430,a,b,rq)
        c+=rect(354,570,897,72,C["infob"],14)+circle(382,606,12,C["info"])+text(382,611,"i",14,700,C["white"],"middle")+text(408,603,"ไม่จัดเก็บ PIN, รหัสผ่าน, CVV หรือ OTP ของบัญชีธนาคาร",13,500,C["info"])+button(1005,786,246,"บันทึก")
        return svg_open(1440,1024,title)+desktop_app_shell(title,c,3)+svg_close()
    if n==13:
        c=button(1118,116,280,"＋  เพิ่มผู้รับรู้")
        contacts=[("contact1","คุณสมใจ ใจดี","คู่สมรส","089-123-4567"),("contact2","คุณสมชาย ใจดี","บุตร","081-456-7890")]
        for i,(pic,name,rel,phone) in enumerate(contacts):
            x=316+i*405;c+=card(x,180,375,166,20)+image(x+24,206,74,74,PORTRAITS[pic],37)+text(x+120,225,name,18,700)+chip(x+120,241,rel,"p",72)+chip(x+250,202,"✓ ยืนยันแล้ว","ok",104)+icon("phone",x+120,286,18,C["mut"])+text(x+146,301,phone,14,500,C["mut"])
        c+=card(316,390,780,206,20,shadow=False)+text(344,433,"ช่องทางแจ้งเตือน",17,700)
        for i,lab in enumerate(["Push Notification (แนะนำ)","SMS","อีเมล"]):
            y=477+i*40;c+=rect(344,y-17,24,24,C["p"],6)+icon("check",348,y-13,16,C["white"],2.5)+text(382,y+3,lab,14,500)
        c+=card(1130,180,268,416,20,C["soft"],False)+icon_tile(1212,236,"users",104,C["card"],C["p"],30)+text(1264,382,"ผู้รับรู้คือใคร?",17,700,C["ink"],"middle")+multiline(1264,418,["บุคคลที่คุณไว้วางใจ","ให้รับการแจ้งเตือนและ","ดำเนินการตามความประสงค์"],13,400,C["mut"],"middle",23)
        return svg_open(1440,1024,title)+desktop_app_shell(title,c,4)+svg_close()
    if n==14:
        c=card(316,128,1010,740,24)+icon_tile(392,198,"folder",128,C["soft"],C["p"],34)+icon_tile(480,270,"lock",60,C["card"],C["p"],18)+text(586,226,"ยื่นคำขอเข้าถึงข้อมูล",25,700)+text(586,264,"เมื่อเจ้าของข้อมูลเสียชีวิต",17,500,C["mut"])
        items=[("1","กรอกคำขอและอัปโหลดใบมรณบัตร"),("2","ตรวจสอบตัวตนและความสัมพันธ์"),("3","อนุมัติการเข้าถึงตามที่เจ้าของกำหนด")]
        for i,(num,lab) in enumerate(items):
            y=400+i*92
            c+=circle(390,y,20,C["p"])+text(390,y+7,num,16,700,C["white"],"middle")+text(432,y+6,lab,16,600)
            if i<2: c+=line(390,y+21,390,y+71,C["line"],3)
        c+=rect(800,380,450,220,C["infob"],20)+icon_tile(832,416,"shield",60,C["card"],C["info"],22)+text(916,436,"การเข้าถึงที่ปลอดภัย",17,700,C["info"])+multiline(832,506,["ทุกคำขอต้องผ่านการตรวจสอบเอกสาร","และยืนยันความสัมพันธ์ก่อนอนุมัติ"],13,400,C["ink"],"start",24)+button(987,730,263,"ยื่นคำขอ")
        return svg_open(1440,1024,title)+desktop_app_shell(title,c,5)+svg_close()

def write_component_assets():
    """Write standalone illustrations and button references with editable layers."""
    button_specs = {
        "primary.svg": (342, 52, "ปุ่มหลัก", False, "primary"),
        "secondary-outline.svg": (342, 52, "ปุ่มรอง", True, "secondary-outline"),
        "add-outline.svg": (342, 52, "＋  เพิ่มรายการ", True, "add-outline"),
        "compact-primary.svg": (188, 52, "ถัดไป", False, "compact-primary"),
    }
    for filename,(w,h,label,secondary,variant) in button_specs.items():
        content = button(0,0,w,label,secondary,h)
        svg = svg_open(w,h,f"WANGJAI {variant} button")+f'<g inkscape:groupmode="layer" inkscape:label="Button component">{content}</g>'+svg_close()
        (BUTTONS/filename).write_text(svg,encoding="utf-8")

    illustrations = {}
    illustrations["brand-heart.svg"] = (120,110,
        logo(32,12,1.05,C["p"])+text(60,92,"WANGJAI",15,700,C["p"],"middle"))
    illustrations["success-check.svg"] = (160,160,
        circle(80,80,72,C["okb"])+circle(80,80,48,C["ok"])+icon("check",52,52,56,C["white"],3))
    illustrations["folder-lock.svg"] = (180,150,
        icon_tile(20,18,"folder",112,C["soft"],C["p"],30)+icon_tile(102,70,"lock",58,C["card"],C["p"],18))
    illustrations["otp-phone.svg"] = (180,150,
        icon_tile(26,20,"phone",104,C["soft"],C["p"],28)+chip(101,74,"OTP","p",62))
    illustrations["id-card.svg"] = (260,150,
        rect(5,5,250,140,C["infob"],18,C["line"],1)+rect(25,54,54,39,"#E8BC52",8)+circle(209,73,27,"#5B83BB")+icon("user",197,61,24,C["white"])+rect(96,49,75,8,"#76A8E5",4)+rect(96,70,54,8,"#76A8E5",4)+rect(96,92,90,8,"#76A8E5",4))
    illustrations["tree-family.svg"] = (360,300,
        '<path d="M20 285 Q180 120 340 285" fill="#E4D9FF"/><path d="M180 270v-135M180 170l-72-62M180 180l70-71M130 145l-35-42M230 142l35-46" stroke="#765BE1" stroke-width="9" stroke-linecap="round"/>'+''.join(circle(cx,cy,r,"#755DE3",extra='opacity=".88"') for cx,cy,r in [(92,90,42),(137,75,48),(188,84,56),(243,95,46),(125,127,49),(210,130,51)])+line(145,285,145,252,C["p"],6)+circle(145,240,10,C["p"])+line(201,285,201,242,C["p"],6)+circle(201,228,12,C["p"]))
    for filename,(w,h,content) in illustrations.items():
        svg = svg_open(w,h,f"WANGJAI {filename[:-4]} illustration")+f'<g inkscape:groupmode="layer" inkscape:label="Illustration" data-component="illustration">{content}</g>'+svg_close()
        (ILLUSTRATIONS/filename).write_text(svg,encoding="utf-8")

    for source in IMAGES.glob("*.png"):
        shutil.copy2(source, PUBLIC/source.name)
    for source in ILLUSTRATIONS.glob("*.svg"):
        shutil.copy2(source, PUBLIC_ILLUSTRATIONS/source.name)


write_component_assets()
for n in range(1,15):
    (MOBILE/f"screen-{n:02}.svg").write_text(mobile_screen(n),encoding="utf-8")
    (DESKTOP/f"screen-{n:02}.svg").write_text(desktop_screen(n),encoding="utf-8")
print(f"Generated 14 mobile SVGs in {MOBILE}")
print(f"Generated 14 desktop SVGs in {DESKTOP}")
