"""Build the Sanu & Mayuri A4 trifold (2 sides, Bengali + English) in VectorCraft, headless.

Run:  python3 -I build_card.py
Output (../output/vectorcraft/):
  Sanu-Mayuri-Trifold.vectorcraft  editable document (open in VectorCraft)
  Sanu-Mayuri-Trifold-PRINT.pdf    2 pages, 3 mm bleed
  side-1-inside.png, side-2-outside.png  previews
Needs vectorcraft-cli 0.25.2 and the fonts Charukola Unicode, Noto Serif Bengali,
Great Vibes, Cormorant Garamond, Cinzel installed in ~/Library/Fonts.
"""
import json, os, subprocess

HERE = os.path.dirname(os.path.abspath(__file__))
ROOT = os.path.dirname(HERE)                       # trifold-redesign/
A = os.path.join(ROOT, "assets")
OUT = os.path.join(ROOT, "output", "vectorcraft")
CLI = os.environ.get("VECTORCRAFT_CLI", os.path.expanduser(
    "~/.local/share/vectorcraft-cli/vectorcraft-cli-0.25.2-macos-universal/vectorcraft-cli"))
os.makedirs(OUT, exist_ok=True)

# ---------------------------------------------------------------- palette & type
MAROON, RED, GOLD, INK, IVORY, SOFT = "#7A1E2C", "#9C2A2E", "#A9812F", "#4A2B26", "#FBF5E8", "#A08560"
LGOLD, PGOLD = "#C9A24E", "#F1D99A"                # gold on maroon
BN_HEAD, BN_BODY = "Charukola Unicode", "Noto Serif Bengali"
EN_SCRIPT, EN_BODY, EN_CAPS = "Great Vibes", "Cormorant Garamond", "Cinzel"

W, H, BLEED, GAP = 842.0, 595.0, 8.5, 120.0
PW = W / 3                                          # panel width
SIDE_X = [0.0, W + GAP]                             # artboard origins (inside, outside)

# ---------------------------------------------------------------- MCP client
proc = subprocess.Popen([CLI, "mcp", "--headless", "--automation-read-root", ROOT,
                         "--automation-write-root", OUT],
                        stdin=subprocess.PIPE, stdout=subprocess.PIPE,
                        stderr=subprocess.DEVNULL, text=True)
_n = 0
def _rpc(method, params=None, notify=False):
    global _n
    msg = {"jsonrpc": "2.0", "method": method}
    if params is not None:
        msg["params"] = params
    if not notify:
        _n += 1
        msg["id"] = _n
    proc.stdin.write(json.dumps(msg, ensure_ascii=False) + "\n")
    proc.stdin.flush()
    if notify:
        return None
    while True:
        r = json.loads(proc.stdout.readline())
        if r.get("id") == _n:
            return r

WARN, PLACED = [], []
def tool(name, **args):
    r = _rpc("tools/call", {"name": name, "arguments": args})
    res = r.get("result") or {}
    txt = " ".join(c.get("text", "") for c in res.get("content", []) if c.get("type") == "text")
    if res.get("isError") or "error" in r:
        raise SystemExit(f"FAILED {name} {json.dumps(args, ensure_ascii=False)[:300]}\n{txt or r}")
    try:
        data = json.loads(txt)
    except ValueError:
        data = {}
    if isinstance(data, dict):
        for k in ("warning", "warnings"):
            v = data.get(k)
            if v:
                WARN.extend(v if isinstance(v, list) else [v])
    return data

def cmd(id_, **params):
    return tool("command_run", id=id_, params=params)

_rpc("initialize", {"protocolVersion": "2025-06-18", "capabilities": {},
                    "clientInfo": {"name": "wedding-card", "version": "1"}})
_rpc("notifications/initialized", notify=True)

# ---------------------------------------------------------------- helpers
def text(s, x, y, size, font, color=INK, style=None, justify="center", tracking=None, width=None, leading=None):
    args = dict(text=s, x=x, y=y, size=size, font=font, color=color, justify=justify)
    if width:
        args.update(width=width, height=200, fit="autoHeight")
    tid = tool("add_text", **args)["id"]
    st = {}
    if style: st["style"] = style
    if tracking is not None: st["tracking"] = tracking
    if leading: st["leading"] = leading
    if st:
        cmd("text.setStyle", id=tid, **st)
    return tid

def para(s, cx, top, w, size, font, color=INK, style=None, leading=None):
    """Centred area type, w wide, top edge at `top`."""
    return text(s, cx - w / 2, top, size, font, color, style, "center", width=w, leading=leading)

def place(name, box, opacity=None):
    ids = cmd("file.place", path=os.path.join(A, name), rect=list(box)).get("ids", [])
    if not name.endswith(".svg"):                  # SVGs come in as editable vector art, not links
        PLACED.extend(ids)
    if opacity is not None:
        cmd("transparency.set", ids=ids, opacity=opacity)
    return ids

def rect(x, y, w, h, fill="none", stroke="none", sw=0.0, radius=0.0):
    a = dict(shape="rectangle", x=x, y=y, width=w, height=h, fill=fill, stroke=stroke, strokeWidth=sw)
    if radius: a["radius"] = radius
    return tool("draw_shape", **a)

def ellipse(x, y, w, h, fill="none", stroke="none", sw=0.0):
    return tool("draw_shape", shape="ellipse", x=x, y=y, width=w, height=h, fill=fill, stroke=stroke, strokeWidth=sw)

def line(x1, y1, x2, y2, color=GOLD, sw=0.6):
    return tool("draw_shape", shape="line", x1=x1, y1=y1, x2=x2, y2=y2, stroke=color, strokeWidth=sw, fill="none")

def diamond(cx, cy, r=3.2, color=GOLD):
    return tool("draw_shape", shape="polygon", cx=cx, cy=cy, radius=r, sides=4, fill=color, stroke="none")

def divider(cx, y, half=46, color=GOLD):
    line(cx - half, y, cx - 7, y, color, 0.6)
    line(cx + 7, y, cx + half, y, color, 0.6)
    diamond(cx, y, 3.0, color)
    diamond(cx - half - 4, y, 1.6, color)
    diamond(cx + half + 4, y, 1.6, color)

def panel_frame(x0, color=GOLD, inset=13):
    """Double hairline frame inside one panel, clear of the folds."""
    rect(x0 + inset, inset, PW - 2 * inset, H - 2 * inset, stroke=color, sw=0.9)
    rect(x0 + inset + 4, inset + 4, PW - 2 * inset - 8, H - 2 * inset - 8, stroke=color, sw=0.4)
    for px, py in [(x0 + inset, inset), (x0 + PW - inset, inset), (x0 + inset, H - inset), (x0 + PW - inset, H - inset)]:
        diamond(px, py, 4.2, color)

def heading(cx, y, bn, en, bn_size=24, color=MAROON):
    text(bn, cx, y, bn_size, BN_HEAD, color, style="Bold")
    text(en.upper(), cx, y + 17, 9.5, EN_CAPS, GOLD, tracking=220)
    divider(cx, y + 28)

def background(sx):
    rect(sx - BLEED, -BLEED, W + 2 * BLEED, H + 2 * BLEED, fill=IVORY)
    pw = (H + 2 * BLEED) * 1620 / 1056              # paper texture covering the bleed box
    place("paper.jpg", (sx + W / 2 - pw / 2, -BLEED, pw, H + 2 * BLEED), opacity=55)

# ================================================================ document
cmd("file.new", name="Sanu-Mayuri-Trifold", width=W, height=H, units="Points", artboards=2,
    artboardLayout={"layout": "row", "spacing": GAP}, bleed=BLEED, colorMode="rgb", rasterEffectsPpi=300)

# ================================================================ SIDE 1 — INSIDE
sx = SIDE_X[0]
background(sx)
for i in range(3):
    panel_frame(sx + i * PW)

# ---- Panel 1: Introduction (পরিচিতি)
cx = sx + PW / 2
heading(cx, 60, "পরিচিতি", "Introduction")

def person(top, icon, icon_h, role_bn, role_en, name_bn, name_en, rel, par_bn, par_en, addr_bn, addr_en):
    place(icon, (cx - 40, top, 80, icon_h))
    y = top + icon_h + 16
    text(f"{role_bn}  ·  {role_en.upper()}", cx, y, 9, BN_BODY, GOLD, tracking=60)
    text(name_bn, cx, y + 21, 15, BN_BODY, MAROON, style="SemiBold")
    text(name_en, cx, y + 47, 25, EN_SCRIPT, RED)
    text(rel, cx, y + 64, 9, BN_BODY, SOFT)
    text(par_bn, cx, y + 79, 10, BN_BODY, INK)
    text(par_en, cx, y + 93, 11, EN_BODY, INK, style="Medium")
    text(addr_bn, cx, y + 108, 9, BN_BODY, INK)
    text(addr_en, cx, y + 121, 10, EN_BODY, INK, style="Italic")

person(104, "topor.png", 44, "বর", "The Groom", "শ্রীমান সানু রায়", "Sanu Roy",
       "একমাত্র পুত্র · only son of", "শ্রী মন্তোষ রায় ও শ্রীমতী প্রভাতী রায়",
       "Mr. Mantosh Roy & Mrs. Provati Roy", "খাদিমপুর বটতলা, বালুরঘাট", "Khadimpur Battala, Balurghat")
divider(cx, 312, 30)
person(326, "mukut.png", 36, "কনে", "The Bride", "কল্যাণীয়া ময়ূরী ঘোষ", "Mayuri Ghosh",
       "জ্যেষ্ঠা কন্যা · elder daughter of", "শ্রী দীপু ঘোষ ও শ্রীমতী পলি ঘোষ",
       "Mr. Dipu Ghosh & Mrs. Poli Ghosh", "ঊষা ঘোষ রোড, খাদিমপুর, বালুরঘাট", "Usha Ghosh Road, Khadimpur, Balurghat")
place("alpana.png", (cx - 20, 530, 40, 40), opacity=85)

# ---- Panel 2: Main invitation
cx = sx + PW * 1.5
place("toran.png", (sx + PW + 18, 16, PW - 36, 80))
text("॥ শ্রীশ্রী প্রজাপতয়ে নমঃ ॥", cx, 112, 10, BN_BODY, MAROON)
text("শুভ বিবাহ", cx, 152, 36, BN_HEAD, MAROON, style="Bold")
text("THE WEDDING OF", cx, 171, 9, EN_CAPS, GOLD, tracking=300)
text("Sanu Roy", cx, 210, 38, EN_SCRIPT, RED)
text("শ্রীমান সানু রায়", cx, 232, 11.5, BN_BODY, MAROON)
text("&", cx, 256, 22, EN_SCRIPT, GOLD)
text("Mayuri Ghosh", cx, 290, 38, EN_SCRIPT, RED)
text("কল্যাণীয়া ময়ূরী ঘোষ", cx, 318, 11.5, BN_BODY, MAROON)
divider(cx, 333, 60)
text("বৃহস্পতিবার, ১১ ফেব্রুয়ারি ২০২৭", cx, 354, 12.5, BN_BODY, MAROON, style="SemiBold")
text("Thursday, 11 February 2027", cx, 371, 13, EN_BODY, MAROON, style="SemiBold")
para("শ্রীশ্রী প্রজাপতির আশীর্বাদে আমাদের একমাত্র পুত্র শ্রীমান সানু-র সঙ্গে শ্রী দীপু ঘোষ ও "
     "শ্রীমতী পলি ঘোষ-এর জ্যেষ্ঠা কন্যা কল্যাণীয়া ময়ূরী-র শুভ বিবাহে আপনার সপরিবার উপস্থিতি "
     "ও আশীর্বাদ একান্ত কাম্য।", cx, 388, 222, 9, BN_BODY, INK, leading=15)
para("Together with their families, Mr. Mantosh Roy & Mrs. Provati Roy request the pleasure "
     "of your presence and blessings at the wedding of their son.", cx, 452, 222, 10.5, EN_BODY, INK,
     style="Italic", leading=13.5)
text("বিনীত — শ্রী মন্তোষ রায় ও শ্রীমতী প্রভাতী রায়", cx, 526, 9, BN_BODY, MAROON)
text("With love — Mr. Mantosh Roy & Mrs. Provati Roy", cx, 540, 9.5, EN_BODY, MAROON, style="Italic")

# ---- Panel 3: Programme (অনুষ্ঠান সূচি)
cx = sx + PW * 2.5
heading(cx, 60, "অনুষ্ঠান সূচি", "Programme")

def event(y, bn, en, lines, venue_bn=None, venue_en=None, bn_lines=1):
    text(bn, cx, y, 15, BN_HEAD, MAROON, style="Bold")
    text(en.upper(), cx, y + 13, 8.5, EN_CAPS, GOLD, tracking=160)
    yy = y + 29
    for s, font, size, style, color in lines:
        text(s, cx, yy, size, font, color, style=style)
        yy += 14
    if venue_bn:
        para(venue_bn, cx, yy - 8, 226, 9, BN_BODY, INK, leading=13)
        para(venue_en, cx, yy - 8 + 13 * bn_lines + 3, 226, 10, EN_BODY, INK, style="Italic", leading=12)

event(108, "শুভ বিবাহ", "Wedding", [
    ("বৃহস্পতিবার, ১১ ফেব্রুয়ারি ২০২৭  ·  [বাংলা তারিখ]", BN_BODY, 9.5, None, INK),
    ("Thursday, 11 February 2027", EN_BODY, 11, "SemiBold", INK),
    ("লগ্ন: [সময়]  ·  Lagna: [time]", BN_BODY, 9, None, SOFT)],
    "আশা ব্যাঙ্কোয়েট অ্যান্ড হোটেলস, দীপালি নগর, খাদিমপুর, বালুরঘাট",
    "Asha Banquet and Hotels, Dipali Nagar, Khadimpur, Balurghat")
diamond(cx, 232, 2.6)
event(254, "বাসি বিবাহ", "Basi Biye", [
    ("[তারিখ ও সময়]  ·  [Date & time]", BN_BODY, 9.5, None, SOFT)])
diamond(cx, 300, 2.6)
event(322, "বৌভাত ও প্রীতিভোজ", "Reception · Bou Bhaat", [
    ("রবিবার, ১৪ ফেব্রুয়ারি ২০২৭  ·  [বাংলা তারিখ]", BN_BODY, 9.5, None, INK),
    ("Sunday, 14 February 2027", EN_BODY, 11, "SemiBold", INK),
    ("সন্ধ্যা ৭:৩০ – রাত ১০:৩০  ·  7:30 – 10:30 pm", BN_BODY, 9.5, None, INK)],
    "সিদ্ধিবিনায়ক ভবন সেরিমোনিয়াল হল, ক্ষুদিরাম মোড়ের নিকট, খাদিমপুর, বালুরঘাট, দক্ষিণ দিনাজপুর",
    "Siddhivinayak Bhaban Ceremonial Hall, near Khudiram More, Khadimpur, Balurghat", bn_lines=2)
for qx, qr, bn, en in [(cx - 50, "qr-wedding.svg", "বিবাহস্থল", "Wedding venue"),
                       (cx + 50, "qr-reception.svg", "প্রীতিভোজ", "Reception venue")]:
    rect(qx - 26, 478, 52, 52, fill="#FFFFFF", stroke=GOLD, sw=0.5, radius=3)
    place(qr, (qx - 21, 483, 42, 42))
    text(bn, qx, 543, 8.5, BN_BODY, MAROON)
    text(en.upper(), qx, 554, 6.5, EN_CAPS, GOLD, tracking=80)

# ================================================================ SIDE 2 — OUTSIDE
sx = SIDE_X[1]
background(sx)

# ---- Panel 1 (inside flap): warm welcome
x0, cx = sx, sx + PW / 2
panel_frame(x0)
place("couple.png", (x0 + 30, 34, PW - 60, 210))
text("সাদর আমন্ত্রণ", cx, 290, 28, BN_HEAD, MAROON, style="Bold")
text("A WARM INVITATION", cx, 308, 9.5, EN_CAPS, GOLD, tracking=260)
divider(cx, 320)
para("দুটি হৃদয়, দুটি পরিবার — এক নতুন পথচলার শুরু। এই আনন্দের মুহূর্তে আপনাকে আমাদের পাশে চাই।",
     cx, 334, 222, 10, BN_BODY, INK, leading=16)
para("Two hearts, two families — one new journey. We would love to have you with us as we celebrate.",
     cx, 390, 214, 11.5, EN_BODY, INK, style="Italic", leading=14.5)
place("border.png", (x0 + 24, 452, PW - 48, 40))
text("আপনার উপস্থিতি একান্ত কাম্য", cx, 522, 12.5, BN_BODY, MAROON, style="SemiBold")
text("Your gracious presence is our blessing", cx, 540, 12, EN_BODY, MAROON, style="Italic")

# ---- Panel 2 (back): Save the Date + calendar
x0, cx = sx + PW, sx + PW * 1.5
panel_frame(x0)
place("alpana.png", (cx - 110, 215, 220, 220), opacity=9)
text("Save the Date", cx, 92, 38, EN_SCRIPT, RED)
text("তারিখটি মনে রাখবেন", cx, 113, 12, BN_BODY, MAROON)
divider(cx, 126)
text("ফেব্রুয়ারি ২০২৭", cx, 156, 15, BN_BODY, MAROON, style="SemiBold")
text("FEBRUARY 2027", cx, 173, 11, EN_CAPS, GOLD, tracking=240)
days_bn = ["রবি", "সোম", "মঙ্গল", "বুধ", "বৃহঃ", "শুক্র", "শনি"]
days_en = ["SUN", "MON", "TUE", "WED", "THU", "FRI", "SAT"]
cw, rh = 31.0, 30.0
gx, gy = cx - 3 * cw, 214.0
for i in range(7):
    text(days_bn[i], gx + i * cw, gy - 14, 8, BN_BODY, MAROON)
    text(days_en[i], gx + i * cw, gy - 3, 6.5, EN_CAPS, GOLD, tracking=60)
line(gx - cw / 2 + 4, gy + 4, gx + 6.5 * cw - 4, gy + 4, GOLD, 0.5)
for d in range(1, 29):                              # 1 Feb 2027 is a Monday → column 1
    col, row = d % 7, d // 7
    x, y = gx + col * cw, gy + 26 + row * rh
    if d == 11:
        ellipse(x - 12, y - 16, 24, 22, fill=MAROON)
        text(str(d), x, y, 12, EN_BODY, IVORY, style="Bold")
    elif d == 14:
        ellipse(x - 12, y - 16, 24, 22, stroke=GOLD, sw=1.2)
        text(str(d), x, y, 12, EN_BODY, MAROON, style="Bold")
    else:
        text(str(d), x, y, 12, EN_BODY, INK, style="Medium")
ly = gy + 26 + 4 * rh + 26
ellipse(cx - 98, ly - 9, 10, 10, fill=MAROON)
text("১১ ফেব্রুয়ারি · শুভ বিবাহ · Wedding", cx - 84, ly, 9.5, BN_BODY, INK, justify="left")
ellipse(cx - 98, ly + 9, 10, 10, stroke=GOLD, sw=1.2)
text("১৪ ফেব্রুয়ারি · বৌভাত · Reception", cx - 84, ly + 18, 9.5, BN_BODY, INK, justify="left")
divider(cx, 482, 40)
text("যোগাযোগ  ·  CONTACT", cx, 506, 8.5, BN_BODY, GOLD, tracking=80)
text("[নাম ও ফোন নম্বর]", cx, 524, 10.5, BN_BODY, INK)
text("[Name & phone number]", cx, 539, 11, EN_BODY, INK, style="Italic")

# ---- Panel 3 (front cover): maroon
x0, cx = sx + 2 * PW, sx + PW * 2.5
rect(x0, -BLEED, PW + BLEED, H + 2 * BLEED, fill=MAROON)
panel_frame(x0, color=LGOLD)
ellipse(cx - 80, 58, 160, 160, fill=IVORY, stroke=LGOLD, sw=1.5)
place("alpana.png", (cx - 74, 64, 148, 148))
text("শুভ বিবাহ", cx, 282, 40, BN_HEAD, PGOLD, style="Bold")
text("THE WEDDING OF", cx, 308, 9, EN_CAPS, LGOLD, tracking=300)
text("Sanu", cx, 350, 40, EN_SCRIPT, IVORY)
text("&", cx, 378, 22, EN_SCRIPT, PGOLD)
text("Mayuri", cx, 418, 40, EN_SCRIPT, IVORY)
text("সানু  ও  ময়ূরী", cx, 444, 13, BN_BODY, PGOLD)
divider(cx, 462, 46, LGOLD)
text("১১ · ০২ · ২০২৭", cx, 486, 12, BN_BODY, IVORY)
text("11 · 02 · 2027", cx, 503, 11, EN_CAPS, LGOLD, tracking=200)
text("বালুরঘাট  ·  BALURGHAT", cx, 548, 8.5, BN_BODY, LGOLD, tracking=80)

# ================================================================ save & export
cmd("links.embed", ids=[i for i in PLACED])         # self-contained document
tool("save_file", path=os.path.join(OUT, "Sanu-Mayuri-Trifold.vectorcraft"))
cmd("document.exportPdf", path=os.path.join(OUT, "Sanu-Mayuri-Trifold-PRINT-bleed3mm.pdf"),
    bleed={"useDocument": True}, marks={"trim": True, "offset": 9})   # for the printer
tool("export", path=os.path.join(OUT, "Sanu-Mayuri-Trifold-view.pdf"), format="pdf")  # trimmed, for sharing
tool("export", path=os.path.join(OUT, "side-1-inside.png"), format="png", artboard=0, scale=2.5)
tool("export", path=os.path.join(OUT, "side-2-outside.png"), format="png", artboard=1, scale=2.5)
print("warnings:", sorted(set(map(str, WARN))) or "none")
proc.stdin.close()
proc.wait(timeout=60)
