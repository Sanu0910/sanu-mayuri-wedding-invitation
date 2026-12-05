"""Re-typeset the user's own Canva gate-fold card in VectorCraft (Bengali + English).

The artwork is the user's Canva design (copy DAHc2WqVSpA with all text removed), exported at
300 dpi into assets/canva-art/ with a 3 mm mirrored bleed. This script lays live, editable text
over it.

Run:  python3 -I build_from_canva.py              (wedding card)
      CARD=reception python3 -I build_from_canva.py   (Bou Bhaat & Reception card)
      CARD=reception FIRST=en python3 -I build_from_canva.py   (same, English-first)
Out:  ../output/vectorcraft-canva/  (.vectorcraft, PRINT pdf with bleed + trim marks, view pdf, PNGs)

Layout: A4 landscape gate-fold. Folds at 211.5 pt and 631.3 pt (Canva 282 / 842 px):
flap 211 pt | centre 420 pt | flap 211 pt.
"""
import json, os, subprocess

HERE = os.path.dirname(os.path.abspath(__file__))
ROOT = os.path.dirname(HERE)
ART = os.path.join(ROOT, "assets", "canva-art")
EVENT = os.environ.get("CARD", "wedding")          # CARD=reception → Bou Bhaat & Reception version
assert EVENT in ("wedding", "reception"), EVENT
EN_FIRST = os.environ.get("FIRST", "bn") == "en"  # FIRST=en → English leads, Bengali second (reception card)
assert not EN_FIRST or EVENT == "reception", "FIRST=en is only built for CARD=reception"
OUT = os.path.join(ROOT, "output", "vectorcraft-canva" + ("-reception" if EVENT == "reception" else "")
                   + ("-english" if EN_FIRST else ""))
NAME = "Sanu-Mayuri-Gatefold" + ("-BouBhaat-Reception" if EVENT == "reception" else "") + ("-English" if EN_FIRST else "")
CLI = os.environ.get("VECTORCRAFT_CLI", os.path.expanduser(
    "~/.local/share/vectorcraft-cli/vectorcraft-cli-0.25.2-macos-universal/vectorcraft-cli"))
os.makedirs(OUT, exist_ok=True)

MAROON, RED, GOLD, INK, SOFT = "#8A1C2C", "#9B2335", "#A8833E", "#5A2E2A", "#9C7F63"
BN_HEAD, BN_BODY = "Charukola Unicode", "Noto Serif Bengali"
EN_SCRIPT, EN_BODY, EN_CAPS = "Great Vibes", "Cormorant Garamond", "Cinzel"
if EVENT == "reception":
    # github.com/ShaheenHossain/bangla_font (Lipighor "Li" fonts, Unicode builds; see font-specimen.png)
    BN_HEAD, BN_BODY = "Li Shamim Noor Unicode", "Li Alinur Bihongo Unicode"
    # English: picks from github.com/mohammadgolamrabbii/English-Fonts-Mega-Archive (Google Fonts, OFL)
    EN_SCRIPT, EN_BODY, EN_CAPS = "Alex Brush", "EB Garamond", "Marcellus"
SINGLE_STYLE = {"Li Shamim Noor Unicode", "Li Alinur Bihongo Unicode", "Alex Brush", "Marcellus"}  # Regular only
W, H, BLEED, GAP = 842.0, 595.0, 8.5, 120.0

# ------------------------------------------------------------------ MCP client
proc = subprocess.Popen([CLI, "mcp", "--headless", "--automation-read-root", ROOT,
                         "--automation-write-root", OUT],
                        stdin=subprocess.PIPE, stdout=subprocess.PIPE, stderr=subprocess.DEVNULL, text=True)
_n = 0
def _rpc(method, params=None, notify=False):
    global _n
    msg = {"jsonrpc": "2.0", "method": method}
    if params is not None: msg["params"] = params
    if not notify:
        _n += 1; msg["id"] = _n
    proc.stdin.write(json.dumps(msg, ensure_ascii=False) + "\n"); proc.stdin.flush()
    if notify: return None
    while True:
        r = json.loads(proc.stdout.readline())
        if r.get("id") == _n: return r

WARN = []
def tool(name, **args):
    r = _rpc("tools/call", {"name": name, "arguments": args})
    res = r.get("result") or {}
    txt = " ".join(c.get("text", "") for c in res.get("content", []) if c.get("type") == "text")
    if res.get("isError") or "error" in r:
        raise SystemExit(f"FAILED {name} {json.dumps(args, ensure_ascii=False)[:300]}\n{txt or r}")
    try: data = json.loads(txt)
    except ValueError: data = {}
    if isinstance(data, dict):
        for k in ("warning", "warnings"):
            v = data.get(k)
            if v: WARN.extend(v if isinstance(v, list) else [v])
    return data

def cmd(id_, **params): return tool("command_run", id=id_, params=params)
_rpc("initialize", {"protocolVersion": "2025-06-18", "capabilities": {}, "clientInfo": {"name": "card", "version": "1"}})
_rpc("notifications/initialized", notify=True)

# ------------------------------------------------------------------ helpers
def bounds(oid):
    d = tool("doc_inspect", ids=[oid], depth=1)
    def find(nodes):
        for n in nodes or []:
            if n.get("id") == oid: return n["bounds"]
            b = find(n.get("children"))
            if b: return b
    b = find(d.get("layers")) or find(d.get("nodes")) or find(d.get("objects"))
    if not b: raise SystemExit(f"no bounds for {oid}: {json.dumps(d)[:400]}")
    return b

def put(s, cx, top, size, font, color=INK, style=None, tracking=None, width=None, leading=None):
    """Text centred on cx with its visible top at `top` (area type when width is given). Returns bottom."""
    if font in SINGLE_STYLE: style = None
    if font == "Cormorant Garamond" and font == EN_CAPS and style is None and s.isupper(): style = "SemiBold"
    x = cx - width / 2 if width else cx
    args = dict(text=s, x=x, y=top + size, size=size, font=font, color=color, justify="center")
    if width: args.update(width=width, height=400, fit="autoHeight")
    tid = tool("add_text", **args)["id"]
    st = {k: v for k, v in (("style", style), ("tracking", tracking), ("leading", leading)) if v is not None}
    if st: cmd("text.setStyle", id=tid, **st)
    b = bounds(tid)
    cmd("object.move", ids=[tid], dx=0, dy=top - b["y"])
    global LAST_BOX
    LAST_BOX = dict(x=b["x"], y=top, width=b["width"], height=b["height"])
    return top + b["height"]

def centre_on(s, cx, cy, size, font, color=INK, style=None):
    """Point text whose box is centred on (cx, cy): calendar cells."""
    tid = tool("add_text", text=s, x=cx, y=cy, size=size, font=font, color=color, justify="center")["id"]
    if style: cmd("text.setStyle", id=tid, style=style)
    b = bounds(tid)
    cmd("object.move", ids=[tid], dx=cx - (b["x"] + b["width"] / 2), dy=cy - (b["y"] + b["height"] / 2))

def line(x1, y1, x2, y2, color=GOLD, sw=0.6):
    tool("draw_shape", shape="line", x1=x1, y1=y1, x2=x2, y2=y2, stroke=color, strokeWidth=sw, fill="none")

def diamond(cx, cy, r=2.8, color=GOLD):
    tool("draw_shape", shape="polygon", cx=cx, cy=cy, radius=r, sides=4, fill=color, stroke="none")

def divider(cx, y, half=34):
    line(cx - half, y, cx - 6, y); line(cx + 6, y, cx + half, y); diamond(cx, y, 2.6)

def ornament(cx, y, half=60, color=GOLD, k=1.0):
    """Vector lotus with scroll arms: three petals in the middle, an S-curve and a dot on each side."""
    def P(x, yy): return f"{cx + x:.2f},{y + yy:.2f}"
    a, b = 7 * k, 3.4 * k
    petals = (f"M{P(0,-a)} C{P(b,-a/2)} {P(b,a*.3)} {P(0,a*.65)} C{P(-b,a*.3)} {P(-b,-a/2)} {P(0,-a)} Z "
              f"M{P(-1.2*k,a*.5)} C{P(-3.5*k,-a*.3)} {P(-7.5*k,-a*.45)} {P(-10*k,-a*.35)} C{P(-8.5*k,a*.15)} {P(-5*k,a*.5)} {P(-1.2*k,a*.5)} Z "
              f"M{P(1.2*k,a*.5)} C{P(3.5*k,-a*.3)} {P(7.5*k,-a*.45)} {P(10*k,-a*.35)} C{P(8.5*k,a*.15)} {P(5*k,a*.5)} {P(1.2*k,a*.5)} Z")
    tool("draw_path", d=petals, fill=color, stroke="none")
    for sgn in (1, -1):
        x0, x1 = 13 * k * sgn, (half - 5) * sgn
        m = (x0 + x1) / 2
        arm = (f"M{P(x0,0)} C{P(x0 + (m - x0) * .35, -4.5*k)} {P(x0 + (m - x0) * .75, -4.5*k)} {P(m,0)} "
               f"S{P(m + (x1 - m) * .65, 4.5*k)} {P(x1,0)}")
        tool("draw_path", d=arm, fill="none", stroke=color, strokeWidth=0.7, cap="round")
        curl = f"M{P(m,0)} C{P(m + 3*k*sgn, -2.2*k)} {P(m + 5*k*sgn, 1.5*k)} {P(m + 2.2*k*sgn, 2.6*k)}"
        tool("draw_path", d=curl, fill="none", stroke=color, strokeWidth=0.55, cap="round")
        tool("draw_shape", shape="ellipse", x=cx + half * sgn - 1.8, y=y - 1.8, width=3.6, height=3.6, fill=color, stroke="none")

def frame(x, y, w, h, color=GOLD):
    """Double rounded hairline frame with diamond tips top and bottom (vector)."""
    tool("draw_shape", shape="rectangle", x=x, y=y, width=w, height=h, radius=7, fill="none", stroke=color, strokeWidth=0.8)
    tool("draw_shape", shape="rectangle", x=x + 2.6, y=y + 2.6, width=w - 5.2, height=h - 5.2, radius=5, fill="none", stroke=color, strokeWidth=0.35)
    for yy in (y, y + h):
        tool("draw_shape", shape="polygon", cx=x + w / 2, cy=yy, radius=3.4, sides=4, fill="#FFF8EA", stroke=color, strokeWidth=0.7)

ART_IDS = []
def art(name, sx):
    r = cmd("file.place", path=os.path.join(ART, name), rect=[sx - BLEED, -BLEED, W + 2 * BLEED, H + 2 * BLEED])
    ART_IDS.extend(r.get("ids", []))

# ================================================================== document
cmd("file.new", name=NAME, width=W, height=H, units="Points", artboards=2,
    artboardLayout={"layout": "row", "spacing": GAP}, bleed=BLEED, colorMode="rgb", rasterEffectsPpi=300)

# ================================================================== SIDE 1 — INSIDE
sx = 0.0
art("side-1-inside-art-bleed.png", sx)

# ---- left flap: পরিচিতি · Introduction   (text column x 9–151 pt, centre 80)
cx, w = sx + 80.2, 138
if EN_FIRST:
    y = put("Introduction", cx - 2, 42, 20, EN_SCRIPT, MAROON)
    put("পরিচিতি", cx, y + 1, 10, BN_HEAD, GOLD)
else:
    y = put("পরিচিতি", cx, 40, 20, BN_HEAD, MAROON, "Bold")
    put("INTRODUCTION", cx, y + 3, 7.5, EN_CAPS, GOLD, tracking=200)
#      (topor artwork sits at 90–122 pt)
def person(top, role, name_bn, name_en, rel, par_bn, par_en, addr_bn, addr_en):
    if EN_FIRST:
        bn_role, en_role = [t.strip() for t in role.split("·")]
        bn_rel, en_rel = [t.strip() for t in rel.split("·")]
        y = put(en_role, cx, top, 8, EN_CAPS, GOLD, tracking=160)
        y = put(name_en, cx, y + 3, 21, EN_SCRIPT, RED)
        y = put(f"{bn_role} · {name_bn}", cx, y + 1, 8.5, BN_BODY, MAROON)
        y = put(en_rel[:1].upper() + en_rel[1:], cx, y + 4, 8.5, EN_BODY, SOFT, "Italic")
        y = put(par_en, cx, y + 1, 9.6, EN_BODY, INK, "Medium", width=w + 8, leading=11)
        y = put(par_bn, cx, y + 1, 7.6, BN_BODY, SOFT, width=w, leading=10.5)
        y = put(addr_en, cx, y + 5, 9, EN_BODY, INK, "Italic", width=w + 8, leading=10.5)
        return put(addr_bn, cx, y + 1, 7.4, BN_BODY, SOFT, width=w, leading=10)
    y = put(role, cx, top, 7.5, BN_BODY, GOLD, tracking=40)
    y = put(name_bn, cx, y + 4, 11.5, BN_BODY, MAROON, "SemiBold")
    y = put(name_en, cx, y + 1, 19, EN_SCRIPT, RED)
    y = put(rel, cx, y + 3, 7.5, BN_BODY, SOFT)
    y = put(par_bn, cx, y + 3, 8.5, BN_BODY, INK, width=w, leading=12)
    y = put(par_en, cx, y + 2, 8.8, EN_BODY, INK, "Medium", width=w + 6, leading=10.5)
    y = put(addr_bn, cx, y + 5, 8, BN_BODY, INK, width=w, leading=11)
    return put(addr_en, cx, y + 1, 9 if EVENT == "wedding" else 8.4, EN_BODY, INK, "Italic", width=w + (0 if EVENT == "wedding" else 8), leading=10.5)

GROOM_BOTTOM = person(128, "বর  ·  THE GROOM", "শ্রীমান সানু রায়", "Sanu Roy", "একমাত্র পুত্র · only son of",
       "শ্রী মন্তোষ রায় ও শ্রীমতী প্রভাতী রায়", "Mr. Mantosh Roy & Mrs. Provati Roy",
       "খাদিমপুর বটতলা, বালুরঘাট", "Khadimpur Battala, Balurghat")
#      (mukut artwork sits at 307–334 pt)
BRIDE_BOTTOM = person(342, "কনে  ·  THE BRIDE", "কল্যাণীয়া ময়ূরী ঘোষ", "Mayuri Ghosh", "জ্যেষ্ঠা কন্যা · elder daughter of",
       "শ্রী দীপু ঘোষ ও শ্রীমতী পলি ঘোষ", "Mr. Dipu Ghosh & Mrs. Poli Ghosh",
       "ঊষা ঘোষ রোড, খাদিমপুর, বালুরঘাট", "Usha Ghosh Road, Khadimpur, Balurghat")

# ---- centre: main invitation  (between the pillars, centre 421 pt; Ganesha at 12–72 pt)
cx, w = sx + 421.0, 280
y = put("॥ ওঁ শ্রী গণেশায় নমঃ ॥     ॥ ওঁ প্রজাপতয়ে নমঃ ॥", cx, 75, 8.5, BN_BODY, MAROON, "SemiBold")
if EN_FIRST:
    y = put("Bou Bhaat & Reception", cx, y + 3, 28, EN_SCRIPT, MAROON)
    y = put("বৌভাত ও প্রীতিভোজ", cx, y + 0, 10.5, BN_HEAD, GOLD)
    y = put("IN CELEBRATION OF THE MARRIAGE OF", cx, y + 5, 7.2, EN_CAPS, GOLD, tracking=220)
    name_size = 28
elif EVENT == "wedding":
    y = put("শুভ বিবাহ", cx, y + 4, 26, BN_HEAD, MAROON, "Bold")
    y = put("THE WEDDING OF", cx, y + 3, 7.5, EN_CAPS, GOLD, tracking=300)
    name_size = 30
else:
    y = put("বৌভাত ও প্রীতিভোজ", cx, y + 5, 25, BN_HEAD, MAROON)
    y = put("BOU BHAAT & RECEPTION", cx, y + 4, 8, EN_CAPS, GOLD, tracking=320)
    name_size = 30
if EVENT == "wedding":
    y = put("Sanu Roy", cx, y + 4, name_size, EN_SCRIPT, RED)
    y = put("শ্রীমান সানু রায়", cx, y + 1, 10.5, BN_BODY, MAROON)
    y = put("&", cx, y + 1, 17, EN_SCRIPT, GOLD)
    y = put("Mayuri Ghosh", cx, y + 1, name_size, EN_SCRIPT, RED)
    y = put("কল্যাণীয়া ময়ূরী ঘোষ", cx, y + 1, 10.5, BN_BODY, MAROON)
elif EN_FIRST:
    y = put("Sanu Roy", cx, y + 3, name_size, EN_SCRIPT, RED)
    y = put("&", cx, y - 3, 16, EN_BODY, GOLD, "Italic")
    y = put("Mayuri Ghosh", cx, y - 3, name_size, EN_SCRIPT, RED)
else:                                               # brief: "Sanu Roy ও Mayuri Ghosh"
    y = put("Sanu Roy", cx, y + 4, name_size, EN_SCRIPT, RED)
    y = put("ও", cx, y - 3, 14, BN_HEAD, GOLD)
    y = put("Mayuri Ghosh", cx, y - 5, name_size, EN_SCRIPT, RED)
ornament(cx, y + 9, 66)
if EVENT == "wedding":
    y = put("বৃহস্পতিবার, ১১ ফেব্রুয়ারি ২০২৭", cx, y + 18, 11.5, BN_BODY, MAROON, "SemiBold")
    y = put("Thursday, 11 February 2027", cx, y + 1, 12, EN_BODY, MAROON, "SemiBold")
    y = put("শ্রীশ্রী প্রজাপতির আশীর্বাদে আমাদের একমাত্র পুত্র শ্রীমান সানু-র সঙ্গে শ্রী দীপু ঘোষ ও শ্রীমতী পলি ঘোষ-এর "
            "জ্যেষ্ঠা কন্যা কল্যাণীয়া ময়ূরী-র শুভ বিবাহে আপনার সপরিবার উপস্থিতি ও আশীর্বাদ একান্ত কাম্য। "
            "— শ্রী মন্তোষ রায় ও শ্রীমতী প্রভাতী রায়", cx, y + 7, 8.2, BN_BODY, INK, width=w, leading=12)
    CENTRE_BOTTOM = put("Together with their families, Mr. Mantosh Roy & Mrs. Provati Roy request the pleasure of "
                        "your presence and blessings at the wedding of their son.",
                        cx, y + 3, 9.5, EN_BODY, INK, "Italic", width=w, leading=11)
elif EN_FIRST:
    y = put("Sunday, 14 February 2027  ·  7:30 PM – 10:30 PM", cx, y + 15, 12.5, EN_BODY, MAROON, "SemiBold")
    y = put("রবিবার, ১৪ ফেব্রুয়ারি ২০২৭  ·  সন্ধ্যা ৭:৩০ – রাত ১০:৩০", cx, y + 1, 8.6, BN_BODY, SOFT)
    y = put("Siddhivinayak Bhaban Ceremonial Hall, Balurghat", cx, y + 4, 10.5, EN_BODY, INK, "Italic")
    y = put("সিদ্ধিবিনায়ক ভবন সেরিমোনিয়াল হল, বালুরঘাট", cx, y + 0.5, 7.8, BN_BODY, SOFT)
    y = put("Mr. Mantosh Roy & Mrs. Provati Roy cordially request the pleasure of your company, with "
            "family, at the Bou Bhaat and Reception of their son, Sanu Roy, and daughter-in-law, "
            "Mayuri Ghosh. Your gracious presence and blessings will make the occasion truly special.",
            cx, y + 5, 9.6, EN_BODY, INK, "Italic", width=w + 22, leading=11.4)
    CENTRE_BOTTOM = put("শ্রীশ্রী প্রজাপতির কৃপায় আমাদের একমাত্র পুত্র শ্রীমান সানু রায়ের সহিত কল্যাণীয়া ময়ূরী ঘোষের "
            "শুভ বিবাহোত্তর বৌভাত ও প্রীতিভোজ অনুষ্ঠানে আপনি সপরিবারে উপস্থিত থেকে নবদম্পতিকে আশীর্বাদ "
            "করলে আমরা কৃতার্থ হব। — শ্রী মন্তোষ রায় ও শ্রীমতী প্রভাতী রায়", cx, y + 3, 7.2, BN_BODY, SOFT,
            width=w + 34, leading=9.6)
else:
    y = put("রবিবার, ১৪ ফেব্রুয়ারি ২০২৭  ·  সন্ধ্যা ৭:৩০ – রাত ১০:৩০", cx, y + 16, 11, BN_BODY, MAROON)
    y = put("Sunday, 14 February 2027  ·  7:30 PM – 10:30 PM", cx, y + 1, 11.5, EN_BODY, MAROON, "SemiBold")
    y = put("সিদ্ধিবিনায়ক ভবন সেরিমোনিয়াল হল, বালুরঘাট", cx, y + 4, 9, BN_BODY, INK)
    y = put("Siddhivinayak Bhaban Ceremonial Hall, Balurghat", cx, y + 0.5, 9.5, EN_BODY, INK, "SemiBold Italic")
    y = put("শ্রীশ্রী প্রজাপতির কৃপায় আমাদের একমাত্র পুত্র শ্রীমান সানু রায়ের সহিত কল্যাণীয়া ময়ূরী ঘোষের "
            "শুভ বিবাহোত্তর বৌভাত ও প্রীতিভোজ অনুষ্ঠানে আপনি সপরিবারে উপস্থিত থেকে নবদম্পতিকে আশীর্বাদ "
            "করলে আমরা কৃতার্থ হব। — শ্রী মন্তোষ রায় ও শ্রীমতী প্রভাতী রায়", cx, y + 5, 8.6, BN_BODY, INK,
            width=w, leading=11.5)
    CENTRE_BOTTOM = put("Mr. Mantosh Roy & Mrs. Provati Roy cordially request the pleasure of your company, with "
                        "family, at the Bou Bhaat and Reception of their son, Sanu Roy, and daughter-in-law, "
                        "Mayuri Ghosh. Your gracious presence and blessings will make the occasion truly special.",
                        cx, y + 2, 8.8, EN_BODY, INK, "Italic", width=w + 20, leading=10.4)

# ---- right flap: অনুষ্ঠান সূচি · Programme  (text column x 691–833 pt, centre 762)
cx, w = sx + 768.0, 134
if EN_FIRST:
    y = put("Programme", cx + 10, 44, 21, EN_SCRIPT, MAROON)
    y = put("অনুষ্ঠান সূচি", cx + 6, y + 1, 10, BN_HEAD, GOLD)
else:
    y = put("অনুষ্ঠান সূচি", cx + 6, 44, 18, BN_HEAD, MAROON, "Bold")
    y = put("PROGRAMME", cx + 6, y + 3, 7.5, EN_CAPS, GOLD, tracking=200)
ornament(cx + 3, y + 10, 40, k=0.8)

def event(top, bn, en, rows, venue=None, featured=False):
    t0 = top
    if featured: top += 9
    vw = w - 16 if featured else w                  # keep text clear of the frame
    if EN_FIRST:
        y = put(en.title().replace("Biye", "Biye"), cx, top, 11, EN_CAPS, MAROON, tracking=120)
        y = put(bn, cx, y + 1, 9, BN_HEAD, GOLD)
        groups, cur = [], []                        # [bn row, its en rows…] → en rows first, bn smaller
        for r in rows:
            if r[1] == BN_BODY and cur: groups.append(cur); cur = []
            cur.append(r)
        if cur: groups.append(cur)
        for g in groups:
            bn_rows = [r for r in g if r[1] == BN_BODY]; en_rows = [r for r in g if r[1] != BN_BODY]
            for s_, font, size, style, color, *dy in en_rows:
                y = put(s_, cx, y + 2.5, size + 0.4, font, color, style)
            for s_, font, size, style, color, *dy in bn_rows:
                y = put(s_, cx, y + 1, size - 0.9, font, SOFT, style)
        if venue:
            y = put(venue[1], cx, y + 4, 9.2, EN_BODY, INK, "Italic", width=vw, leading=10.6)
            y = put(venue[0], cx, y + 1, 7.4, BN_BODY, SOFT, width=vw, leading=10)
    else:
        y = put(bn, cx, top, 12.5, BN_HEAD, MAROON, "Bold")
        y = put(en, cx, y + 2, 7, EN_CAPS, GOLD, tracking=150)
        for s_, font, size, style, color, *dy in rows:
            y = put(s_, cx, y + 2.5 + (dy[0] if dy else 0), size, font, color, style)
        if venue:
            y = put(venue[0], cx, y + 4, 8, BN_BODY, INK, width=vw, leading=11)
            y = put(venue[1], cx, y + 1, 8.8, EN_BODY, INK, "Italic", width=vw, leading=10.2)
    if featured:
        y += 8
        frame(cx - 67, t0, 134, y - t0)
    return y

EGAP = 20 if EVENT == "wedding" else 12          # gap between programme events
y = event(y + 20, "শুভ বিবাহ", "WEDDING", [
    ("বৃহস্পতিবার, ১১ ফেব্রুয়ারি ২০২৭", BN_BODY, 8.5, None, INK),
    ("Thursday, 11 February 2027", EN_BODY, 9.5, "SemiBold", INK),
    *([("লগ্ন: [সময়]  ·  Lagna: [time]", BN_BODY, 8, None, SOFT)] if EVENT == "wedding" else
      [("লগ্ন: [নিশ্চিত হওয়ার অপেক্ষায়]", BN_BODY, 8, None, SOFT),
       ("Lagna: [Awaiting confirmation]", EN_BODY, 8.8, "Italic", SOFT)])],
    ("আশা ব্যাঙ্কোয়েট অ্যান্ড হোটেলস, দীপালি নগর, খাদিমপুর, বালুরঘাট",
     "Asha Banquet and Hotels, Dipali Nagar, Khadimpur, Balurghat"), featured=EVENT == "wedding")
ornament(cx, y + EGAP / 2 + 1, 22, k=0.6)
y = event(y + EGAP, "বাসি বিবাহ" if EVENT == "wedding" else "বাসি বিয়ে", "BASI BIYE",
          [("[তারিখ ও সময়]  ·  [Date & time]", BN_BODY, 8.5, None, SOFT)] if EVENT == "wedding" else
          [("তারিখ, সময় ও স্থান: [অপেক্ষমাণ]", BN_BODY, 8, None, SOFT),
           ("Date, time & venue:", EN_BODY, 8.8, "Italic", SOFT),
           ("[Awaiting confirmation]", EN_BODY, 8.8, "Italic", SOFT, -2)])
ornament(cx, y + EGAP / 2 + 1, 22, k=0.6)
PROGRAMME_BOTTOM = event(y + EGAP, "বৌভাত ও প্রীতিভোজ", "RECEPTION", [
    ("রবিবার, ১৪ ফেব্রুয়ারি ২০২৭", BN_BODY, 8.5, None, INK),
    ("Sunday, 14 February 2027", EN_BODY, 9.5, "SemiBold", INK),
    ("সন্ধ্যা ৭:৩০ – রাত ১০:৩০", BN_BODY, 8.5, None, INK),
    ("7:30 – 10:30 pm" if EVENT == "wedding" else "7:30 PM – 10:30 PM", EN_BODY, 9.5, "SemiBold", INK, -7 if EVENT == "wedding" else 0)],
    ("সিদ্ধিবিনায়ক ভবন সেরিমোনিয়াল হল, ক্ষুদিরাম মোড়ের নিকট, খাদিমপুর, বালুরঘাট",
     "Siddhivinayak Bhaban Ceremonial Hall, near Khudiram More, Khadimpur, Balurghat"), featured=EVENT == "reception")
#      (shankha artwork starts at ~511 pt)

# ================================================================== SIDE 2 — OUTSIDE
sx = W + GAP
art("side-2-outside-art-bleed.png", sx)

# ---- left flap: vector arch cartouche inside the arch window (centre 106 pt)
cx = sx + 106.0
def arch_panel(cx, top, wd, bottom, fill="#FFF8EA", color=GOLD):
    """Mughal (pointed-ogee) arch panel: ivory fill, double gold line, finial on top."""
    def shape(inset):
        x0, x1, t, b = cx - wd / 2 + inset, cx + wd / 2 - inset, top + inset * 1.6, bottom - inset
        sh = t + wd * 0.42                         # where the straight sides start
        return (f"M{x0:.2f},{b:.2f} L{x0:.2f},{sh:.2f} "
                f"C{x0:.2f},{sh - wd * .30:.2f} {cx - wd * .18:.2f},{t + wd * .10:.2f} {cx:.2f},{t:.2f} "
                f"C{cx + wd * .18:.2f},{t + wd * .10:.2f} {x1:.2f},{sh - wd * .30:.2f} {x1:.2f},{sh:.2f} "
                f"L{x1:.2f},{b:.2f} Z")
    tool("draw_path", d=shape(0), fill=fill, stroke=color, strokeWidth=1.0, opacity=94)   # opacity is a percentage
    tool("draw_path", d=shape(3.2), fill="none", stroke=color, strokeWidth=0.4)
    # finial: a small lotus bud above the point
    tool("draw_path", d=(f"M{cx:.2f},{top - 9:.2f} C{cx + 3:.2f},{top - 5.5:.2f} {cx + 2.6:.2f},{top - 1.5:.2f} {cx:.2f},{top + 0.5:.2f} "
                         f"C{cx - 2.6:.2f},{top - 1.5:.2f} {cx - 3:.2f},{top - 5.5:.2f} {cx:.2f},{top - 9:.2f} Z"), fill=color, stroke="none")
    # small diamonds on the base corners
    for xx in (cx - wd / 2, cx + wd / 2):
        tool("draw_shape", shape="polygon", cx=xx, cy=bottom, radius=3.2, sides=4, fill=fill, stroke=color, strokeWidth=0.7)

arch_panel(cx, 194, 128, 376)
ornament(cx, 236, 30, color=GOLD, k=0.65)
word = "Wedding" if EVENT == "wedding" else "Reception"
if EN_FIRST:
    y = put("YOU ARE INVITED", cx, 248, 7, EN_CAPS, GOLD, tracking=200)
    y = put(word, cx, y + 3, 27, EN_SCRIPT, RED)
    y = put("Invitation", cx, y - 7, 27, EN_SCRIPT, RED)
    y = put("সাদর আমন্ত্রণ", cx, y + 1, 11, BN_HEAD, MAROON)
else:
    y = put("সাদর আমন্ত্রণ", cx, 246, 18.5, BN_HEAD, MAROON, "Bold")
    y = put(word, cx, y + 2, 24, EN_SCRIPT, RED)
    y = put("Invitation", cx, y - 6, 24, EN_SCRIPT, RED)
line(cx - 34, y + 6, cx + 34, y + 6, GOLD, 0.5); diamond(cx, y + 6, 2.2)
if EVENT == "wedding":
    d_bn, d_en = "বৃহস্পতিবার · ১১ ফেব্রুয়ারি ২০২৭", "THURSDAY · 11 FEBRUARY 2027"
else:
    d_bn, d_en = "রবিবার · ১৪ ফেব্রুয়ারি ২০২৭", "SUNDAY · 14 FEBRUARY 2027"
if EN_FIRST:
    y = put(d_en, cx, y + 12, 7, EN_CAPS, MAROON, tracking=110)
    FLAP_BOTTOM = y + 9
    put(d_bn, cx, y + 2, 7, BN_BODY, GOLD)
else:
    y = put(d_bn, cx, y + 12, 7.6, BN_BODY, MAROON, "SemiBold")
    FLAP_BOTTOM = y + 9
    put(d_en, cx, y + 2, 5.6, EN_CAPS, GOLD, tracking=110)

# ---- centre: calendar (grid positions taken from the original Canva layout)
cx = sx + 421.0
if EN_FIRST:
    y = put("February 2027", cx, 150, 26, EN_SCRIPT, MAROON)
    y = put("ফেব্রুয়ারি ২০২৭", cx, y + 1, 10, BN_BODY, GOLD)
else:
    y = put("ফেব্রুয়ারি ২০২৭", cx, 152, 14, BN_BODY, MAROON, "SemiBold")
    y = put("FEBRUARY 2027", cx, y + 3, 12, EN_CAPS, MAROON, tracking=180)
ornament(cx, y + 11, 70)
cols = [sx + 292.0 + i * 44.1 for i in range(7)]
rows = [275.5, 306.3, 337.0, 367.8, 397.8]
for i, (bn, en) in enumerate(zip(["রবি", "সোম", "মঙ্গল", "বুধ", "বৃহঃ", "শুক্র", "শনি"],
                                 ["SUN", "MON", "TUE", "WED", "THU", "FRI", "SAT"])):
    if EN_FIRST:
        centre_on(en, cols[i], 233, 8.5, EN_CAPS, MAROON)
        centre_on(bn, cols[i], 246, 7, BN_BODY, GOLD)
    else:
        centre_on(bn, cols[i], 233, 8, BN_BODY, MAROON)
        centre_on(en, cols[i], 246, 7.5, EN_CAPS, MAROON)
if EVENT == "reception":                            # vector highlight on the 14th
    hx, hy = cols[0], rows[2]
    tool("draw_shape", shape="ellipse", x=hx - 14.5, y=hy - 14.5, width=29, height=29, fill="#F4E3C3", stroke=GOLD, strokeWidth=0.9)
    tool("draw_shape", shape="ellipse", x=hx - 17.5, y=hy - 17.5, width=35, height=35, fill="none", stroke=GOLD, strokeWidth=0.4)
for d in range(1, 29):                              # 1 Feb 2027 = Monday
    centre_on(str(d), cols[d % 7], rows[d // 7], 13, EN_BODY, MAROON if d in (11, 14) else INK,
              "Bold" if d in (11, 14) else "Medium")
def heart(hx, hy, r=3.6, color=MAROON):          # vector heart marker (no font glyph needed)
    d = (f"M{hx:.2f},{hy + r:.2f} C{hx - r * 1.6:.2f},{hy:.2f} {hx - r * 1.1:.2f},{hy - r * 1.2:.2f} {hx:.2f},{hy - r * .45:.2f} "
         f"C{hx + r * 1.1:.2f},{hy - r * 1.2:.2f} {hx + r * 1.6:.2f},{hy:.2f} {hx:.2f},{hy + r:.2f} Z")
    tool("draw_path", d=d, fill=color, stroke="none")
def ring(hx, hy, r=3.4, color=GOLD):
    tool("draw_shape", shape="ellipse", x=hx - r, y=hy - r, width=2 * r, height=2 * r, fill="none", stroke=color, strokeWidth=1.1)
legend = ([(heart, "11 February · Wedding · শুভ বিবাহ"), (ring, "14 February · Bou Bhaat & Reception · বৌভাত")] if EN_FIRST else
          [(heart, "১১ ফেব্রুয়ারি · শুভ বিবাহ · Wedding"), (ring, "১৪ ফেব্রুয়ারি · বৌভাত ও প্রীতিভোজ · Reception")])
if EVENT == "reception": legend.reverse()
y = 418
for marker, txt in legend:
    y = put(txt, cx + 7, y, 10 if EN_FIRST else 9, EN_BODY if EN_FIRST else BN_BODY, MAROON, "SemiBold") + 3
    marker(LAST_BOX["x"] - 9, LAST_BOX["y"] + LAST_BOX["height"] / 2)
ornament(cx, 516, 56, k=0.75)
if EN_FIRST:
    y = put("Your gracious presence is our blessing", cx, 526, 15, EN_BODY, MAROON, "SemiBold Italic")
    put("আপনার উপস্থিতি একান্ত কাম্য", cx, y + 1, 9.5, BN_BODY, GOLD)
else:
    y = put("আপনার উপস্থিতি একান্ত কাম্য", cx, 528, 12, BN_BODY, MAROON, "SemiBold")
    put("Your gracious presence is our blessing", cx, y + 1, 12, EN_BODY, MAROON, "SemiBold Italic")

# ---- right cover: the user's শুভ পরিণয় artwork stands alone (no added text)

# ================================================================== save & export
cmd("links.embed", ids=ART_IDS)                     # self-contained document
tool("save_file", path=os.path.join(OUT, NAME + ".vectorcraft"))
cmd("document.exportPdf", path=os.path.join(OUT, NAME + "-PRINT-bleed3mm.pdf"),
    bleed={"useDocument": True}, marks={"trim": True, "offset": 9})
tool("export", path=os.path.join(OUT, NAME + "-view.pdf"), format="pdf")
tool("export", path=os.path.join(OUT, "side-1-inside.png"), format="png", artboard=0, scale=2.5)
tool("export", path=os.path.join(OUT, "side-2-outside.png"), format="png", artboard=1, scale=2.5)
print(f"flap text ends {FLAP_BOTTOM:.0f} (panel to 376) | groom ends {GROOM_BOTTOM:.0f} (mukut at 307) | bride ends {BRIDE_BOTTOM:.0f} (alpana at 525) | "
      f"centre ends {CENTRE_BOTTOM:.0f} | programme ends {PROGRAMME_BOTTOM:.0f} (shankha at 511)")
print("warnings:", sorted(set(map(str, WARN))) or "none")
proc.stdin.close(); proc.wait(timeout=60)
