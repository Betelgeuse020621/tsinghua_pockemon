"""Central Main Building, in metres from the middle of the south wall.

The survey shell and its live window glass remain in campus.bin. The planes
at z=0 and -30 and the north hall radius come from that mesh. Window centres
are from panels.bin. Existing details and walk clearances are in heritage.js.

Elevation references:
https://commons.wikimedia.org/wiki/File:Main_building_of_Tsinghua_University_(20190709103617).jpg
https://www.tsinghua.edu.cn/info/1360/1408.htm
https://n.sinaimg.cn/spider2020831/200/w1080h720/20200831/5681-iypetiv1026551.jpg
"""

from math import cos, pi, sin


METAL = 17
ASHLAR = 0xD5C5AE
LIME = 0xE5D7BF
REVEAL = 0xAD9C88
DRIP = 0x857564
BRONZE = 0x655446
GASKET = 0x362F2B
SATIN = 0xA59883


class Wall:
    """A wall tangent points to the right when viewed from outdoors."""

    def __init__(self, builder, x=0, z=0, yaw=0):
        self.b = builder
        self.x, self.z, self.yaw = x, z, yaw
        self.c, self.s = cos(yaw), sin(yaw)

    def point(self, u, y, d):
        return self.x + u*self.c + d*self.s, y, self.z - u*self.s + d*self.c

    def box(self, u, y, d, w, h, depth, color, kind=0, bevel=0):
        self.b.box(*self.point(u, y, d), w, h, depth, color,
                   kind=kind, bevel=bevel, yaw=self.yaw)

    def strip(self, x, width, start, end, color, kind=0):
        """A long section from (height, depth) to (height, depth)."""
        a, b = x-width/2, x+width/2
        self.b.face([self.point(a, *start), self.point(b, *start),
                     self.point(b, *end), self.point(a, *end)], color, kind)

    def surround(self, x, y, width, height, depth, trim=ASHLAR, sill_depth=None):
        """Three nested reveals with an open centre and a sloping sill.

        The bottom member stops short of the survey's projecting stone stool.
        The reveal returns inwards to the original bronze/steel sash.
        """
        def ring(clearance, d):
            w, h = width/2 + clearance, height/2 + clearance
            return [self.point(x-w, y-h, d), self.point(x+w, y-h, d),
                    self.point(x+w, y+h, d), self.point(x-w, y+h, d)]

        outer = ring(.118, .012)
        for margin, z, color, kind in [
            (.102, depth-.016, REVEAL, 0),
            (.018, depth, trim, 0),
            (-.013, depth-.084, BRONZE, METAL),
        ]:
            inner = ring(margin, z)
            for i in range(1, 4):
                j = (i+1) % 4
                self.b.face([outer[i], outer[j], inner[j], inner[i]], color, kind)
            outer = inner
        if sill_depth is not None:
            y0 = y-height/2
            self.strip(x, width+.24, (y0-.024, sill_depth),
                       (y0+.021, depth-.067), ASHLAR)
            self.strip(x, width+.24, (y0-.084, sill_depth-.014),
                       (y0-.024, sill_depth), REVEAL)


def _column_course(b, x, sections, tint):
    """Loft an octagonal stone profile around an existing chamfered pier."""
    vertices, faces = [], []
    for y, a, c in sections:
        d = a+.033
        ring = [(-a+c, d), (a-c, d), (a, d-c), (a, c-d),
                (a-c, -d), (c-a, -d), (-a, c-d), (-a, d-c)]
        i = len(vertices)
        vertices.extend((x+u, y, 3.995+v) for u, v in ring)
        if i:
            for j in range(8):
                p, q = i+j, i+(j+1) % 8
                faces.append((p-8, q-8, q, p))
    faces.append(tuple(reversed(range(8))))
    faces.append(tuple(range(i, i+8)))
    b.solid(vertices, faces, tint)


def _portico(b):
    b.part("南廊 · 柱头与柱础")
    for s in (-1, 1):
        for i in range(6):
            x = s*(5.5+4.21*i)
            # The collar returns behind the column. The broad capital
            # terminates against the soffit, without lowering the clearance.
            _column_course(b, x, [(2.365, .607, .023), (2.386, .616, .024),
                                  (2.419, .568, .019)], REVEAL)
            _column_course(b, x, [(2.571, .583, .022), (2.597, .586, .022),
                                  (2.622, .506, .018), (2.684, .476, .017),
                                  (2.712, .397, .012)], ASHLAR)
            _column_course(b, x, [(7.011, .397, .014), (7.062, .452, .017),
                                  (7.089, .493, .020), (7.151, .493, .020),
                                  (7.228, .555, .026)], LIME)
            _column_course(b, x, [(7.345, .557, .023), (7.395, .621, .025),
                                  (7.437, .621, .025)], ASHLAR)

    b.part("南廊 · 檐下与灯具")
    # Soffit joints stop at the edge courses and avoid the lamp faces.
    for z in (1.054, 1.704, 3.163, 4.941, 5.419):
        b.box(0, 7.421, z, 55.94, .024, .016, 0xA5957E)
    for i in range(-13, 14):
        b.box(i*2.105, 7.424, 3.218, .014, .022, 4.345, 0xAB9C87)
    for s in (-1, 1):
        for i in range(5):
            x = s*(6.525+4.222*i)
            for sign in (-1, 1):
                b.box(x, 7.269, 2.421+sign*.231, .803, .049, .052, BRONZE, METAL)
                b.box(x+sign*.369, 7.268, 2.421, .048, .05, .412, BRONZE, METAL)
    front = Wall(b)
    for a, d, col in [
        ((7.528, 5.581), (7.622, 5.697), ASHLAR),
        ((7.622, 5.697), (7.686, 5.697), LIME),
        ((7.686, 5.697), (7.70, 5.655), DRIP),
        ((7.738, 5.831), (7.78, 5.861), ASHLAR),
        ((7.78, 5.861), (7.815, 5.861), LIME),
        ((7.815, 5.861), (7.85, 5.762), ASHLAR),
    ]:
        front.strip(0, 56.68, a, d, col)
    for s in (-1, 1):
        end = Wall(b, s*28.35, 2.69, s*pi/2)
        end.box(0, 7.792, .023, 6.13, .117, .13, ASHLAR)
        end.box(0, 8.039, .014, 6.14, .066, .093, LIME)


def _entrance(b):
    b.part("入口 · 双扇门及五金")
    for i in range(-2, 3):
        x = 1.944*i
        for s in (-1, 1):
            leaf = x+s*.475
            # Sheet-metal kick plates and rebated rails over the existing
            # stiles. The original glass, room reflections and door gap stay.
            b.box(leaf, 2.362, .868, .836, .176, .042, BRONZE, METAL, .009)
            b.box(leaf, 2.456, .865, .839, .022, .035, SATIN, METAL)
            b.box(leaf, 3.566, .868, .84, .044, .031, 0x887761, METAL)
            b.box(leaf, 5.35, .871, .829, .102, .052, BRONZE, METAL)
            b.box(x+s*.887, 3.842, .839, .047, 2.842, .067, 0x8E7E69, METAL)
            for y in (2.755, 4.901):
                b.box(x+s*.904, y, .883, .073, .166, .041, BRONZE, METAL)
            u = x+s*.127
            b.rod((u, 2.973, .995), (u, 4.119, .995), .038, 0xB7AC92, METAL, n=12)
            for y in (3.027, 4.058):
                b.rod((u, y, .797), (u, y, .995), .04, SATIN, METAL, n=10)
                b.rod((u, y, .774), (u, y, .822), .073, BRONZE, METAL, n=12)
        b.box(x, 5.431, .889, 1.901, .058, .048, SATIN, METAL)
        b.box(x, 6.436, .866, .037, 1.746, .045, 0x907D65, METAL)
        b.box(x, 7.307, .863, 1.928, .081, .079, BRONZE, METAL)

    b.part("入口 · 通高侧窗")
    for s in (-1, 1):
        for i in range(2, 9):
            x = s*2.765*i
            # The pair next to the vestibule has only one exposed leaf.
            if i == 2:
                x, w = s*6.124, 1.292
            else:
                w = 2.488
                b.box(x, 4.921, .465, .061, 4.983, .079, 0x8E775F, METAL)
            for sign in (-1, 1):
                b.box(x+sign*(w/2-.035), 4.917, .446, .083, 4.949, .082, BRONZE, METAL)
            b.box(x, 6.034, .472, w-.083, .061, .081, SATIN, METAL)
            b.box(x, 7.364, .477, w, .082, .121, REVEAL)
            b.box(x, 2.479, .443, w+.036, .057, .129, GASKET, METAL)
        for i in range(6):
            b.box(s*(6.913+2.765*i), 4.921, .394, .18, 5.009, .172, 0x574636, METAL, .012)


def _top_storey(wall):
    """An inclined, folded leading edge on each of the existing louvres."""
    for i in range(-6, 7):
        x = i*3.768
        for j in range(8):
            y = 37.322+j*.156
            wall.strip(x, 3.168, (y-.029, .491), (y+.049, .384), 0x867A69, METAL)
            wall.strip(x, 3.168, (y-.052, .483), (y-.029, .491), 0x574F46, METAL)
        for s in (-1, 1):
            wall.box(x+s*.535, 37.896, .47, .042, 1.329, .078, BRONZE, METAL)
            wall.box(x+s*1.448, 35.653, .265, .085, 5.867, .252, ASHLAR)
            wall.box(x+s*.535, 34.921, .254, .041, 4.382, .093, 0x766452, METAL)
        # Fasten the lower steel transoms across all three lights.
        for y in (34.197, 35.636):
            wall.box(x, y, .275, 2.866, .061, .083, BRONZE, METAL)
    wall.box(0, 38.672, .343, 49.995, .106, .34, DRIP)
    wall.box(0, 38.755, .369, 50.14, .068, .399, LIME)


def _middle(b):
    for rear, wall in [(False, Wall(b)), (True, Wall(b, 0, -30, pi))]:
        b.part("中央体 · 北窗墙" if rear else "中央体 · 南窗墙")
        for i in range(-6, 7):
            x = i*3.769
            for j in range(8):
                if rear and (j < 2 or (j == 2 and abs(i) < 6)):
                    continue
                y = 9.63+3.06*j
                wall.surround(x, y, 1.79, 1.9, .32, sill_depth=.5)
                if not rear:
                    wall.box(x, y, .154, .05, 1.875, .056, SATIN, METAL)
                    wall.box(x, y+.418, .169, 1.701, .057, .062, SATIN, METAL)
                if j < 7:
                    wall.strip(x, 1.791, (y+1.078, .117), (y+1.945, .117), 0xAE8671)
                    wall.strip(x, 1.791, (y+1.087, .189), (y+1.142, .117), 0x906F5E)
            bottom = 16.874 if rear else 8.328
            for s in (-1, 1):
                wall.box(x+s*1.139, (bottom+32.182)/2, .264, .086,
                         32.182-bottom, .219, ASHLAR)
        b.part("中央体 · 北侧通风带" if rear else "中央体 · 南侧通风带")
        _top_storey(wall)

    # The middle storeys along each return are inside the lower wings.
    # Keep the exposed north and south end bays, and the solid attic.
    b.part("中央体 · 两侧退进墙")
    for s in (-1, 1):
        side = Wall(b, 25*s, -15, s*pi/2)
        for u in (-12.69, 12.69):
            for j in range(8):
                side.surround(u, 9.63+3.06*j, 1.74, 1.897, .227, sill_depth=.347)
        side.box(0, 38.73, .18, 30.12, .136, .51, DRIP)
        for j in range(-4, 5):
            side.box(j*3.618, 35.679, .079, .142, 5.996, .217, ASHLAR)
        for y in (33.105, 38.324):
            side.box(0, y, .051, 29.38, .096, .181, REVEAL)


def _tower(b, side):
    """Return the north and south window recesses around the corner."""
    x = side*45
    b.part("东角楼 · 正背面" if side > 0 else "西角楼 · 正背面")
    south, north = Wall(b, x, -.18), Wall(b, x, -36.83, pi)
    for i in (-1.5, -.5, .5, 1.5):
        u = i*4.45
        for j in range(9):
            y = 5.7+3.3*j
            south.surround(u, y, 2.092, 2.046, .255, sill_depth=.356)
            south.box(u, y, .15, .046, 2.001, .062, SATIN, METAL)
            south.box(u, y+.443, .174, 2.022, .062, .07, SATIN, METAL)
            north.surround(u, y, 2.137, 2.078, .29, sill_depth=.532)
        south.surround(i*4.375, 3.07, 2.187, 2.1, .254, sill_depth=.368)
    south.box(0, .467, .128, 18.73, .504, .473, 0xA08E7C)
    south.box(0, .77, .146, 18.845, .142, .497, ASHLAR)
    south.box(0, 4.312, .092, 18.792, .134, .462, ASHLAR)
    for wall in (north, south):
        wall.box(0, 33.215, .288, 19.31, .081, .432, DRIP)
        wall.box(0, 33.414, .386, 19.73, .159, .379, LIME)
        for s in (-1, 1):
            # A continuous outer stone arris turns the corner.
            wall.box(s*9.241, 18.858, .115, .245, 28.59, .34, ASHLAR)

    b.part("东角楼 · 侧墙" if side > 0 else "西角楼 · 侧墙")
    outer = Wall(b, side*54.4, -18.505, side*pi/2)
    inner = Wall(b, side*35.6, -18.505, -side*pi/2)
    for i in range(-4, 5):
        for j in range(9):
            # Two floors of the east/west bridges meet these central bays.
            if abs(i) <= 1 and j in (1, 2):
                continue
            outer.surround(i*3.96, 5.7+j*3.3, 1.949, 2.078, .292,
                           sill_depth=.533)
    for i in (-4, -3, 4):
        for j in range(9):
            inner.surround(i*3.96*side, 5.7+j*3.3, 1.901, 2.046, .238,
                           sill_depth=.34)
    for wall in (outer, inner):
        wall.box(0, 33.215, .289, 37.188, .081, .413, DRIP)
        wall.box(0, 33.414, .382, 37.713, .156, .362, LIME)
        for s in (-1, 1):
            wall.box(s*18.119, 18.847, .112, .261, 28.562, .365, ASHLAR)
    for z, yaw in ((-3.95, 0), (-27.25, pi)):
        wing = Wall(b, 30.3*side, z, yaw)
        for i in (-1, 0, 1):
            for j in range(9):
                wing.surround(i*3.29, 5.28+j*3.27, 1.546, 2.027,
                              .213, sill_depth=.354)
        wing.box(0, 32.036, .14, 10.581, .11, .389, REVEAL)
        wing.box(0, 32.146, .186, 10.617, .092, .481, ASHLAR)


def _drum(b):
    """Projected courses on the existing 15 exposed facets of the rotunda."""
    b.part("北厅 · 弧廊")
    cx, cz = -.00328, -58.08969
    half = pi/28
    radius = 21.193
    flat = radius*cos(half)

    def corner(angle, level, offset):
        # Convert a projection on a flat wall to a radial projection at
        # the mitre. Adjacent pieces then have an identical common edge.
        r = radius + offset/cos(half)
        return cx+r*cos(angle), level, cz-r*sin(angle)

    profiles = [
        [(.104, .424), (.165, .424), (.218, .389)],
        [(5.164, .339), (5.304, .669), (5.364, .669), (5.395, .62)],
        [(9.744, .348), (9.888, .512), (9.956, .512), (9.997, .433)],
        [(12.933, .647), (13.053, .819), (13.127, .819), (13.184, .758)],
        [(13.271, .752), (13.318, .808), (13.388, .808), (13.469, .606)],
    ]
    for i in range(15):
        a = 2*i*half
        wall = Wall(b, cx+flat*cos(a), cz-flat*sin(a), pi/2+a)
        for points in profiles:
            for j, (start, end) in enumerate(zip(points, points[1:])):
                b.face([corner(a-half, *start), corner(a+half, *start),
                        corner(a+half, *end), corner(a-half, *end)],
                       (REVEAL, LIME, ASHLAR)[j])
        for s in (-1, 1):
            for y in (1.4, 6.4):
                wall.surround(s*1.103, y+1.5495, 1.735, 3.099, .308,
                              sill_depth=.466)
            wall.box(s*2.136, 5.802, .297, .369, .202, .838, ASHLAR)
            wall.box(s*2.136, 9.765, .311, .376, .187, .861, LIME)
        wall.box(0, 7.81, .18, .177, 3.963, .432, ASHLAR)
        wall.box(0, 3.076, .162, .154, 3.584, .395, ASHLAR)
        wall.strip(0, 3.681, (10.436, .309), (10.559, .198), REVEAL)
        wall.strip(0, 3.681, (12.066, .198), (12.178, .305), ASHLAR)
        wall.strip(0, 3.681, (10.559, .198), (12.066, .198), 0xC8B89F)

    b.part("北厅 · 两侧翼墙")
    for s in (-1, 1):
        wall = Wall(b, s*19.502, -42.401, s*pi/2)
        for i in range(-3, 4):
            # The last bay to the north is covered by the circular hall.
            if i*s == 3:
                continue
            for j in range(3):
                wall.surround(i*3.568, 2.9545+j*4.16, 2.091, 2.841, .292,
                              sill_depth=.466)
        for y in (5.362, 9.515, 14.586):
            wall.strip(0, 26.289, (y-.241, .292), (y-.116, .599), REVEAL)


def build(b):
    _portico(b)
    _entrance(b)
    _middle(b)
    for side in (-1, 1):
        _tower(b, side)
    _drum(b)
