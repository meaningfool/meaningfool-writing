"""Draw the Ask for knobs workshop plate as editable, self-contained SVG.

Run: python3 scripts/generate_ask_for_knobs_diagram.py
Render: rsvg-convert -w 1600 -o output/ask-for-knobs-workshop/ask-for-knobs-workshop.png output/ask-for-knobs-workshop/ask-for-knobs-workshop.svg

Original drawing code; compositional inspiration: kevintngo.github.io/statechart-art/.
"""

from pathlib import Path
from html import escape
import math
import random


ROOT = Path(__file__).resolve().parents[1]
OUT = ROOT / "output" / "ask-for-knobs-workshop"
OUT.mkdir(parents=True, exist_ok=True)
PAPER = "#f4f3ee"
INK = "#292925"
ORANGE = "#b64b00"
RNG = random.Random(213)
parts = []


def add(value):
    parts.append(value)


def group(name, transform=None, opacity=None):
    attrs = f' id="{name}"'
    if transform:
        attrs += f' transform="{transform}"'
    if opacity is not None:
        attrs += f' opacity="{opacity}"'
    add(f"<g{attrs}>")


def end():
    add("</g>")


def path(d, color=INK, width=1.6, fill="none", opacity=1, extra=""):
    add(f'<path d="{d}" fill="{fill}" stroke="{color}" stroke-width="{width}" opacity="{opacity}" stroke-linecap="round" stroke-linejoin="round" {extra}/>')


def line(points, color=INK, width=1.5, opacity=1, wobble=.5):
    """Keep endpoints exact; put a little hand variation along each segment."""
    for passno in range(2):
        coords = []
        for i in range(len(points) - 1):
            x1, y1 = points[i]
            x2, y2 = points[i + 1]
            steps = max(2, int(math.hypot(x2 - x1, y2 - y1) / 14))
            for n in range(steps):
                t = n / steps
                j = math.sin(math.pi * t) * wobble
                coords.append((x1 + (x2 - x1) * t + RNG.uniform(-j, j), y1 + (y2 - y1) * t + RNG.uniform(-j, j)))
        coords.append(points[-1])
        d = "M" + " L".join(f"{x:.2f},{y:.2f}" for x, y in coords)
        path(d, color, width if passno == 0 else width * .65, opacity=opacity if passno == 0 else opacity * .23)


def paper_rect(x, y, w, h, fill=PAPER, stroke=INK, width=1.5):
    coords = [(x, y), (x+w, y+.4), (x+w-.7, y+h), (x+.6, y+h-.5), (x, y)]
    add(f'<path d="M{x},{y} L{x+w},{y+.4} L{x+w-.7},{y+h} L{x+.6},{y+h-.5} Z" fill="{fill}"/>')
    line(coords, stroke, width, wobble=.75)


def text(x, y, value, size=25, anchor="middle", family="Palatino, Georgia, serif", color=INK, italic=False, spacing=None):
    style = ' font-style="italic"' if italic else ""
    if spacing:
        style += f' letter-spacing="{spacing}"'
    add(f'<text x="{x}" y="{y}" text-anchor="{anchor}" font-family="{family}" font-size="{size}" fill="{color}" {style}>{escape(value)}</text>')


def circle(cx, cy, r, fill="none", stroke=INK, width=1.4, opacity=1):
    add(f'<circle cx="{cx:.2f}" cy="{cy:.2f}" r="{r:.2f}" fill="{fill}" stroke="{stroke}" stroke-width="{width}" opacity="{opacity}"/>')


def pin(x, y):
    line([(x, y), (x+1, y+7)], width=1)
    circle(x, y, 6, PAPER)
    circle(x, y, 4.6, ORANGE, ORANGE, .7, .85)
    path(f'M{x-2},{y-2} q2,-2 4,0', PAPER, 1, opacity=.8)


def arrow(x, y, angle, color=INK):
    # A deliberately small open pen arrow, with a break before each object.
    theta = math.radians(angle)
    pts = []
    for delta in (-.48, .48):
        pts.append((x - 9 * math.cos(theta+delta), y - 9 * math.sin(theta+delta)))
    line([pts[0], (x,y), pts[1]], color, 1.6, wobble=.2)


def label(x, y, value, size=23, color=INK):
    # A clear patch of paper makes labels readable over a thread.
    width = len(value) * size * .5 + 22
    add(f'<rect x="{x-width/2}" y="{y-size}" width="{width}" height="{size+8}" fill="{PAPER}"/>')
    text(x, y, value, size=size, color=color, italic=True)


def note(name, x, y, w, title, second, angle):
    group(name, f"translate({x} {y}) rotate({angle} {w/2} 75)")
    # A physical paper slip, lightly hatched at its lifted lower edge.
    for i in range(13):
        xx = i * w / 13
        line([(xx+4, 148), (xx+14, 159)], width=.75, opacity=.25)
    bottom = " ".join(f'L{i*w/18:.1f},{148+(i%2)*3}' for i in range(18,-1,-1))
    path(f'M0,0 L{w},1 L{w-.5},148 {bottom} Z', fill="#f8f7f2", width=1.6)
    line([(15, 25), (w-15, 25)], width=.7, opacity=.38)
    text(w/2, 70, title, 29)
    text(w/2, 107, second, 21, italic=True)
    pin(w/2, 3)
    end()


def pattern(x, y, w, h, dot_scale=1, spacing=1, phase=0, opacity=1):
    """One family of halftone waves; parameters alter size and spacing."""
    step = 7.1 * spacing
    cols = int(w / step)
    rows = int(h / step)
    for row in range(rows):
        for col in range(cols):
            xx = x + (col+.5)*step
            yy = y + (row+.5)*step
            u = (xx-x)/w
            v = (yy-y)/h
            wave = .51 + .17*math.sin(u*math.pi*2 + phase)
            distance = abs(v-wave)
            tone = math.exp(-((distance/.215)**2))
            edge = min(1, min(u, 1-u, v, 1-v)*11)
            radius = (.23 + 2.5*tone) * dot_scale * edge
            if radius > .19:
                circle(xx+RNG.uniform(-.19,.19), yy+RNG.uniform(-.19,.19), min(radius, step*.42), INK, "none", 0, opacity)


def print_card(name, x, y, w, h, scale=1, spacing=1, phase=0, angle=0, opacity=1):
    group(name, f"translate({x} {y}) rotate({angle} {w/2} {h/2})", opacity)
    paper_rect(2.5, 3.5, w, h, fill="#eeede6", stroke=INK, width=.6)
    paper_rect(0, 0, w, h, fill="#faf9f4", width=1.1)
    pattern(11, 12, w-22, h-39, scale, spacing, phase)
    line([(10, h-17), (w-10,h-17)], width=.6, opacity=.23)
    end()


add('<svg xmlns="http://www.w3.org/2000/svg" width="1200" height="1800" viewBox="0 0 1200 1800" role="img" aria-labelledby="title description">')
add('<title id="title">Ask for an image, or ask for knobs</title>')
add('<desc id="description">Two vertical workshop diagrams. On the left, a request produces one halftone print and a long orange thread returns to the request, labelled Re-prompt. On the right, a request produces a reusable instrument with knobs and sliders. Below it, a contact sheet contains related halftone variations. A short orange thread returns from those variations to a slider, labelled Adjust.</desc>')
add('<defs><pattern id="grain" width="180" height="180" patternUnits="userSpaceOnUse">')
for _ in range(220):
    xx, yy = RNG.uniform(0,180), RNG.uniform(0,180)
    circle(xx, yy, RNG.uniform(.15,.55), INK, "none", 0, RNG.uniform(.025,.065))
add('</pattern></defs>')
add(f'<rect width="1200" height="1800" fill="{PAPER}"/>')
add('<rect width="1200" height="1800" fill="url(#grain)"/>')

group("headings")
text(600, 79, "A DIFFERENT PLACE TO ITERATE", 17, spacing=2.4)
text(330, 187, "Ask for an image", 39)
text(862, 187, "Ask for knobs", 39)
text(330, 226, "Describe each change", 23, italic=True)
text(862, 226, "Build something you can adjust", 23, italic=True)
line([(175,255),(486,255)], width=.65, opacity=.3)
line([(703,255),(1021,255)], width=.65, opacity=.3)
end()

note("request-image", 195, 325, 270, "An image, please.", "A wave made of dots.", -1.4)
note("request-instrument", 727, 325, 270, "A tool, please.", "Let me change the dots.", 1.1)

group("left-forward-path")
line([(330,505),(330,1084)], width=1.4, wobble=.75)
arrow(330,1084,90)
label(330,742,"generate",24)
# An hourglass is a small contextual sketch, not another process node.
group("waiting", "translate(380 858) rotate(5)")
line([(0,0),(38,0)], width=1.4)
line([(0,57),(38,57)], width=1.4)
path('M4,4 C4,21 13,23 19,29 C12,35 4,38 4,53 L34,53 C34,38 26,35 19,29 C26,23 34,21 34,4 Z', width=1.1)
path('M8,45 L19,35 L30,45 L31,50 L7,50 Z', fill=ORANGE, color=ORANGE, width=.4, opacity=.2)
line([(8,8),(30,8)], width=.8, opacity=.4)
end()
end()

group("left-result")
print_card("discarded-print-2", 223, 1178, 280, 305, .78, 1.17, -.7, 5, .18)
print_card("discarded-print-1", 170, 1150, 280, 305, 1.12, .88, .45, -5, .35)
print_card("one-print", 190, 1115, 280, 305, 1, 1, 0, -.8)
pin(330, 1120)
text(330,1541,"One result at a time",26,italic=True)
end()

group("long-reprompt-thread")
path('M190,1230 C139,1234 101,1240 101,1185 L101,441 C101,409 124,401 171,402', ORANGE, 1.8)
path('M190,1231 C138,1237 99,1238 100,1185 L102,441 C102,410 124,403 170,402', ORANGE, .6, opacity=.25)
arrow(176,402,0,ORANGE)
label(103,928,"Re-prompt",24,ORANGE)
circle(189,1230,3,ORANGE,ORANGE,.6)
end()

group("right-forward-path")
line([(862,506),(862,599)], width=1.4)
arrow(862,599,90)
label(862,562,"build once",23)
end()

group("instrument", "translate(679 630) rotate(-.5 184 160)")
# Low wooden enclosure and the diagonal hatch on its thickness.
path('M0,0 L359,0 L373,17 L373,309 L15,309 L0,293 Z',fill="#e7e4da",width=1.6)
for i in range(37):
    xx = 15+i*9.6
    line([(xx,294),(xx+9,307)],width=.65,opacity=.3)
path('M359,0 L373,17 L373,309 L359,293 Z',fill="#dcd8cc",width=1)
paper_rect(0,0,359,293,fill="#efeee7",width=1.7)
for xx in (13,346):
    for yy in (14,280):
        circle(xx,yy,3.4,PAPER,INK,.8)
        line([(xx-2,yy+1),(xx+2,yy-1)],width=.7)
labels=["dot size","spacing","density"]
for k,cx in enumerate((65,180,294)):
    text(cx,37,labels[k],19)
    for tick in range(11):
        a=math.radians(135+tick*27)
        line([(cx+34*math.cos(a),93+34*math.sin(a)),(cx+39*math.cos(a),93+39*math.sin(a))],width=.8,opacity=.8)
    circle(cx+1.5,96,24,INK,INK,.5,.12)
    circle(cx,93,24,"#e9d2bf",INK,1.5)
    circle(cx,93,21,"none",ORANGE,.65,.7)
    a=math.radians((215,300,250)[k])
    line([(cx+9*math.cos(a),93+9*math.sin(a)),(cx+21*math.cos(a),93+21*math.sin(a))],ORANGE,2.2)
    for hatch in range(6):
        yy=97+hatch*2
        extent=math.sqrt(max(0,21**2-(yy-93)**2))
        line([(cx-extent,yy),(cx+extent-3,yy+2)],ORANGE,.5,opacity=.18)
line([(25,145),(333,145)],width=.7,opacity=.32)
for k,sy in enumerate((180,220,260)):
    line([(41,sy),(319,sy)],width=1.6)
    line([(41,sy+2),(319,sy+2)],width=.6,opacity=.4)
    for tx in range(9):
        xx=42+tx*34.5
        line([(xx,sy-7),(xx,sy-4)],width=.6,opacity=.6)
    sx=(188,104,264)[k]
    paper_rect(sx-7,sy-11,14,24,fill="#dba579",width=1)
    line([(sx-4,sy-1),(sx+4,sy-1)],ORANGE,1.5)
end()

group("right-result-path")
line([(862,958),(862,1050)],width=1.4)
arrow(862,1050,90)
label(862,1014,"try & compare",23)
end()

group("contact-sheet")
# One backing sheet unifies the variants as a retained family.
paper_rect(681,1074,367,423,fill="#ebe9df",width=1.1)
for row in range(4):
    for col in range(3):
        print_card(f"variation-{row+1}-{col+1}",697+col*113,1090+row*100,107,94,
                   scale=.67+col*.25,spacing=.85+row*.13,phase=.12*row,
                   angle=RNG.uniform(-.65,.65))
pin(862,1077)
text(862,1541,"A family of variations",26,italic=True)
end()

group("local-adjust-thread")
# Unlike the left loop, this never reaches the prompt slip.
path('M1052,1302 C1096,1304 1122,1308 1122,1269 L1122,855 C1122,823 1094,810 1048,810 L882,810',ORANGE,1.8)
path('M1052,1303 C1097,1305 1123,1309 1123,1269 L1121,855 C1121,825 1095,811 1048,811 L883,811',ORANGE,.6,opacity=.25)
arrow(879,810,180,ORANGE)
label(1119,1020,"Adjust",24,ORANGE)
circle(1052,1302,3,ORANGE,ORANGE,.6)
# The arrow stops just short of the orange thumb at approximately (867, 810).
end()

group("footnotes")
line([(175,1610),(486,1610)],width=.65,opacity=.3)
line([(703,1610),(1021,1610)],width=.65,opacity=.3)
text(330,1657,"Another change, another request.",23)
text(862,1657,"Keep the tool. Change the settings.",23)
end()

add('</svg>')
svg = "\n".join(parts)
(OUT / "ask-for-knobs-workshop.svg").write_text(svg)
print(OUT / "ask-for-knobs-workshop.svg")
