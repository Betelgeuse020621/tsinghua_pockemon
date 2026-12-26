"""Auditorium details, in the local frame of Auditorium.bin.

The school photographs show a blank frieze on the Ionic portico, bronze
doors and a standing-seam dome. Profiles are fitted to the existing mesh.
https://www.tsinghua.edu.cn/en/info/1245/5464.htm
https://www.sist.tsinghua.edu.cn/img/banner_dltk1920740.jpg
https://www.tcm.tsinghua.edu.cn/images/banner.png
https://commons.wikimedia.org/wiki/File:雨后的清华大礼堂.jpg
https://commons.wikimedia.org/wiki/File:View_of_grand_hall_of_Tsinghua_University_from_library.JPG
"""
from math import cos, sin, pi, sqrt, hypot


def build(b):
    marble, edge, patina, shadow = 0xe7e2d5, 0xd3cabc, 0xaba28e, 0x746b5e
    brass, aged, oak, bronze = 0xbc955d, 0x89633b, 0x4b3424, 0x40372e
    brick, return_brick = 0x934531, 0x753f34
    alloy, glass, timber = 17, 14, 16

    # A plane in the facade has coordinates (across, height, projection).
    # Three axes suffice for the four distinct gable planes.
    def facade(angle, depth):
        c, s = cos(angle), sin(angle)

        def p(x, y, z):
            return (c*x+s*(depth+z), y, -s*x+c*(depth+z))

        def box(x, y, z, w, h, d, color, kind=0, bevel=0):
            b.box(*p(x, y, z), w, h, d, color, kind, bevel, angle)
        return p, box

    def molding(p, a, d, profile, kind=0):
        # Sweep a cut-stone profile along a line in the facade plane.
        length = hypot(d[0]-a[0], d[1]-a[1])
        nx, ny = (a[1]-d[1])/length, (d[0]-a[0])/length
        for i, (offset, z, col) in enumerate(profile):
            # Mitre both rakes against the same vertical plane at the apex.
            pair = [p(0, y+offset/ny, z) if x == 0 else
                    p(x+nx*offset, y+ny*offset, z) for x, y in (a, d)]
            if i:
                b.face(prev+pair[::-1], col, kind)
            prev = pair

    def bead(x, y, radius, profile, n=18):
        # A turned metal bead, its axis along the south normal.
        for j in range(n):
            a, d = 2*pi*j/n, 2*pi*(j+1)/n
            for i, (dr, z, color) in enumerate(profile):
                ends = [(x+(radius+dr)*cos(t), y+(radius+dr)*sin(t), z) for t in (a,d)]
                if i:
                    b.face(last+ends[::-1], color, alloy)
                last = ends

    p, box = facade(0, 17)
    b.part('南门 · 黄铜花饰、锁具与扇形亮子')
    for u in (-3.57, 0, 3.57):
        # Each double door has eight existing raised panels. The new
        # reveals surround the cast flowers, leaving the centres exposed.
        for s in (-1, 1):
            x = u+s*.456
            for j in range(4):
                y = 2.396+j*.622
                bead(x, y, .143, [(-.013,17.351,0), (-.01,17.449,aged),
                                  (0,17.458,brass), (.009,17.442,0x9b7847),
                                  (.017,17.351,0x62462c)], 16)
                for side in (-1, 1):
                    box(x+side*.203, y, .449, .012, .418, .028, aged, alloy)
                    box(x, y+side*.204, .448, .397, .013, .03, brass, alloy)
            # Escutcheons and bosses around the existing projecting pulls.
            x = u+s*.092
            box(x, 3.265, .387, .111, .509, .164, 0x6b5034, alloy, .013)
            for y in (3.106, 3.424):
                b.rod(p(x,y,.434), p(x,y,.493), .044, brass, alloy, 12)
            box(u+s*.461, 2.031, .391, .841, .077, .151, aged, alloy, .008)
            # The door leaf meets the inner stone reveal behind a timber stop.
            box(u+s*.915, 3.34, .366, .052, 2.744, .112, oak, timber, .008)
            for y in (2.328, 4.303):
                b.rod(p(u+s*.884,y-.068,.418),p(u+s*.884,y+.068,.418),.022,aged,alloy)
        box(u, 4.706, .419, 1.848, .054, .106, 0x896e4c, alloy, .009)
        for i in range(24):
            a, d = i*pi/24, (i+1)*pi/24
            b.face([p(u+.922*cos(t),4.755+.922*sin(t),.296) for t in (a,d)]
                   +[p(u,4.755,.296)], 0x34434a, glass)
        # The semicircular stone archivolt has a recessed inner arris.
        for i in range(32):
            a,d = i*pi/32,(i+1)*pi/32
            for j,(r,z,color) in enumerate(((.948,.379,0),(.952,.49,patina),
                                              (.976,.514,marble),(.999,.485,edge),
                                              (1.013,.412,patina))):
                pair = [p(u+r*cos(t),4.751+r*sin(t),z) for t in (a,d)]
                if j:
                    b.face(prev+pair[::-1], color)
                prev = pair

        # Reflections sit just in front of the existing glass and behind
        # its iron dividers. Do not place an opaque layer over the grilles.
        b.face([p(u+x,y,.304) for x,y in ((-.587,7.383),(.587,7.383),
                                           (.587,8.939),(-.587,8.939))], 0x37474b, glass)
        for s in (-1,1):
            box(u+s*.672, 8.24, .374, .071, 1.575, .206, edge)
            box(u+s*.631, 8.24, .409, .026, 1.53, .127, 0x645e50, alloy)
        box(u, 7.589, .8, 2.062, .062, .334, marble, 0, .014)
        box(u, 6.586, .83, 1.991, .058, .191, patina, 0, .011)
        for s in (-1,1):
            box(u+s*.712,6.383,.583,.245,.081,.423,edge,0,.012)
            box(u+s*.712,6.505,.721,.228,.109,.183,marble,0,.018)

    b.part('爱奥尼柱头 · 涡卷、侧枕与承托')
    for x in (-5.355, -1.785, 1.785, 5.355):
        # Concentric necking on the fluted shaft and the bearing surface
        # above the volutes. The abacus meets the beam at 9.43 m.
        for y,r,h,col in ((8.944,.412,.037,edge),(8.974,.421,.024,marble),
                          (9.012,.438,.035,patina),(9.04,.449,.021,marble)):
            b.rod((x,y-h/2,18.34),(x,y+h/2,18.34),r,col,0,48)
        b.box(x,9.427,18.34,1.112,.086,1.094,edge,0,.014)
        for s in (-1,1):
            # Two consoles share a convex side bolster. Spiral ridges on
            # each face are stepped back at the eye to catch lateral light.
            u=x+s*.435
            b.rod((u,9.205,17.889),(u,9.205,18.791),.144,edge,0,20)
            for end in (-1,1):
                z=18.34+end*.458
                b.rod((u,9.2,z-end*.023),(u,9.2,z+end*.043),.033,patina,0,14)
                b.rod((u,9.2,z+end*.037),(u,9.2,z+end*.05),.024,marble,0,14)
                verts,faces=[],[]
                for j in range(39):
                    t=j/38
                    angle=pi*(.51-2.86*t)
                    r=.177-.144*t
                    for delta,d in ((-.016,.003),(-.003,.044),(.009,.036),(.016,-.002)):
                        verts.append((u+s*(r+delta)*cos(angle),9.2+(r+delta)*sin(angle),
                                      z+end*(d+.008*t)))
                    if j:
                        for k in range(3):
                            i=4*(j-1)+k
                            faces.append((i,i+1,i+5,i+4))
                b.solid(verts,faces,marble)
            for d in (-.383,-.06,.06,.383):
                b.rod((u,9.205,18.32+d),(u,9.205,18.36+d),.154,marble,0,16)

    b.part('门廊 · 额枋、托檐与阴角')
    # The exterior panel is blank. Preserve the shallow vertical joints
    # in the original while giving the surround a stepped return.
    for s in (-1,1):
        box(s*5.482,12.92,2.163,.326,1.58,.05,0x8b6958,0,.012)
        for t in (-1,1):
            box(s*5.482+t*.179,12.92,2.18,.042,1.593,.054,edge,0,.009)
        box(s*5.04,12.939,2.092,.086,1.454,.133,edge,0,.008)
    for y,w,z,h,d,col in ((12.231,10.146,2.102,.107,.169,edge),
                           (12.295,10.08,2.042,.031,.107,shadow),
                           (13.59,10.123,2.078,.079,.183,patina),
                           (13.711,11.177,2.106,.063,.17,marble),
                           (10.088,12.088,2.126,.043,.089,0x99917f),
                           (11.411,12.684,2.35,.051,.101,patina)):
        box(0,y,z,w,h,d,col,0,.008)
    for u in (-3.57,0,3.57):
        for z in (.631,1.886):
            box(u,9.424,z,3.39,.15,.111,edge,0,.014)
        for s in (-1,1):
            box(u+s*1.097,9.427,1.259,.109,.144,1.191,edge,0,.015)

    # The side windows and rear windows have identical local offsets
    # from their masonry. The north gable is 3 m farther from the pivot.
    for name,angle,depth in (('东',pi/2,14),('北',pi,17),('西',-pi/2,14)):
        b.part(name+'立面 · 窗框、石窗台与玻璃')
        p, box = facade(angle, depth)
        for i in range(-2,3):
            x=i*2.25
            for y,h,w in ((2.18,1.9,1.58),(6.015,3.19,1.68)):
                tint=(0x40505a,0x3b4b50,0x38484e)[(i+int(y))%3]
                b.face([p(x+s*(w/2-.009),Y,.083) for s,Y in
                        ((-1,y+.011),(1,y+.011),(1,y+h-.011),(-1,y+h-.011))],
                       tint,glass)
                for s in (-1,1):
                    box(x+s*(w/2+.073),y+h/2,.105,.064,h+.163,.205,return_brick,5)
                    box(x+s*(w/2+.023),y+h/2,.128,.043,h+.067,.068,bronze,alloy)
                box(x,y+h+.058,.132,w+.118,.096,.136,oak,timber)
                box(x,y+h+.128,.085,w+.301,.087,.189,brick,5)
                box(x,y+h+.174,.108,w+.259,.031,.221,0xa25c44)
                box(x,y+.031,.147,w+.016,.061,.122,bronze,alloy)
                # The flat existing sill ends at projection .325.
                box(x,y-.152,.242,w+.325,.063,.225,patina)
                box(x,y-.103,.329,w+.304,.064,.08,edge,0,.008)
                box(x,y-.054,.331,w+.329,.041,.103,marble,0,.007)
                for s in (-1,1):
                    box(x+s*(w/2-.055),y-.212,.122,.181,.149,.262,0xbfb49c,0,.013)

        b.part(name+'立面 · 弧形高窗与拱券')
        # Elliptic soffit fitted through the vertices of the five fanlights.
        # Individual brick reveals follow the curve. The original glazing
        # and each of its vertical and horizontal mullions remain in place.
        def rise(x):
            return 10.301+3.50*sqrt(max(0,1-(x/5.742)**2))
        for i in range(-2,3):
            x=i*2.25
            for j in range(8):
                a=x-.855+j*.21375
                d=a+.21375
                b.face([p(a,10.039,.093),p(d,10.039,.093),
                        p(d,rise(d)-.029,.093),p(a,rise(a)-.029,.093)],
                       0x354952,glass)
        # Brick springers at each mullion terminate under the voussoirs.
        for x in (-5.493,-3.375,-1.125,1.125,3.375,5.493):
            w=.207 if abs(x)>5 else .296
            h=rise(abs(x)+w/2)-10.037
            box(x,10.019+h/2,.094,w,h,.224,brick,5)
            box(x,10.063,.158,w+.085,.126,.322,0xa3583b)
            box(x,10.156,.184,w+.032,.067,.226,return_brick)
            box(x,9.975+h,.127,w+.049,.091,.258,0x874a36)
        box(0,10.01,.227,11.374,.057,.163,0xafa08f,0,.009)
        for j in range(53):
            a=(j/53-.5)*2*1.333
            d=((j+1)/53-.5)*2*1.333
            def arch(t,ex,z):
                return p((5.742+ex)*sin(t),10.301+(3.5+ex)*cos(t),z)
            for lo,hi,depth0,depth1,color in (
                (-.058,-.028,.106,.219,0x512f23),
                (-.028,.011,.219,.213,0x794333),
                (.011,.269,.213,.204,(0x974634,0x92432e,0x9c4e38,0x91402e)[j%4]),
                (.269,.302,.204,.239,0xb06b50),
                (.302,.342,.239,.246,0x9b533d),
                (.342,.358,.246,.004,0x693f32)
            ):
                b.face([arch(a,lo,depth0),arch(d,lo,depth0),arch(d,hi,depth1),
                        arch(a,hi,depth1)],color)
            b.face([arch(a,.012,.215),arch(a+.002,.012,.215),
                    arch(a+.002,.268,.207),arch(a,.268,.207)],0x644439)

    b.part('四向山花 · 坡檐、回折与石材分缝')
    for angle,depth in ((0,14),(pi/2,14),(pi,17),(-pi/2,14)):
        p, box = facade(angle,depth)
        for s in (-1,1):
            a,d=((0,19.13),(8.12,14.25)) if s>0 else ((-8.12,14.25),(0,19.13))
            molding(p,a,d,[(-.247,.043,0),(-.191,.119,patina),(-.164,.148,edge),
                           (-.129,.169,shadow),(-.096,.176,edge),(.053,.193,marble),
                           (.085,.225,edge),(.135,.239,marble),(.162,.125,patina)])
            for i in range(1,8):
                x=s*i*1.015
                y=19.13-.601*x*s
                b.face([p(x+s*dx,y+dy,dz) for dx,dy,dz in
                        ((-.042,-.078,.182),(-.028,-.085,.182),
                         (.042,.031,.195),(.029,.039,.195))],0xb7ab96)
            box(s*8.124,14.276,.126,.461,.133,.308,edge,0,.017)
            box(s*8.166,14.355,.127,.444,.061,.36,marble)
        # The portico has a shorter clerestory behind its tall blank panel.
        if angle:
            box(0,14.25,.104,15.923,.097,.236,edge)
            box(0,14.18,.142,15.945,.046,.193,patina)

    b.part('穹顶 · 咬口、横向搭接与顶盖')
    # The base has 80 radial seams. Horizontal laps between the existing
    # rows of fasteners follow the measured radii without replacing
    # the underlying metal panels or changing the silhouette.
    def circular(profile,n):
        for j in range(n):
            a,d=j*2*pi/n,(j+1)*2*pi/n
            for i,(r,y,col) in enumerate(profile):
                ends=[(r*sin(t),y,r*cos(t)) for t in (a,d)]
                if i:
                    b.face(prev+ends[::-1],col,alloy)
                prev=ends
    for r,y in ((7.7575,23.8776),(6.3322,25.0291),(4.7389,25.934),
                (3.0198,26.568),(1.2205,26.9146)):
        m=r/sqrt(11.27**2-r*r)
        circular(((r-.044,y+.044*m-.012,0),(r-.023,y+.023*m+.019,0x939486),
                  (r+.024,y-.024*m+.024,0x717767),(r+.041,y-.041*m-.016,0x484d43)),96)
    circular(((.52,27.015,0),(.557,27.053,0x5d6555),(.509,27.118,0x848876),
              (.32,27.156,0xa4a28d),(.242,27.146,0x808271)),64)
    b.rod((0,27.068,0),(0,27.152,0),.266,0x757865,alloy,48)
    circular(((8.873,22.924,0),(8.966,22.943,0x626757),
              (8.986,22.976,0x8d917d),(8.96,23.007,0x9c9e8e),
              (8.74,22.997,0x64695e)),96)
