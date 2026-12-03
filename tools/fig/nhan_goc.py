#!/usr/bin/env python3
"""Hình giải phẫu cho video bài giảng Nhãn khoa — Chặng 1 bài 1 "Góc tiền phòng và vòng tuần hoàn thủy dịch".
Sinh SVG vào media/fig/nhan/ (vid.js tải và bật / tắt / làm nổi từng phần theo id).
Quy ước id: phần giải phẫu = tên ngắn (cornea, iris…) · nhãn = L-<tên> (lớp .lbl) · dòng chảy = flow-<tên> · mốc dùng chung giữa các hình = m-<tên>.
Lớp .dim = phần sẽ mờ đi khi có phần khác được làm nổi. Chạy: python3 tools/fig/nhan_goc.py
Hình vẽ dạng sơ đồ y khoa (tỉ lệ gần đúng theo kích thước nhãn cầu người lớn: ~25 đơn vị / mm ở hình toàn cảnh)."""
import math, os

OUT = os.path.join(os.path.dirname(__file__), '..', '..', 'media', 'fig', 'nhan')
FONT = "Lexend,Inter,'Segoe UI',Roboto,sans-serif"

C = dict(
    ink='#14232B', ink2='#4A5B66',
    sclera='#FFFFFF', scleraS='#9DB0BB', cornea='#E4F2F7', corneaS='#86B3C3',
    aq='#D6EEF5', aq2='#E3F4F8', vit='#F1F6F8',
    iris='#9A694C', iris2='#7A4D35', irisS='#5E3A27',
    lens='#EEF2F6', lensS='#A3B3C2', nuc='#E1E8EF',
    cb='#C98572', cb2='#B56C58', cbS='#94523F', chor='#D9A496',
    tm1='#E2B57A', tm2='#CF9A57', tm3='#B57C3C', sc='#D2EAF3', scS='#4F87A0',
    vein='#6C7DB6', main='#1D86A2', uveo='#D0772A', hl='#1F6F78', new='#3C8D4F',
)
STYLE = f"""<style>
 .lbl text{{font-family:{FONT};font-size:calc(20px*var(--lk,1)*var(--k,1));font-weight:600;fill:{C['ink']}}}
 .lbl text.en{{font-size:calc(15px*var(--lk,1)*var(--k,1));font-weight:400;font-style:italic;fill:{C['ink2']}}}
 .lbl line,.lbl polyline{{stroke:{C['ink2']};stroke-width:1.5;fill:none}}
 .lbl circle{{fill:{C['ink2']}}}
 .lbl text.big{{font-size:24px}}
 .tag text{{font-family:{FONT};font-size:19px;font-weight:600}}
 .flowline{{fill:none;stroke-linecap:round;stroke-linejoin:round}}
 .dash{{stroke-dasharray:3 9;animation:fdash 1.2s linear infinite}}
 @keyframes fdash{{to{{stroke-dashoffset:-24}}}}
 .hl-ring{{fill:none;stroke:{C['hl']};stroke-width:3;stroke-dasharray:7 6}}
</style>"""


def P(cx, cy, r, deg):
    a = math.radians(deg)
    return (cx + r * math.cos(a), cy + r * math.sin(a))


def f(p):
    return f"{p[0]:.1f} {p[1]:.1f}"


def label(id_, text, en, at, to, anchor='start', big=False, cls='lbl', k=1.0):
    """Nhãn có đường dẫn: at = điểm chỉ vào, to = vị trí chữ (đầu đường dẫn). k = hệ số cỡ (nhãn cho khung nhìn phóng to dùng k < 1)."""
    x, y = to
    dx = (-8 if anchor == 'end' else 8 if anchor == 'start' else 0) * k
    st = se = ''
    t = f'<text x="{x + dx:.1f}" y="{y + 6 * k:.1f}" text-anchor="{anchor}"{" class=\"big\"" if big else ""}{st}>{text}</text>'
    if en:
        t += f'<text class="en" x="{x + dx:.1f}" y="{y + 26 * k:.1f}" text-anchor="{anchor}"{se}>{en}</text>'
    sw = f' style="stroke-width:{1.5 * k:.2f}"' if k != 1 else ''
    kk = f' style="--k:{k}"' if k != 1 else ''
    return (f'<g id="{id_}" class="{cls}"{kk}><line x1="{at[0]:.1f}" y1="{at[1]:.1f}" x2="{x:.1f}" y2="{y:.1f}"{sw}/>'
            f'<circle cx="{at[0]:.1f}" cy="{at[1]:.1f}" r="{3.5 * k:.1f}"/>{t}</g>')


def droplet(path_id, color, dur, begin='0s', r=7):
    return (f'<circle r="{r}" fill="{color}" stroke="#fff" stroke-width="2"><animateMotion dur="{dur}s" repeatCount="indefinite" begin="{begin}" rotate="auto">'
            f'<mpath href="#{path_id}"/></animateMotion></circle>')


def arrowhead(id_, color):
    return (f'<marker id="{id_}" viewBox="0 0 10 10" refX="7" refY="5" markerWidth="5" markerHeight="5" orient="auto-start-reverse">'
            f'<path d="M0 0 L10 5 L0 10 z" fill="{color}"/></marker>')


def svg(vb, body, defs=''):
    return (f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="{vb}" font-family="{FONT}">{STYLE}<defs>{defs}</defs>{body}</svg>\n')


def save(name, s):
    os.makedirs(OUT, exist_ok=True)
    with open(os.path.join(OUT, name + '.svg'), 'w', encoding='utf-8') as fh:
        fh.write(s)
    print('✓', name, len(s), 'byte')


def mirror(d, h=700):
    """Lật đường path theo trục ngang y = h/2 (dùng cho nửa dưới nhãn cầu). Chỉ hỗ trợ M L C Q A Z với toạ độ tuyệt đối."""
    out, toks = [], d.replace(',', ' ').split()
    i, cmd = 0, None
    while i < len(toks):
        t = toks[i]
        if t.isalpha():
            cmd = t; out.append(t); i += 1
            if cmd in 'Zz':
                continue
        if cmd == 'A':
            rx, ry, rot, la, sw, x, y = toks[i:i + 7]
            out += [rx, ry, rot, la, '1' if sw == '0' else '0', x, f'{h - float(y):.1f}']; i += 7
        else:
            x, y = toks[i:i + 2]; out += [x, f'{h - float(y):.1f}']; i += 2
    return ' '.join(out)


# ════════════════════════════════════════════════════════════════════════════════════════════
# 1. eye-ant — mặt cắt dọc nhãn cầu, phía trước ở bên trái (toàn cảnh + bán phần trước)
# ════════════════════════════════════════════════════════════════════════════════════════════
def eye_ant():
    cx, cy, R, Ri = 640, 350, 300, 278
    top_o, bot_o = P(cx, cy, R, 208.7), P(cx, cy, R, 151.3)
    top_i, bot_i = P(cx, cy, Ri, 209.4), P(cx, cy, Ri, 150.6)
    sclera = (f'M {f(top_o)} A {R} {R} 0 1 1 {f(bot_o)} L {f(bot_i)} A {Ri} {Ri} 0 1 0 {f(top_i)} Z')
    cornea = (f'M {f(top_o)} A 195 195 0 0 0 {f(bot_o)} L {f(bot_i)} A 167.1 167.1 0 0 1 {f(top_i)} Z')
    vit = f'M {f(top_i)} A {Ri} {Ri} 0 1 1 {f(bot_i)} Z'
    # choroid + võng mạc: dải mảnh phía trong củng mạc, từ hết pars plana (240°) vòng ra sau tới 120°
    ch_a, ch_b = P(cx, cy, Ri - 5, 240), P(cx, cy, Ri - 5, 120)
    choroid = f'M {f(ch_a)} A {Ri - 5} {Ri - 5} 0 1 1 {f(ch_b)}'
    iris_t = 'M 401 216 C 393 236 391 262 397 288 L 404 300 L 413 300 C 409 280 406 255 411 232 L 408 222 Z'
    ac = ('M 397.6 213.0 A 167.1 167.1 0 0 0 397.6 487.0 L 401 484 C 393 464 391 438 397 412 L 404 400 L 413 399 '
          'Q 407 350 413 301 L 404 300 L 397 288 C 391 262 393 236 401 216 Z')
    lens = ('M 440 231 C 420 245 410 300 410 350 C 410 400 420 455 440 469 C 478 458 498 410 498 350 C 498 290 478 242 440 231 Z')
    nucleus = 'M 446 268 C 432 285 428 318 428 350 C 428 382 432 415 446 432 C 470 420 482 392 482 350 C 482 308 470 280 446 268 Z'
    # thể mi (nửa trên): gốc ở cựa củng mạc, nếp thể mi hướng vào xích đạo thủy tinh thể, phần phẳng thon dần ra sau
    pe = P(cx, cy, Ri, 240)
    cb_t = (f'M 398.5 213.5 L 407 221 L 414 227 '
            f'C 418 233 424 233 425 226 C 427 219 432 222 434 228 C 437 233 443 231 442 223 C 442 216 448 216 450 221 '
            f'C 453 226 458 222 456 214 C 455 207 460 205 463 209 C 467 199 457 186 447 179 '
            f'A 268 268 0 0 1 {f(P(cx, cy, 268, 240))} L {f(pe)} '
            f'A {Ri} {Ri} 0 0 0 398.5 213.5 Z')
    pc_t = 'M 411 232 C 406 255 409 280 413 300 Q 410 270 425 246 Q 432 236 440 231 L 426 225 L 417 229 Z'
    zon_t = ''.join(f'<line x1="{a}" y1="{b}" x2="{c}" y2="{d}"/>' for a, b, c, d in
                    [(428, 223, 436, 234), (436, 219, 441, 232), (444, 213, 445, 233), (450, 209, 452, 236), (455, 200, 459, 240)])
    sc_t, sc_b = (389, 204), (389, 496)
    # dòng thủy dịch (đường chính): nếp thể mi → hậu phòng → đồng tử → tiền phòng (đối lưu) → góc → vùng bè → ống Schlemm
    flow_main = 'M 447 222 C 432 238 419 262 416 292 C 414 304 404 308 396 300 C 386 284 386 250 391 228 L 389 207'
    flow_uveo = 'M 380 262 C 384 244 392 228 402 220 C 416 210 430 196 444 180 C 462 160 480 138 496 116 L 486 104'
    defs = (arrowhead('ah-main', C['main']) + arrowhead('ah-uveo', C['uveo']) +
            f'<radialGradient id="g-iris" cx="0.3" cy="0.5" r="0.9"><stop offset="0" stop-color="{C["iris"]}"/><stop offset="1" stop-color="{C["iris2"]}"/></radialGradient>'
            f'<linearGradient id="g-lens" x1="0" x2="1"><stop offset="0" stop-color="#F7F9FB"/><stop offset="1" stop-color="{C["lens"]}"/></linearGradient>'
            f'<linearGradient id="g-cb" x1="0" y1="1" x2="1" y2="0"><stop offset="0" stop-color="{C["cb"]}"/><stop offset="1" stop-color="{C["cb2"]}"/></linearGradient>')
    b = []
    b.append(f'<path id="vit" class="dim" d="{vit}" fill="{C["vit"]}"/>')
    b.append(f'<path id="choroid" class="dim" d="{choroid}" fill="none" stroke="{C["chor"]}" stroke-width="9"/>')
    b.append(f'<g id="nerve" class="dim"><path d="M 925 318 L 1000 312 L 1000 388 L 925 382 Z" fill="#F6EDE6" stroke="{C["scleraS"]}" stroke-width="2"/></g>')
    b.append(f'<path id="sclera" class="dim" d="{sclera}" fill="{C["sclera"]}" stroke="{C["scleraS"]}" stroke-width="2"/>')
    b.append(f'<path id="ac" class="dim hl-fill" d="{ac}" fill="{C["aq"]}"/>')
    b.append(f'<g id="pc" class="dim hl-fill"><path d="{pc_t}" fill="{C["aq"]}"/><path d="{mirror(pc_t)}" fill="{C["aq"]}"/></g>')
    b.append(f'<path id="cornea" class="dim" d="{cornea}" fill="{C["cornea"]}" stroke="{C["corneaS"]}" stroke-width="2"/>')
    b.append(f'<g id="lens" class="dim"><path d="{lens}" fill="url(#g-lens)" stroke="{C["lensS"]}" stroke-width="2"/><path d="{nucleus}" fill="{C["nuc"]}"/></g>')
    b.append(f'<g id="zon" class="dim" stroke="#9FB2BF" stroke-width="1.2">{zon_t}<g transform="matrix(1 0 0 -1 0 700)">{zon_t}</g></g>')
    b.append(f'<g id="cb" class="dim"><path d="{cb_t}" fill="url(#g-cb)" stroke="{C["cbS"]}" stroke-width="1.6"/><path d="{mirror(cb_t)}" fill="url(#g-cb)" stroke="{C["cbS"]}" stroke-width="1.6"/></g>')
    b.append(f'<g id="iris" class="dim"><path d="{iris_t}" fill="url(#g-iris)" stroke="{C["irisS"]}" stroke-width="1.4"/><path d="{mirror(iris_t)}" fill="url(#g-iris)" stroke="{C["irisS"]}" stroke-width="1.4"/></g>')
    b.append(f'<g id="tm" class="dim"><path d="M 391 223 L 399 213" stroke="{C["tm2"]}" stroke-width="6" stroke-linecap="round"/>'
             f'<path d="M 391 477 L 399 487" stroke="{C["tm2"]}" stroke-width="6" stroke-linecap="round"/></g>')
    b.append(f'<g id="sc" class="dim"><ellipse cx="{sc_t[0]}" cy="{sc_t[1]}" rx="7" ry="3.5" transform="rotate(-58 {sc_t[0]} {sc_t[1]})" fill="{C["sc"]}" stroke="{C["scS"]}" stroke-width="1.6"/>'
             f'<ellipse cx="{sc_b[0]}" cy="{sc_b[1]}" rx="7" ry="3.5" transform="rotate(58 {sc_b[0]} {sc_b[1]})" fill="{C["sc"]}" stroke="{C["scS"]}" stroke-width="1.6"/></g>')
    # vòng khoanh góc tiền phòng
    b.append(f'<g id="angle-hl" class="opt"><circle class="hl-ring" cx="398" cy="216" r="26"/><circle class="hl-ring" cx="398" cy="484" r="26"/></g>')
    # trục quang học (mờ)
    b.append(f'<line id="axis" x1="250" y1="350" x2="960" y2="350" stroke="#B9C7CF" stroke-width="1.2" stroke-dasharray="6 8"/>')
    # dòng chảy
    b.append(f'<g id="flow-main" class="opt"><path id="fm-p" class="flowline dash" d="{flow_main}" stroke="{C["main"]}" stroke-width="3.2" marker-end="url(#ah-main)"/>'
             f'{droplet("fm-p", C["main"], 7)}</g>')
    b.append(f'<g id="flow-uveo" class="opt"><path id="fu-p" class="flowline dash" d="{flow_uveo}" stroke="{C["uveo"]}" stroke-width="3.2" marker-end="url(#ah-uveo)"/>'
             f'{droplet("fu-p", C["uveo"], 7)}</g>')
    # tạo thủy dịch: các chấm nhỏ toả ra từ nếp thể mi
    dots = ''.join(f'<circle cx="{x}" cy="{y}" r="3" fill="{C["main"]}"><animate attributeName="opacity" values="0;1;0" dur="2s" begin="{k * 0.4}s" repeatCount="indefinite"/></circle>'
                   for k, (x, y) in enumerate([(432, 230), (440, 226), (447, 221), (453, 214), (437, 236)]))
    b.append(f'<g id="secrete" class="opt">{dots}</g>')
    # ── nhãn (khung nhìn "ant": 200 110 620 470) ──
    L = [
        label('L-cornea', 'Giác mạc', 'cornea', (318, 330), (250, 300), 'end'),
        label('L-ac', 'Tiền phòng', 'anterior chamber', (366, 360), (270, 410), 'end'),
        label('L-iris', 'Mống mắt', 'iris', (395, 268), (300, 175), 'end'),
        label('L-pupil', 'Lỗ đồng tử', 'pupil', (408, 350), (330, 520), 'end'),
        label('L-lens', 'Thủy tinh thể', 'lens', (470, 380), (590, 430), 'start'),
        label('L-cb', 'Thể mi', 'ciliary body', (450, 196), (560, 165), 'start'),
        label('L-pc', 'Hậu phòng', 'posterior chamber', (418, 262), (560, 250), 'start'),
        label('L-sclera', 'Củng mạc', 'sclera', (520, 82), (600, 120), 'start'),
        label('L-zon', 'Dây chằng Zinn', 'zonular fibres', (447, 226), (590, 320), 'start'),
        label('L-angle', 'Góc tiền phòng', 'anterior chamber angle', (386, 214), (290, 128), 'end'),
        label('L-sc', 'Ống Schlemm', "Schlemm's canal", (389, 204), (250, 220), 'end'),
        label('L-tm', 'Vùng bè', 'trabecular meshwork', (393, 221), (250, 250), 'end'),
        label('L-vit', 'Buồng dịch kính', 'vitreous', (700, 350), (760, 470), 'start'),
        label('L-nerve', 'Thị thần kinh', 'optic nerve', (935, 350), (870, 250), 'start'),
        label('L-pp', 'Phần phẳng thể mi', 'pars plana', (486, 130), (600, 70), 'start'),
        label('L-plic', 'Nếp thể mi', 'ciliary processes', (446, 214), (600, 205), 'start'),
    ]
    L += [label('L-plic-z', 'Nếp thể mi', 'ciliary processes', (452, 216), (545, 262), 'start', k=0.5),
          label('L-pp-z', 'Phần phẳng thể mi', 'pars plana', (482, 136), (545, 150), 'start', k=0.5),
          label('L-cb-z', 'Thể mi', 'ciliary body', (430, 200), (545, 205), 'start', k=0.5),
          label('L-pc-z', 'Hậu phòng', 'posterior chamber', (416, 262), (470, 300), 'start', k=0.5)]
    # ── các nhóm điều trị đặt đúng chỗ tác động (cảnh 9) ──
    T = [
        ('T-make', 'Giảm tạo thủy dịch', 'chẹn beta · ức chế carbonic anhydrase', (448, 212), (590, 175), 'start', C['hl']),
        ('T-uveo', 'Tăng thoát đường phụ', 'nhóm đồng vận prostaglandin', (470, 156), (600, 98), 'start', C['uveo']),
        ('T-tm', 'Tăng thoát đường chính', 'pilocarpine · mở vùng bè', (393, 221), (560, 262), 'start', C['main']),
        ('T-new', 'Tạo đường thoát mới', 'cắt bè củng giác mạc', (366, 180), (250, 120), 'start', C['new']),
    ]
    for id_, t, en, at, to, anc, col in T:
        L.append(label(id_, t, en, at, to, anc, cls='lbl tag').replace('<text x', f'<text fill="{col}" style="fill:{col}" x', 1))
    # bọng thấm (cắt bè): đường thoát mới ra dưới kết mạc
    b.append(f'<g id="bleb" class="opt"><path d="M 372 206 C 360 196 352 186 356 174 C 362 160 380 168 386 182" fill="#E6F4EA" stroke="{C["new"]}" stroke-width="2"/>'
             f'<path d="M 392 214 L 375 196" stroke="{C["new"]}" stroke-width="3" stroke-linecap="round" marker-end="url(#ah-main)"/></g>')
    save('eye-ant', svg('180 30 800 640', ''.join(b) + ''.join(L), defs))


# ════════════════════════════════════════════════════════════════════════════════════════════
# 2. angle — phóng to góc tiền phòng (cùng hướng với góc phía trên ở hình eye-ant)
# ════════════════════════════════════════════════════════════════════════════════════════════
def angle():
    """Hướng kinh điển: giác mạc ở trên chạy ngang sang phải thành củng mạc, mống mắt ở dưới, đỉnh góc ở bên phải, tiền phòng ở giữa bên trái."""
    SW, SP = (560, 215), (650, 295)                 # đường Schwalbe · đỉnh cựa củng mạc
    ux, uy = (SP[0] - SW[0]) / 120.4, (SP[1] - SW[1]) / 120.4
    nx, ny = uy, -ux                                # pháp tuyến hướng ra ngoài (vào củng mạc)
    def B(t, d=0.0):                                # điểm trên mặt vùng bè: t ∈ [0,1] từ Schwalbe → cựa; d = độ sâu ra ngoài
        return (SW[0] + (SP[0] - SW[0]) * t + nx * d, SW[1] + (SP[1] - SW[1]) * t + ny * d)
    IR = (670, 352)                                 # chân mống mắt
    ang = math.degrees(math.atan2(SP[1] - SW[1], SP[0] - SW[0]))
    cornea = f'M -20 52 C 200 62 420 78 604 98 L {f(SW)} C 380 196 180 176 -20 166 Z'
    sclera = (f'M 604 98 C 760 108 900 118 1020 126 L 1020 300 L 668 288 L {f(B(1, 8))} L {f(B(0.55, 70))} L {f(B(0.1, 40))} L {f(SW)} Z')
    conj = 'M 604 90 C 760 100 900 110 1020 118'
    ac = f'M -20 166 C 180 176 380 196 {f(SW)} L {f(SP)} L 662 300 C 668 318 672 334 {f(IR)} C 560 368 300 396 -20 410 Z'
    iris = f'M {f(IR)} C 560 368 300 396 -20 410 L -20 482 C 260 474 520 452 700 412 C 690 390 678 370 {f(IR)} Z'
    cb = ('M 658 290 L 1020 300 L 1020 640 C 960 628 930 600 900 606 C 870 612 862 580 836 584 C 812 588 806 556 784 556 '
          'C 760 556 758 526 740 520 C 722 512 724 482 708 470 C 698 446 702 428 700 412 C 690 390 678 370 670 352 C 668 330 664 310 658 290 Z')
    muscle = ''.join(f'<path d="M {672 + k * 8} {300 + k * 16} C {760 + k * 10} {310 + k * 22} {880} {318 + k * 26} 1020 {316 + k * 28}"/>' for k in range(6))
    pc = 'M -20 482 C 260 474 520 452 700 412 C 702 428 698 446 708 470 C 724 482 722 512 740 520 C 758 526 760 556 784 556 L 1020 720 L -20 720 Z'
    lens = '<ellipse cx="170" cy="760" rx="420" ry="170" fill="url(#g-lens2)" stroke="#A3B3C2" stroke-width="2"/>'
    zon = ''.join(f'<line x1="{x1}" y1="{y1}" x2="{x2}" y2="{y2}"/>' for x1, y1, x2, y2 in [(760, 548, 560, 640), (800, 572, 590, 650), (840, 590, 600, 668), (880, 604, 600, 690)])
    tm_uv = f'M {f(B(0))} L {f(B(1))} L {f(B(1, 14))} L {f(B(0.06, 12))} Z'
    tm_cs = f'M {f(B(0.06, 12))} L {f(B(1, 14))} L {f(B(0.98, 30))} L {f(B(0.12, 26))} Z'
    tm_jc = f'M {f(B(0.12, 26))} L {f(B(0.98, 30))} L {f(B(0.9, 40))} L {f(B(0.2, 36))} Z'
    scc = B(0.55, 58)
    cc_a, cc_b = (scc[0] + 18, scc[1] - 14), (706, 122)
    vein = (712, 116)
    flow_main = f'M 180 300 C 320 300 470 270 {f(B(0.5, -4))} L {f(B(0.55, 36))} L {f(scc)} L {f(cc_a)} L {f(cc_b)}'
    flow_uveo = f'M 300 352 C 450 350 580 340 664 330 C 720 330 780 330 860 326 C 930 322 980 314 1010 300 L 1010 230'
    defs = (arrowhead('ah-main', C['main']) + arrowhead('ah-uveo', C['uveo']) +
            f'<pattern id="p-tm" width="9" height="9" patternUnits="userSpaceOnUse" patternTransform="rotate({ang:.1f})"><circle cx="4.5" cy="4.5" r="1.9" fill="#fff" opacity=".6"/></pattern>'
            f'<linearGradient id="g-iris2" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="{C["iris"]}"/><stop offset="1" stop-color="{C["iris2"]}"/></linearGradient>'
            f'<linearGradient id="g-cb2" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="{C["cb"]}"/><stop offset="1" stop-color="{C["cb2"]}"/></linearGradient>'
            f'<linearGradient id="g-lens2" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#F8FAFC"/><stop offset="1" stop-color="{C["lens"]}"/></linearGradient>')
    b = []
    b.append(f'<rect x="-50" y="-50" width="1100" height="800" fill="{C["vit"]}"/>')
    b.append(f'<path id="pc" class="dim" d="{pc}" fill="{C["aq2"]}"/>')
    b.append(f'<g id="lens" class="dim">{lens}<g stroke="#9FB2BF" stroke-width="1.3">{zon}</g></g>')
    b.append(f'<path id="ac" class="dim hl-fill" d="{ac}" fill="{C["aq"]}"/>')
    b.append(f'<path id="sclera" class="dim" d="{sclera}" fill="{C["sclera"]}" stroke="{C["scleraS"]}" stroke-width="2"/>')
    b.append(f'<path class="dim" d="{conj}" fill="none" stroke="#E7B9B0" stroke-width="5" stroke-linecap="round"/>')
    b.append(f'<path id="cornea" class="dim" d="{cornea}" fill="{C["cornea"]}" stroke="{C["corneaS"]}" stroke-width="2"/>')
    b.append(f'<g id="cb" class="dim"><path d="{cb}" fill="url(#g-cb2)" stroke="{C["cbS"]}" stroke-width="2"/><g fill="none" stroke="{C["cb2"]}" stroke-width="2.2" opacity=".8">{muscle}</g></g>')
    b.append(f'<path id="iris" class="dim" d="{iris}" fill="url(#g-iris2)" stroke="{C["irisS"]}" stroke-width="2"/>')
    b.append(f'<g id="tm" class="dim"><path id="tm-uv" d="{tm_uv}" fill="{C["tm1"]}" stroke="#A9773A" stroke-width="1.2"/>'
             f'<path id="tm-cs" d="{tm_cs}" fill="{C["tm2"]}" stroke="#A9773A" stroke-width="1.2"/><path id="jct" class="hl-fill" d="{tm_jc}" fill="{C["tm3"]}" stroke="#8C5E2A" stroke-width="1.2"/>'
             f'<path d="{tm_uv} {tm_cs}" fill="url(#p-tm)"/></g>')
    b.append(f'<g id="m-tm"><path d="M {f(B(0.02, -3))} L {f(B(1, -3))}" stroke="{C["hl"]}" stroke-width="0" fill="none"/></g>')
    b.append(f'<g id="sc" class="dim"><ellipse cx="{scc[0]:.1f}" cy="{scc[1]:.1f}" rx="40" ry="12" transform="rotate({ang:.1f} {scc[0]:.1f} {scc[1]:.1f})" fill="{C["sc"]}" stroke="{C["scS"]}" stroke-width="2.2"/></g>')
    b.append(f'<g id="cc" class="dim"><path d="M {f(cc_a)} L {f(cc_b)}" stroke="{C["sc"]}" stroke-width="9" stroke-linecap="round"/>'
             f'<path d="M {f(cc_a)} L {f(cc_b)}" stroke="{C["scS"]}" stroke-width="1.2" fill="none"/></g>')
    b.append(f'<g id="epi" class="dim"><ellipse cx="{vein[0]}" cy="{vein[1]}" rx="24" ry="10" fill="{C["vein"]}"/></g>')
    b.append(f'<g id="m-schwalbe"><circle cx="{SW[0]}" cy="{SW[1]}" r="8" fill="#F7F2E8" stroke="#6E808A" stroke-width="2"/></g>')
    b.append(f'<g id="m-spur"><path d="M 640 276 L {f(SP)} L 668 288 Z" fill="#FFFFFF" stroke="{C["scleraS"]}" stroke-width="2"/></g>')
    b.append(f'<g id="m-cbband"><path d="M 660 300 C 667 318 671 334 {f(IR)}" stroke="#5E3328" stroke-width="10" fill="none" stroke-linecap="round"/></g>')
    b.append(f'<g id="m-iroot"><circle cx="{IR[0]}" cy="{IR[1]}" r="10" fill="{C["iris2"]}" stroke="#fff" stroke-width="2.5"/></g>')
    b.append(f'<g id="flow-main" class="opt"><path id="am-p" class="flowline dash" d="{flow_main}" stroke="{C["main"]}" stroke-width="4" marker-end="url(#ah-main)"/>{droplet("am-p", C["main"], 6, r=9)}</g>')
    b.append(f'<g id="flow-uveo" class="opt"><path id="au-p" class="flowline dash" d="{flow_uveo}" stroke="{C["uveo"]}" stroke-width="4" marker-end="url(#ah-uveo)"/>{droplet("au-p", C["uveo"], 7, r=9)}</g>')
    # móc mở vùng bè (cảnh liên hệ phòng mổ): đi từ tiền phòng, cài qua vùng bè vào lòng ống Schlemm rồi rạch dọc theo ống
    hook_path = f'M -40 330 C 200 320 420 280 {f(B(0.45, -6))} L {f(B(0.5, 30))} L {f(scc)}'
    b.append(f'<g id="hook" class="opt"><path id="hk-p" d="{hook_path}" fill="none" stroke="none"/>'
             f'<g><path d="M -260 -4 L -24 -4 L -6 -18 L 2 -13 L -16 4 L -260 6 Z" fill="#C9D3DA" stroke="#55646E" stroke-width="2"/>'
             f'<animateMotion dur="4.5s" begin="indefinite" fill="freeze" rotate="auto"><mpath href="#hk-p"/></animateMotion></g></g>')
    L = [
        label('L-cornea', 'Giác mạc', 'cornea', (260, 120), (200, 30), 'start'),
        label('L-sclera', 'Củng mạc', 'sclera', (880, 160), (880, 40), 'start'),
        label('L-ac', 'Tiền phòng', 'anterior chamber', (180, 300), (60, 250), 'start'),
        label('L-iris', 'Mống mắt', 'iris', (300, 430), (240, 560), 'start'),
        label('L-lens', 'Thủy tinh thể', 'lens', (240, 640), (330, 676), 'start'),
        label('L-cbm', 'Thể mi', 'ciliary body', (900, 460), (860, 690), 'start'),
        label('L-schwalbe', 'Đường Schwalbe', "Schwalbe's line", SW, (330, 236), 'end'),
        label('L-tm', 'Vùng bè', 'trabecular meshwork', B(0.45, 6), (420, 300), 'end'),
        label('L-spur', 'Cựa củng mạc', 'scleral spur', SP, (840, 236), 'start'),
        label('L-cbband', 'Dải thể mi', 'ciliary body band', (668, 326), (840, 300), 'start'),
        label('L-iroot', 'Chân mống mắt', 'iris root', IR, (840, 370), 'start'),
        label('L-sc', 'Ống Schlemm', "Schlemm's canal", (scc[0] + 30, scc[1] - 4), (800, 178), 'start'),
        label('L-cc', 'Kênh góp', 'collector channel', (684, 166), (500, 150), 'end'),
        label('L-epi', 'Tĩnh mạch thượng củng mạc', 'episcleral vein', vein, (560, 50), 'end'),
        label('L-uv', 'Bè màng bồ đào', 'uveal meshwork', B(0.3, 5), (440, 390), 'end'),
        label('L-csm', 'Bè củng giác mạc', 'corneoscleral meshwork', B(0.35, 20), (420, 340), 'end'),
        label('L-jct', 'Mô cạnh ống', 'juxtacanalicular tissue', B(0.5, 33), (800, 120), 'start'),
        label('L-uv-z', 'Bè màng bồ đào', 'uveal meshwork · lỗ lọc rộng', B(0.3, 6), (540, 300), 'end', k=0.55),
        label('L-csm-z', 'Bè củng giác mạc', 'corneoscleral meshwork', B(0.75, 21), (690, 330), 'start', k=0.55),
        label('L-jct-z', 'Mô cạnh ống — kháng lực chính', 'juxtacanalicular tissue', B(0.62, 35), (700, 175), 'start', k=0.55),
        label('L-sc-z', 'Ống Schlemm', "Schlemm's canal", (scc[0] - 10, scc[1] - 6), (560, 168), 'end', k=0.55),
    ]
    save('angle', svg('0 0 1000 700', ''.join(b) + ''.join(L), defs))


# ════════════════════════════════════════════════════════════════════════════════════════════
# 3. gonio — góc nhìn qua kính soi góc: các dải mốc giải phẫu xếp lớp
# ════════════════════════════════════════════════════════════════════════════════════════════
def gonio():
    # dải cong (một phần vòng tròn lớn), từ trên xuống: giác mạc · đường Schwalbe · vùng bè (trước nhạt, sau sắc tố) · cựa củng mạc · dải thể mi · mống mắt
    cx, cy = 500, 1500
    bands = [  # (id, r_ngoài, r_trong, màu)
        ('g-cornea', 1420, 1265, '#DCEBF0'),
        ('m-schwalbe', 1265, 1252, '#F8F4EA'),
        ('m-tm', 1252, 1190, '#C9A27C'),
        ('m-spur', 1190, 1168, '#FBFBF8'),
        ('m-cbband', 1168, 1118, '#6F4E45'),
        ('m-iroot', 1118, 1030, '#8F6248'),
    ]
    a0, a1 = 236, 304
    def arcband(r1, r2):
        p1, p2, p3, p4 = P(cx, cy, r1, a0), P(cx, cy, r1, a1), P(cx, cy, r2, a1), P(cx, cy, r2, a0)
        return f'M {f(p1)} A {r1} {r1} 0 0 1 {f(p2)} L {f(p3)} A {r2} {r2} 0 0 0 {f(p4)} Z'
    b = [f'<rect x="0" y="0" width="1100" height="700" fill="#0F1A1F"/>',
         f'<clipPath id="lensclip"><circle cx="500" cy="350" r="330"/></clipPath>',
         '<g clip-path="url(#lensclip)"><rect x="0" y="0" width="1000" height="700" fill="#16252C"/>']
    for id_, r1, r2, col in bands:
        b.append(f'<path id="{id_}" class="dim" d="{arcband(r1, r2)}" fill="{col}"/>')
    # sắc tố phần sau vùng bè
    b.append(f'<path class="dim" d="{arcband(1222, 1190)}" fill="#9C7552" opacity=".75"/>')
    # thớ mống mắt
    for k in range(26):
        a = a0 + (a1 - a0) * k / 25
        p, q = P(cx, cy, 1116, a), P(cx, cy, 1032, a + 0.6)
        b.append(f'<line class="dim" x1="{p[0]:.1f}" y1="{p[1]:.1f}" x2="{q[0]:.1f}" y2="{q[1]:.1f}" stroke="#6F4733" stroke-width="2"/>')
    b.append('</g><circle cx="500" cy="350" r="330" fill="none" stroke="#2D3E46" stroke-width="10"/>')
    lab = []
    xs = 845
    for id_, t, en, r in [('L-schwalbe', 'Đường Schwalbe', "Schwalbe's line", 1258), ('L-tm', 'Vùng bè', 'trabecular meshwork', 1221),
                          ('L-spur', 'Cựa củng mạc', 'scleral spur', 1179), ('L-cbband', 'Dải thể mi', 'ciliary body band', 1143),
                          ('L-iroot', 'Chân mống mắt', 'iris root', 1080)]:
        at = P(cx, cy, r, 286)
        lab.append(label(id_, t, en, at, (840, 170 + 72 * len(lab)), 'start', k=1.15))
    b.append('<text x="500" y="80" text-anchor="middle" font-size="20" font-weight="600" fill="#C9D6DC">Nhìn qua kính soi góc</text>')
    dark = '<style>.lbl text{fill:#F3F6F7!important}.lbl text.en{fill:#B9C7CE!important}.lbl line{stroke:#B9C7CE!important}.lbl circle{fill:#fff!important}</style>'
    s = svg('0 0 1100 700', dark + ''.join(b) + ''.join(lab))
    save('gonio', s)


# ════════════════════════════════════════════════════════════════════════════════════════════
# 4. góc mở / góc hẹp / góc đóng — mặt cắt đơn giản để so sánh
# ════════════════════════════════════════════════════════════════════════════════════════════
def angle_cmp():
    """Cùng hướng với hình angle: giác mạc ở trên, mống mắt ở dưới, đỉnh góc bên phải."""
    sclera = 'M 470 66 L 610 74 L 610 222 L 520 230 L 500 200 L 442 151 Z'
    cornea = 'M -10 30 C 150 34 330 48 470 66 L 442 151 C 300 133 150 119 -10 115 Z'
    cb = 'M 500 200 L 610 222 L 610 430 L 548 430 C 536 350 530 296 524 264 L 515 238 Z'
    V = {
        'angle-open': ('M 515 238 C 420 262 220 300 -10 330 L -10 374 C 220 346 420 304 526 264 Z', (190, 480, 250, 105), 'Góc mở', 'thấy được tới dải thể mi', 'open'),
        'angle-narrow': ('M 514 238 C 480 222 390 208 270 222 C 170 234 70 256 -10 264 L -10 308 C 70 300 170 280 270 266 C 390 250 470 262 524 264 Z', (220, 430, 250, 118), 'Góc hẹp', 'chỉ thấy phần trước vùng bè', 'narrow'),
        'angle-closed': ('M 514 238 C 500 204 474 170 446 160 C 380 168 260 196 -10 226 L -10 270 C 260 242 380 216 452 202 C 482 214 504 240 524 264 Z', (240, 400, 250, 126), 'Góc đóng', 'mống mắt áp vào vùng bè', 'closed'),
    }
    for name, (iris, (lx, ly, lrx, lry), title, note, kind) in V.items():
        ac = 'M -10 115 C 150 119 300 133 442 151 L 500 200 L 515 238 ' + iris.split(' L -10')[0].replace('M 515 238 ', '').replace('M 514 238 ', '') + ' L -10 115 Z'
        flow = {
            'open': f'<path class="flowline dash" d="M 120 230 C 250 210 380 190 466 172" stroke="{C["main"]}" stroke-width="4.5" marker-end="url(#ah)"/>',
            'narrow': f'<path class="flowline dash" d="M 120 190 C 250 182 380 170 458 166" stroke="{C["main"]}" stroke-width="4.5" marker-end="url(#ah)"/>',
            'closed': f'<path class="flowline" d="M 120 170 C 230 164 330 160 392 160" stroke="{C["main"]}" stroke-width="4.5" stroke-dasharray="3 9"/>'
                      f'<path d="M 400 146 l 26 26 M 426 146 l -26 26" stroke="#C0392B" stroke-width="6" stroke-linecap="round"/>',
        }[kind]
        arc = f'<path d="M 400 152 A 120 120 0 0 0 404 268" fill="none" stroke="{C["hl"]}" stroke-width="3" stroke-dasharray="6 6"/>' if kind == 'open' else ''
        body = (f'<rect x="-20" y="0" width="660" height="470" fill="{C["vit"]}"/>'
                f'<ellipse cx="{lx}" cy="{ly}" rx="{lrx}" ry="{lry}" fill="{C["lens"]}" stroke="{C["lensS"]}" stroke-width="2"/>'
                f'<path d="{ac}" fill="{C["aq"]}"/><path d="{sclera}" fill="#fff" stroke="{C["scleraS"]}" stroke-width="2"/>'
                f'<path d="{cornea}" fill="{C["cornea"]}" stroke="{C["corneaS"]}" stroke-width="2"/><path d="{cb}" fill="{C["cb"]}" stroke="{C["cbS"]}" stroke-width="2"/>'
                f'<path d="M 444 153 L 499 199" stroke="{C["tm2"]}" stroke-width="10" stroke-linecap="round"/>'
                f'<path d="{iris}" fill="url(#gi)" stroke="{C["irisS"]}" stroke-width="2"/>{arc}{flow}')
        defs = arrowhead('ah', C['main']) + f'<linearGradient id="gi" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="{C["iris"]}"/><stop offset="1" stop-color="{C["iris2"]}"/></linearGradient>'
        save(name, svg('-10 10 620 440', body, defs))


# ════════════════════════════════════════════════════════════════════════════════════════════
# 5. balance — nhãn áp là một cân bằng: vòi vào (thể mi) · cống ra (vùng bè + đường phụ) · mức sàn
# ════════════════════════════════════════════════════════════════════════════════════════════
def balance():
    b = [f'<rect x="0" y="0" width="1000" height="640" fill="none"/>']
    # bể
    b.append(f'<path d="M 260 140 L 260 520 Q 260 560 300 560 L 700 560 Q 740 560 740 520 L 740 140" fill="none" stroke="{C["ink2"]}" stroke-width="6" stroke-linecap="round"/>')
    b.append(f'<g id="water"><rect x="266" y="250" width="468" height="304" rx="10" fill="{C["aq"]}"/>'
             f'<path d="M 266 250 q 39 -10 78 0 t 78 0 t 78 0 t 78 0 t 78 0 t 78 0" fill="none" stroke="{C["main"]}" stroke-width="3"/></g>')
    # vòi vào
    b.append(f'<g id="tap"><path d="M 120 90 L 330 90 L 330 130" fill="none" stroke="{C["cb2"]}" stroke-width="22" stroke-linecap="round" stroke-linejoin="round"/>'
             f'<path class="flowline dash" d="M 330 140 L 330 245" stroke="{C["main"]}" stroke-width="10"/>'
             f'<text x="120" y="60" font-size="24" font-weight="700" fill="{C["ink"]}">Tạo thủy dịch</text><text x="120" y="160" font-size="18" fill="{C["ink2"]}">biểu mô nếp thể mi</text></g>')
    # cống chính + đường phụ
    b.append(f'<g id="drain"><path d="M 740 470 L 900 470" stroke="{C["tm3"]}" stroke-width="20" stroke-linecap="round"/>'
             f'<path class="flowline dash" d="M 745 470 L 960 470" stroke="{C["main"]}" stroke-width="7" marker-end="url(#ah)"/>'
             f'<text x="770" y="440" font-size="20" font-weight="700" fill="{C["ink"]}">Đường vùng bè</text><text x="770" y="510" font-size="17" fill="{C["ink2"]}">~ 7–9 phần 10</text></g>')
    b.append(f'<g id="drain2"><path d="M 740 330 L 860 330" stroke="{C["cb"]}" stroke-width="12" stroke-linecap="round"/>'
             f'<path class="flowline dash" d="M 745 330 L 930 330" stroke="{C["uveo"]}" stroke-width="5" marker-end="url(#ah2)"/>'
             f'<text x="770" y="300" font-size="20" font-weight="700" fill="{C["ink"]}">Đường phụ</text><text x="770" y="365" font-size="17" fill="{C["ink2"]}">màng bồ đào – củng mạc</text></g>')
    # kháng lực
    b.append(f'<g id="resist"><rect x="736" y="452" width="22" height="36" rx="4" fill="{C["tm3"]}" stroke="#7A4E20" stroke-width="2"/>'
             f'<text x="600" y="610" font-size="19" font-weight="600" fill="{C["tm3"]}" text-anchor="middle">kháng lực ở mô cạnh ống</text>'
             f'<path d="M 690 592 L 745 494" stroke="{C["tm3"]}" stroke-width="2" fill="none"/></g>')
    # mức sàn
    b.append(f'<g id="floor"><line x1="200" y1="470" x2="740" y2="470" stroke="{C["vein"]}" stroke-width="3" stroke-dasharray="10 8"/>'
             f'<text x="200" y="455" font-size="18" font-weight="700" fill="{C["vein"]}">mức sàn ≈ áp lực tĩnh mạch thượng củng mạc</text></g>')
    # mực nước = nhãn áp
    b.append(f'<g id="level"><path d="M 230 250 L 160 250" stroke="{C["hl"]}" stroke-width="3" marker-end="url(#ah3)"/>'
             f'<text x="150" y="245" font-size="24" font-weight="700" fill="{C["hl"]}" text-anchor="end">Nhãn áp</text></g>')
    defs = arrowhead('ah', C['main']) + arrowhead('ah2', C['uveo']) + arrowhead('ah3', C['hl'])
    save('balance', svg('40 20 1010 610', ''.join(b), defs))


if __name__ == '__main__':
    eye_ant(); angle(); gonio(); angle_cmp(); balance()
