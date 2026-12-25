"""Deterministic raster editorial illustration; no image synthesis model."""
from PIL import Image, ImageDraw, ImageFilter
import random, math
from pathlib import Path
W,H=1536,1024
S=2
PAPER='#f4e5c6'; INK='#192b2a'; TEAL='#227c78'; LIGHT='#69a59b'; BRICK='#bb4938'; MUSTARD='#e2ad36'; CREAM='#ffeac3'; SKIN='#b8754c'
im=Image.new('RGB',(W*S,H*S),PAPER); d=ImageDraw.Draw(im)
rng=random.Random(81)
def poly(pts, fill, outline=None, width=4):
    q=[(round(x*S),round(y*S)) for x,y in pts]; d.polygon(q,fill=fill)
    if outline: d.line(q+[q[0]],fill=outline,width=width*S,joint='curve')
def line(pts, fill, width=3):d.line([(round(x*S),round(y*S)) for x,y in pts],fill=fill,width=width*S,joint='curve')
def ellipse(box,fill,outline=None,width=3):d.ellipse(tuple(round(v*S) for v in box),fill=fill,outline=outline,width=width*S)
def rect(box,fill,outline=None,width=3):d.rectangle(tuple(round(v*S) for v in box),fill=fill,outline=outline,width=width*S)
# Architectural background: distinct annotation / machine spaces.
poly([(0,0),(1536,0),(1536,761),(0,762)],'#e7ddbd')
poly([(775,0),(1536,0),(1536,714),(890,565)],'#afc5b2')
for x in range(45,760,156):line([(x,0),(x,395)],'#c6c2a2',4)
for y in range(80,385,80):line([(0,y),(770,y)],'#c6c2a2',3)
# Server corridor receding toward left.
for i in range(6):
    x=815+i*119;y=140-i*12; h=395+i*18
    poly([(x,y),(x+90,y-15),(x+90,y+h),(x,y+h+12)],INK)
    poly([(x+90,y-15),(x+108,y-3),(x+108,y+h+8),(x+90,y+h)],'#354845')
    for j in range(8):
        yy=y+24+j*(h-32)/9
        poly([(x+8,yy),(x+82,yy-9),(x+82,yy+19),(x+8,yy+28)],'#3f6460')
        for k in range(4):line([(x+13,yy+k*5),(x+58,yy-5+k*5)],'#78938a',1)
        ellipse((x+65,yy+3,x+73,yy+11),MUSTARD)
# A coolant pipe: elbows, flange marks, physical separation
line([(1450,0),(1450,110),(1404,152),(1404,355),(1483,404),(1483,631)],INK,54)
line([(1450,0),(1450,110),(1404,152),(1404,355),(1483,404),(1483,631)],TEAL,37)
for yy in (72,245,316):rect((1381 if yy>100 else 1427,yy,1427 if yy>100 else 1473,yy+14),PAPER,INK,3)
# floor and perspective lines
poly([(0,584),(842,540),(1536,720),(1536,1024),(0,1024)],'#bac6ae')
for xx in range(-450,2100,180):line([(800,548),(xx,1024)],'#819c88',2)
for y in (682,758,859,1000):line([(0,y),(1536,y+50)],'#8da890',2)
# Data inset, deliberately illustrative
poly([(60,64),(690,64),(690,338),(60,338)],CREAM,INK,5)
for cx,cy,col in [(203,166,TEAL),(455,142,MUSTARD),(292,263,BRICK)]:
    for _ in range(35):
        a=rng.uniform(0,2*math.pi);rad=math.sqrt(rng.random())*74
        x=cx+math.cos(a)*rad;y=cy+math.sin(a)*rad*.68;r=rng.choice([4,5,6,7])
        ellipse((x-r,y-r,x+r,y+r),col)
ellipse((550,242,580,272),MUSTARD,INK,3);ellipse((559,251,571,263),INK)
line([(565,272),(638,314),(740,374)],MUSTARD,6)
# desk foreground and monitor angled as material object
poly([(0,727),(750,639),(1536,749),(1536,1024),(0,1024)],TEAL,INK,7)
poly([(695,360),(1315,306),(1360,693),(724,766)],INK,CREAM,5)
poly([(719,385),(1292,339),(1326,672),(746,733)],'#fcf0cc',INK,2)
poly([(743,409),(1278,372),(1283,402),(747,438)],LIGHT)
for idx in range(3):
    x=762+idx*170;y=453-idx*12
    poly([(x,y),(x+146,y-10),(x+153,y+147),(x+9,y+160)],'#dbcaa9' if idx<2 else MUSTARD,INK,2)
    # image examples: abstract birds / animal silhouettes (not actual data)
    ellipse((x+36,y+20,x+99,y+83),INK)
    poly([(x+40,y+82),(x+115,y+56),(x+92,y+111),(x+57,y+101)],TEAL if idx<2 else BRICK)
    rect((x+55,y+119,x+78,y+142),CREAM,INK,2)
    if idx<2:line([(x+60,y+129),(x+66,y+135),(x+76,y+123)],TEAL,4)
poly([(990,739),(1079,729),(1084,802),(1048,823),(984,814)],INK)
poly([(945,825),(1125,805),(1171,822),(994,848)],INK)
# notebook, pen, cup
poly([(1080,904),(1373,865),(1443,934),(1143,979)],CREAM,INK,3)
for y in range(0,5):line([(1126,922+y*9),(1378,889+y*9)],'#b7ad8c',2)
line([(1357,862),(1404,895)],BRICK,10)
ellipse((1361,782,1457,832),INK);rect((1361,803,1457,890),MUSTARD,INK,4);ellipse((1361,866,1457,910),MUSTARD,INK,4);ellipse((1372,786,1446,820),'#584133')
# human annotator, seated at foreground in side profile
poly([(95,1000),(93,704),(151,629),(331,619),(435,676),(502,819),(470,1024)],INK)
poly([(225,1024),(200,772),(258,663),(387,635),(471,666),(550,723),(635,908),(597,1024)],BRICK,INK,6)
# fabric seams / hatch
for i in range(17):line([(265+i*15,796),(247+i*17,930)],'#8b352e',2)
# neck profile, head/hair
poly([(382,581),(464,558),(493,639),(452,685),(381,661)],SKIN,INK,4)
poly([(356,405),(425,357),(500,384),(547,436),(555,487),(583,510),(552,525),(551,566),(521,599),(473,605),(410,570),(362,519)],SKIN,INK,5)
poly([(365,531),(332,508),(302,466),(309,409),(340,361),(389,345),(457,332),(516,359),(552,401),(545,437),(520,421),(498,397),(469,394),(442,416),(424,449),(397,471),(382,522)],INK)
for j in range(11):
    a=j*24;ellipse((306+math.cos(a)*15+j*12,340+math.sin(a)*18,367+math.cos(a)*15+j*12,404+math.sin(a)*18),INK)
ellipse((405,473,439,519),SKIN,INK,3);line([(414,490),(430,482),(425,510)],'#70452e',3)
line([(518,463),(543,468)],INK,5);ellipse((530,477,536,483),INK)
line([(552,544),(537,549)],INK,3);line([(547,566),(529,574)],INK,3)
# arm reaching the uncertain example (hand and sleeve)
poly([(472,689),(522,695),(604,771),(687,683),(712,714),(645,842),(601,875),(536,839),(467,774)],BRICK,INK,6)
poly([(673,695),(693,658),(709,630),(725,630),(729,656),(750,646),(748,662),(765,661),(757,682),(730,711),(708,729)],SKIN,INK,4)
line([(706,663),(719,687),(731,681)],'#79513b',3)
# tactile raster grain: deterministic noise; mathematically defined, no model.
im=im.resize((W,H),Image.Resampling.LANCZOS)
pixels=im.load()
for _ in range(150000):
    x=rng.randrange(W); y=rng.randrange(H); r,g,b=pixels[x,y]; delta=rng.choice([-22,-14,-7,8,16,24])
    pixels[x,y]=tuple(max(0,min(255,c+delta)) for c in (r,g,b))
im.save(Path(__file__).with_name('programmatic.png'),optimize=True)
