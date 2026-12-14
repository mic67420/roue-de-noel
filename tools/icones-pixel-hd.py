from PIL import Image, ImageDraw, ImageFont
import math
N=96;SS=5;Z=N*SS/100.0
FB=ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf',int(30*Z))
class Ic:
    def __init__(s):
        s.im=Image.new('RGBA',(N*SS,N*SS),(0,0,0,0));s.d=ImageDraw.Draw(s.im)
    def P(s,pts,c):s.d.polygon([(x*Z,y*Z) for x,y in pts],fill=c)
    def E(s,cx,cy,rx,ry,c):s.d.ellipse(((cx-rx)*Z,(cy-ry)*Z,(cx+rx)*Z,(cy+ry)*Z),fill=c)
    def R(s,x0,y0,x1,y1,c,r=0):s.d.rounded_rectangle((x0*Z,y0*Z,x1*Z,y1*Z),radius=r*Z,fill=c)
    def L(s,pts,c,w):s.d.line([(x*Z,y*Z) for x,y in pts],fill=c,width=int(w*Z),joint='curve')
    def T(s,x,y,t,c,sz=30):
        f=ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf',int(sz*Z));s.d.text((x*Z,y*Z),t,font=f,fill=c,anchor='mm')
    def cube(s,cx,t,a,hh,top,left,right,rib=None,rl=None,rr=None,bow=True):
        d=a/2;T0=(cx,t);T1=(cx+a,t+d);T2=(cx,t+2*d);T3=(cx-a,t+d)
        s.P([T3,T2,(T2[0],T2[1]+hh),(T3[0],T3[1]+hh)],left);s.P([T2,T1,(T1[0],T1[1]+hh),(T2[0],T2[1]+hh)],right);s.P([T0,T1,T2,T3],top)
        if rib:
            def q(u,v):return (T3[0]+u*(T0[0]-T3[0])+v*(T2[0]-T3[0]),T3[1]+u*(T0[1]-T3[1])+v*(T2[1]-T3[1]))
            s.P([q(.4,0),q(.6,0),q(.6,1),q(.4,1)],rib)
            s.P([q(0,.4),q(1,.4),q(1,.6),q(0,.6)],rib)
            # côtés
            def fl(v,h):return (T3[0]+v*(T2[0]-T3[0]),T3[1]+v*(T2[1]-T3[1])+h)
            s.P([fl(.4,0),fl(.6,0),fl(.6,hh),fl(.4,hh)],rl or rib)
            def fr(u,h):return (T2[0]+u*(T1[0]-T2[0]),T2[1]+u*(T1[1]-T2[1])+h)
            s.P([fr(.4,0),fr(.6,0),fr(.6,hh),fr(.4,hh)],rr or rib)
            if bow:
                bx,by=q(.5,.5);s.E(bx-a*.28,by-a*.18,a*.28,a*.17,rib);s.E(bx+a*.28,by-a*.18,a*.28,a*.17,rib)
                s.E(bx-a*.28,by-a*.18,a*.14,a*.08,rl or rib);s.E(bx+a*.28,by-a*.18,a*.14,a*.08,rl or rib);s.E(bx,by-a*.05,a*.12,a*.1,rr or rib)
    def gift(s,cx,t,a,hh,pal='r'):
        P={'r':('#ee4b3f','#c42d2d','#8e1d22','#ffd23f','#f2b620','#c98a10'),'g':('#4ec35a','#2f9a3e','#1f6e2c','#fff','#dcdcdc','#b0b0b0'),'b':('#4f9cf0','#2f73d0','#1f4f9a','#ffd23f','#f2b620','#c98a10')}[pal]
        s.cube(cx,t,a,hh,P[0],P[1],P[2],P[3],P[4],P[5])
    def out(s,glow=None):
        sm=s.im.resize((N,N),Image.BOX);px=sm.load()
        for y in range(N):
            for x in range(N):
                r,g,b,a=px[x,y];px[x,y]=(r,g,b,255 if a>110 else 0)
        rgb=Image.new('RGB',(N,N),(255,0,255));rgb.paste(sm,(0,0),sm)
        q=rgb.quantize(72,method=Image.MEDIANCUT,dither=Image.NONE).convert('RGB')
        o=Image.new('RGBA',(N+2,N+2),(0,0,0,0));op=o.load();m=sm.load();qq=q.load()
        def A(x,y):return 0<=x<N and 0<=y<N and m[x,y][3]>0
        for y in range(N):
            for x in range(N):
                if m[x,y][3]:
                    r,g,b=qq[x,y];k=1.14-.30*((x+y)/(2*N))
                    if not A(x,y-1) or not A(x-1,y):k*=1.22
                    if not A(x,y+1) or not A(x+1,y):k*=.78
                    op[x+1,y+1]=(min(255,int(r*k)),min(255,int(g*k)),min(255,int(b*k)),255)
        base=o.copy();bp=base.load()
        for y in range(N+2):
            for x in range(N+2):
                if bp[x,y][3]==0:
                    for dx,dy in((1,0),(-1,0),(0,1),(0,-1)):
                        nx,ny=x+dx,y+dy
                        if 0<=nx<N+2 and 0<=ny<N+2 and bp[nx,ny][3]:op[x,y]=(20,20,24,255);break
        return o
def minijeu():
    i=Ic()
    i.E(27,72,14,14,'#27324a');i.E(73,72,14,14,'#27324a')
    i.R(10,35,90,72,'#2f3b58',14);i.E(25,66,15,17,'#2f3b58');i.E(75,66,15,17,'#2f3b58')
    i.R(10,35,90,44,'#4a5c86',8);i.R(16,30,36,38,'#46547a',4);i.R(64,30,84,38,'#46547a',4)
    i.R(12,36,50,41,'#6e84b8',2)
    i.R(20,47,40,53,'#e8ecf5',2);i.R(27,41,33,61,'#e8ecf5',2);i.R(29,47,31,53,'#b8c0d4')
    for (x,y,c) in ((72,42,'#ee4b3f'),(82,52,'#ffd23f'),(72,62,'#4ec35a'),(62,52,'#4f9cf0')):
        i.E(x,y+1.5,5.5,5.5,'#161c2c');i.E(x,y,5.5,5.5,c);i.E(x-1.5,y-1.5,1.8,1.8,'#ffffffa0')
    i.E(42,62,6.5,6.5,'#161c2c');i.E(42,61,5,5,'#8a93a8');i.E(58,62,6.5,6.5,'#161c2c');i.E(58,61,5,5,'#8a93a8')
    i.R(44,46,56,50,'#161c2c',2)
    return i
def vol_main():
    i=Ic();i.gift(34,40,26,30,'r')
    # manche rouge avec fourrure
    i.R(58,0,88,22,'#c42d2d',3);i.R(58,0,66,22,'#ee4b3f',3);i.R(55,19,91,31,'#ffffff',6);i.R(55,26,91,31,'#dcdcdc',3)
    # main
    i.R(60,30,88,48,'#f1b98a',8)
    for k,x in enumerate((60,67,74,81)):
        i.R(x,40,x+7,66-(k%2)*3 if k else 66,'#f1b98a',3);i.R(x+5,44,x+7,60,'#d99a68')
    i.E(60,45,6,8,'#f1b98a');i.R(60,32,88,36,'#fad0a8',2)
    # traits de mouvement
    i.L([(96,52),(92,60)],'#ffffff',2);i.L([(98,40),(94,40)],'#ffffff',2);i.L([(96,66),(90,70)],'#ffffff',2)
    return i
def echange():
    i=Ic();i.gift(22,72,16,14,'r');i.gift(78,72,16,14,'g')
    i.P([(14,14),(58,14),(58,4),(86,22),(58,40),(58,30),(14,30)],'#ffb300');i.P([(14,14),(58,14),(58,4),(86,22),(78,18),(58,9),(58,14)],'#ffe28a')
    i.P([(86,46),(42,46),(42,36),(14,54),(42,72),(42,62),(86,62)],'#29b6f6');i.P([(86,46),(42,46),(42,36),(14,54),(22,50),(42,41),(42,46)],'#a6e3ff')
    return i
def bouclier():
    i=Ic()
    pts=[(50,6),(90,16),(90,50),(76,76),(50,94),(24,76),(10,50),(10,16)]
    i.P(pts,'#b0b8c6')
    ins=[(50,13),(83,21),(83,49),(71,71),(50,86),(29,71),(17,49),(17,21)]
    i.P(ins,'#2f73d0');i.P([(50,13),(50,86),(29,71),(17,49),(17,21)],'#4f9cf0');i.P([(50,13),(83,21),(83,49),(71,71),(50,86)],'#1f4f9a')
    i.P([(50,6),(90,16),(90,22),(50,12)],'#e6ebf3')
    i.gift(50,32,17,17,'r')
    return i
def autre():
    i=Ic();i.gift(32,40,25,28,'r')
    i.E(78,24,17,17,'#ffffff');i.P([(66,34),(60,46),(74,38)],'#ffffff')
    i.P([(78,36),(64,23),(64,17),(70,12),(78,17),(86,12),(92,17),(92,23)],'#ee4b8a');i.P([(78,36),(92,23),(92,17),(86,12),(78,17)],'#c42d6e');i.E(71,17,2,2,'#ffb3d0')
    i.P([(66,70),(96,70),(96,62),(108,76),(96,90),(96,82),(66,82)],'#ffb300') if False else None
    i.P([(66,72),(84,72),(84,64),(98,76),(84,88),(84,80),(66,80)],'#ffb300')
    return i
def double():
    i=Ic();i.gift(66,22,22,24,'b');i.gift(34,42,26,28,'r')
    i.E(70,70,20,20,'#161616');i.E(70,68,20,20,'#ffd23f');i.E(70,68,15,15,'#f2b620');i.T(70,69,'×2','#6b2b00',26);i.E(60,57,3,3,'#fff3b0')
    return i
def vol():
    i=Ic()
    i.L([(6,28),(22,28)],'#ffffff',2);i.L([(2,40),(18,40)],'#ffffff',2);i.L([(8,52),(20,52)],'#ffffff',2)
    # jambes en course
    i.P([(40,60),(48,60),(34,80),(26,80)],'#2a2a32');i.R(18,78,36,86,'#161616',3)
    i.P([(50,60),(58,60),(70,72),(66,80),(54,70)],'#3a3a46');i.R(62,78,80,86,'#161616',3)
    # corps rayé
    i.P([(34,34),(60,34),(66,62),(38,62)],'#f4f4f4')
    for y in (38,46,54):i.P([(34+ (y-34)*.18,y),(60+(y-34)*.18,y),(60+(y-34)*.18,y+4),(34+(y-34)*.18,y+4)],'#222')
    # bras vers cadeau
    i.R(58,40,78,48,'#2a2a32',4);i.R(30,44,40,58,'#2a2a32',4)
    # tete
    i.E(48,20,15,14,'#f1b98a');i.P([(33,18),(35,5),(48,2),(61,5),(63,18)],'#222');i.R(33,18,63,27,'#161616',3)
    i.E(41,22,3.3,3.3,'#fff');i.E(55,22,3.3,3.3,'#fff');i.E(42,22,1.6,1.6,'#000');i.E(56,22,1.6,1.6,'#000')
    i.R(42,29,54,31,'#a8642e',1)
    i.gift(80,46,16,18,'r')
    return i
def pas():
    i=Ic();i.E(50,50,42,42,'#b07a10');i.E(50,49,41.5,41.5,'#e8a920');i.E(49,47,40,40,'#ffc830');i.E(46,43,34,33,'#ffd84a');i.E(42,36,26,22,'#ffe270');i.E(38,31,14,9,'#fff0a8');    i.R(26,28,44,32,'#5a3a00',2);i.R(56,28,74,32,'#5a3a00',2);i.P([(26,30),(44,26),(44,32)],'#5a3a00') if False else None
    i.E(36,42,6,8,'#3a2400');i.E(64,42,6,8,'#3a2400');i.E(38,39,2,2,'#fff');i.E(66,39,2,2,'#fff')
    i.L([(32,70),(40,62),(60,62),(68,70)],'#5a3a00',4)
    i.P([(34,53),(30,63),(34,68),(39,63)],'#4fc3f7');i.E(34,63,4.5,4.5,'#4fc3f7');i.E(33,62,1.4,1.4,'#e1f5fe')
    i.L([(22,24),(40,32)],'#5a3a00',3);i.L([(78,24),(60,32)],'#5a3a00',3)
    return i

def epee(i,ang,flip=1):
    import math
    c=math.cos(ang);sn=math.sin(ang)
    def T(x,y):
        y=(y+26)*1.2;x=x*1.2
        return (50+x*c-y*sn,45+x*sn+y*c)
    def poly(pts,col):i.P([T(x,y) for x,y in pts],col)
    # lame (pointe vers le haut avant rotation), garde, poignée, pommeau
    poly([(-5,-6),(5,-6),(5,-54),(0,-62),(-5,-54)],'#d8dfe9');poly([(0,-6),(5,-6),(5,-54),(0,-62)],'#9aa6b8');poly([(-1,-8),(1,-8),(1,-56),(-1,-56)],'#f4f7fb')
    poly([(-15,-6),(15,-6),(15,0),(-15,0)],'#f2b620');poly([(-15,-6),(15,-6),(15,-4),(-15,-4)],'#ffe28a');poly([(-15,-1),(15,-1),(15,0),(-15,0)],'#c98a10')
    poly([(-3.5,0),(3.5,0),(3.5,18),(-3.5,18)],'#8a4a1e');
    for y in (4,8,12):poly([(-3.5,y),(3.5,y),(3.5,y+1.2),(-3.5,y+1.2)],'#5a2e10')
    poly([(-5,18),(5,18),(5,25),(-5,25)],'#f2b620');poly([(-2,19.5),(2,19.5),(2,23.5),(-2,23.5)],'#d62b3a');poly([(-1,20),(0,20),(0,21.5),(-1,21.5)],'#ff9aa5')
def duel():
    i=Ic();epee(i,math.radians(45));epee(i,math.radians(-45))
    # etincelle au croisement
    pts=[]
    for k in range(16):
        a=k*math.pi/8;r=11 if k%2==0 else 5;pts.append((50+math.cos(a)*r,45+math.sin(a)*r))
    i.P(pts,'#fff3a0');i.E(50,45,3.2,3.2,'#ffffff')
    return i
