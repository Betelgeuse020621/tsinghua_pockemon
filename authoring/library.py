"""Old library. Origin at the diagonal entrance, +z facing down the steps."""

from math import atan2, cos, sin, pi, hypot

A = -atan2(14.81, 15.74)
STONE, LIGHT, SHADE = 0xC9BCA5, 0xE2D5BD, 0xAA9985
CLAY, RED, SIENNA = 0x8F4834, 0x9C5139, 0x763E30
TIMBER, IRON = 0x513A2C, 0x50463D


class Wall:
    """One run of the heritage.js survey, expressed in the entrance frame."""

    def __init__(self, b, x=0, z=0, a=0):
        self.b, self.x, self.z, self.a = b, x, z, a
        self.c, self.s = cos(a), sin(a)

    @classmethod
    def survey(cls, b, x, z, a):
        dx, dz = x + 86.01, z - 56.885
        return cls(b, dx * cos(A) - dz * sin(A), dx * sin(A) + dz * cos(A), a - A)

    def pt(self, x, y, z):
        return self.x + x*self.c + z*self.s, y, self.z - x*self.s + z*self.c

    def box(self, x, y, z, w, h, d, c, k=0, r=0):
        self.b.box(*self.pt(x, y, z), w, h, d, c, k, r, self.a)

    def rod(self, p, q, radius, color=IRON, kind=17, n=8):
        self.b.rod(self.pt(*p), self.pt(*q), radius, color, kind, n)

    def relief(self, profile, z0, z1, color, kind=0):
        n = len(profile)
        verts = [self.pt(x, y, z) for z in (z0, z1) for x, y in profile]
        faces = [tuple(reversed(range(n))), tuple(range(n, 2*n))]
        for i in range(n):
            j = (i + 1) % n
            faces.append((i, j, n + j, n + i))
        self.b.solid(verts, faces, color, kind)


def rosette(w, x, y, z, size):
    """Carved rosette with eight folded petals and a raised round boss."""
    w.box(x, y, z, size, size, .065, STONE, 0, .015)
    w.box(x, y, z+.037, size*.82, size*.82, .042, SHADE, 0, .012)
    for j in range(8):
        a = j * pi / 4
        def petal(r, tangent, d):
            return w.pt(x + size*(r*cos(a)-tangent*sin(a)),
                        y + size*(r*sin(a)+tangent*cos(a)), z + d)
        p = [petal(*v) for v in ((.07, 0, .053), (.242, -.094, .053),
                                 (.39, 0, .054), (.242, .094, .053), (.23, 0, .102))]
        w.b.solid(p, [(3, 2, 1, 0), (0, 1, 4), (1, 2, 4), (2, 3, 4), (3, 0, 4)], LIGHT)
    w.rod((x, y, z+.056), (x, y, z+.117), .119*size, STONE, 0, 12)


def console(w, x):
    """Stone S-bracket. Sections run from the lower roll to the projecting cornice."""
    profile = [(6.91, 1.525, .42), (7.01, 1.586, .42), (7.12, 1.544, .39),
               (7.28, 1.56, .42), (7.43, 1.627, .46), (7.556, 1.736, .49),
               (7.66, 1.767, .51), (7.827, 1.706, .54)]
    for u, depth, color in ((0, 0, STONE), (-.137, .034, LIGHT), (.137, .034, LIGHT)):
        verts, faces = [], [(0, 1, 2, 3)]
        for j, (y, z, width) in enumerate(profile):
            h = width * (.5 if u == 0 else .06)
            front, back = z + depth, 1.391 if u == 0 else z - .019
            verts.extend(w.pt(x + u + dx, y, v) for dx, v in
                         ((-h, back), (h, back), (h, front), (-h, front)))
            if j:
                for k in range(4):
                    a, b = 4*(j-1)+k, 4*(j-1)+(k+1)%4
                    faces.append((a, a+4, b+4, b))
        n = len(verts)
        faces.append((n-1, n-2, n-3, n-4))
        w.b.solid(verts, faces, color)
    for y, z, r, h in ((7.028, 1.529, .108, .236), (7.68, 1.71, .157, .289)):
        w.rod((x-h, y, z), (x+h, y, z), r, LIGHT, 0, 20)
        for k in (-1, 1):
            w.rod((x+k*h, y, z), (x+k*(h+.023), y, z), r*.74, SHADE, 0, 16)
            w.rod((x+k*h, y, z), (x+k*(h+.04), y, z), r*.42, LIGHT, 0, 12)
    w.box(x, 7.861, 1.578, .653, .099, .596, LIGHT, 0, .018)
    w.box(x, 6.907, 1.415, .527, .077, .448, LIGHT, 0, .012)


def entrance(w):
    w.b.part('Entrance | carved consoles and flower panels')
    # Keep the original calligraphy clear for x in [-1.72,1.72].
    for s in (-1, 1):
        console(w, s*3.116)
        rosette(w, s*2.298, 7.367, 1.438, .504)
        w.box(s*2.298, 7.731, 1.442, 1.019, .06, .089, LIGHT, 0, .011)
        w.box(s*2.298, 7.012, 1.442, 1.019, .06, .089, LIGHT, 0, .011)
        for k in (-1, 1):
            w.box(s*2.298+k*.48, 7.37, 1.442, .059, .659, .093, LIGHT, 0, .011)
        for y, height, width, d, c in ((3.227, .133, 1.227, 1.113, SHADE),
                                      (3.531, .116, 1.085, .956, STONE),
                                      (6.637, .095, 1.111, .997, STONE),
                                      (6.709, .055, 1.166, 1.101, LIGHT)):
            w.box(s*3.047, y, .894, width, height, d, c, 0, .014)
    for y, h, z, d, width, c in ((6.784, .071, 1.289, .356, 5.135, SHADE),
                                  (6.859, .079, 1.359, .328, 5.696, LIGHT),
                                  (7.854, .064, 1.442, .211, 5.728, LIGHT),
                                  (7.933, .088, 1.711, .175, 7.614, SHADE),
                                  (8.078, .071, 1.725, .233, 7.826, STONE)):
        w.box(0, y, z, width, h, d, c, 0, .012)
    for j in range(-16, 17):
        w.box(j*.166, 7.828, 1.568, .102, .105, .145, STONE)

    w.b.part('Entrance | timber jambs and sloping stair copings')
    for s in (-1, 1):
        for x in (1.402, 2.489):
            w.box(x*s, 4.642, 1.046, .118, 2.891, .257, TIMBER, 16, .013)
            w.box(x*s, 4.652, 1.181, .073, 2.832, .048, 0x754D32, 16, .008)
            for y in (3.351, 5.921):
                w.box(x*s, y, 1.132, .17, .142, .18, TIMBER, 16, .01)
        for x in (5.86, 8.634):
            w.box(s*x, 6.994, .672, 2.174, .075, .442, LIGHT, 0, .009)
            for k in (-1, 1):
                w.box(s*x + k*.895, 5.14, .598, .103, 3.164, .193, CLAY, 5)
        x = s*4.599
        # The top of the first step meets the landing at v=2.68.
        for i in range(6):
            z, y = 2.68+i*1.035, 3.625-i*.5
            # Sections follow the flight and project above the saw-toothed curb.
            verts = [w.pt(x+u, y+t+dy, z+v) for u in (-.236, .236)
                     for v, dy, t in ((0, 0, -.212), (1.031, -.498, -.212),
                                      (1.031, -.498, .102), (0, 0, .102))]
            w.b.solid(verts, [(0, 1, 2, 3), (4, 7, 6, 5), (0, 4, 5, 1),
                              (1, 5, 6, 2), (2, 6, 7, 3), (3, 7, 4, 0)], STONE)
        w.box(x, .438, 8.818, .58, .531, .487, STONE, 0, .021)
        w.box(x, .744, 8.818, .66, .111, .578, LIGHT, 0, .017)
    w.box(0, 6.043, 1.077, 5.068, .099, .292, TIMBER, 16, .012)
    w.box(0, 6.099, 1.181, 5.145, .044, .129, 0x85583B, 16)


def fanlight(w, x, spring, z, radius):
    # The source has radial glazing bars and a brick arch. Add the concentric
    # internal frame and a thin timber reveal, without putting glass over it.
    for r, width, d in ((radius*.573, .047, .071), (radius-.075, .054, .089)):
        verts, faces = [], []
        for i in range(25):
            a = pi*i/24
            for u, v in ((r-width, .025), (r, .025), (r, d+.032), (r-width, d+.032)):
                verts.append(w.pt(x+cos(a)*u, spring+sin(a)*u, z+v))
            if i:
                for j in range(4):
                    p, q = (i-1)*4+j, (i-1)*4+(j+1)%4
                    faces.append((p, p+4, q+4, q))
        w.b.solid(verts, faces+[(0, 1, 2, 3), (99, 98, 97, 96)], 0x553C32, 16)
    w.box(x, spring-.089, z+.122, radius*2+.158, .063, .113, TIMBER, 16)
    w.rod((x, spring, z+.059), (x, spring, z+.166), .119, TIMBER, 16, 16)
    # Pointed heads tuck just behind the outer keystone.
    for s in (-1, 1):
        w.box(x+s*(radius+.193), spring-.152, z+.107, .429, .071, .286, STONE)
    w.box(x, spring+radius+.401, z+.136, .406, .089, .244, LIGHT, 0, .012)


def pediment(w):
    w.b.part('Central bay | brick pediment and raking cornice')
    # A shallow pediment occupies the centre bay only. The existing ridge
    # remains visible behind it and the new outer bed turns into the hip.
    w.relief([(-3.82, 17.075), (3.82, 17.075), (0, 17.946)], .658, 1.326, CLAY, 5)
    for sign in (-1, 1):
        for dy, h, z, c in ((-.103, .08, 1.42, SIENNA), (-.027, .117, 1.503, RED),
                            (.081, .072, 1.564, CLAY), (.147, .059, 1.592, 0x63574C)):
            a = 3.864*sign
            w.relief([(a, 17.077+dy), (0, 17.958+dy),
                      (0, 17.958+dy+h), (a, 17.077+dy+h)], .666, z, c)
        for j in range(1, 12):
            u = j*.309
            w.box(sign*u, 17.805-u*.228, 1.39, .154, .116, .153, CLAY)
    w.box(0, 17.054, 1.287, 7.96, .112, .454, SIENNA)
    w.box(0, 17.126, 1.387, 7.78, .077, .325, RED)
    for sign in (-1, 1):
        for x in (2.76, 8.41):
            u = sign*x
            for y, width, h, z, c in ((8.696, .792, .11, .762, CLAY),
                                      (15.504, .701, .085, .762, SIENNA),
                                      (15.602, .796, .13, .774, RED),
                                      (15.749, .883, .195, .924, CLAY),
                                      (15.876, .974, .08, .955, RED)):
                w.box(u, y, z, width, h, .259, c)
        for x in (2.76, 8.41):
            u = sign*x
            for k in (-1, 1):
                w.box(u+k*.29, 12.142, .78, .084, 6.72, .087, CLAY, 5)


def cornice(w, width, high=False, front=False, wing=False):
    if high:
        # Registered to the pitch of the 51 existing central dentils.
        z = .91 if front else .61
        for y, h, projection, d, c in ((15.982, .199, -.15, .326, CLAY),
                                        (16.121, .092, -.04, .32, RED),
                                        (16.251, .25, -.198, .364, SIENNA),
                                        (16.428, .099, .078, .346, SIENNA),
                                        (16.55, .178, .11, .353, CLAY),
                                        (16.701, .132, .186, .325, RED),
                                        (16.866, .213, .236, .49, CLAY),
                                        (17.006, .096, .312, .464, SIENNA)):
            w.box(0, y, z+projection-d/2, width+.342+projection, h, d, c)
        n = 51 if front else round(width/.444)
        for i in range(n):
            u = (i-(n-1)/2)*(.413 if front else width/n)
            w.box(u, 16.279, z-.073, .24, .261, .242, RED if i % 3 else CLAY)
        return
    # Low reading-room returns have a shallower entablature.
    y = 13.166 if wing else 13.12
    w.box(0, y-.486, .634, width+.152, .116, .292, CLAY)
    w.box(0, y-.321, .425, width+.117, .226, .202, SIENNA)
    for i in range(round(width/.47)):
        u = (i+.5)*width/round(width/.47)-width/2
        w.box(u, y-.301, .674, .214, .211, .347, RED if i % 3 else CLAY)
    w.box(0, y-.177, .803, width+.225, .078, .322, SIENNA)
    w.box(0, y-.061, .879, width+.293, .179, .203, CLAY)
    w.box(0, y+.076, .906, width+.313, .112, .228, RED)
    w.box(0, y+.155, .842, width+.382, .073, .442, SIENNA)


def rain_pipe(w, x, ground, top):
    # Short dog-leg from the gutter to the wall, collars at the floor levels.
    a, c = (x, top-.776, .594), (x, ground+.393, .594)
    w.rod((x, top, .977), (x, top-.354, .977), .092)
    w.rod((x, top-.354, .977), a, .092)
    w.rod(a, c, .092)
    w.rod(c, (x, ground+.218, .835), .099)
    for y in (ground+.53, 3.78, 6.53, 9.32, top-.958):
        w.box(x, y, .489, .287, .071, .289, IRON, 17)
        w.rod((x, y-.053, .594), (x, y+.053, .594), .116)


def build(b):
    w = Wall(b)
    entrance(w)
    pediment(w)
    b.part('Vestibule | upper fanlights and dentils')
    cornice(w, 21.612, high=True, front=True)
    for j in (-1, 0, 1):
        fanlight(w, j*5.53, 13.01, .507, 1.944)

    b.part('Clerestory | return cornice and rear casements')
    for sign in (-1, 1):
        cornice(Wall(b, sign*10.806, -4.715, sign*pi/2), 10.37, high=True)
    back = Wall(b, 0, -9.9, pi)
    cornice(back, 21.612, high=True)
    for i in range(-2, 3):
        x = i*3.76
        for y in (14.608, 15.336):
            back.box(x, y, .332, 1.939, .046, .085, TIMBER, 16)
        for k in (-1, 1):
            back.box(x+k*1.114, 14.945, .206, .152, 2.221, .278, CLAY, 5)
        back.box(x, 15.961, .213, 2.381, .174, .328, RED)
        back.box(x, 13.733, .236, 2.162, .085, .291, SHADE)

    b.part('Reading rooms | arched sash frames and rainwater goods')
    for x, z, a, width, outward in ((-103.795, 50.085, .06094, 19.866, -1),
                                    (-77.775, 72.855, -1.5282, 17.145, 1)):
        wing = Wall.survey(b, x, z, a)
        cornice(wing, width, wing=True)
        rain_pipe(wing, outward*(width/2-.456), .252, 13.374)
        for j in range(-1, 2):
            u = width*j/3
            fanlight(wing, u, 10.039, .443, 1.745)
            for k in (-1, 1):
                wing.box(u+k*1.946, 6.684, .577, .202, 6.038, .115, RED, 5)
                wing.box(u+k*1.946, 3.639, .573, .389, .212, .315, STONE)
                wing.box(u+k*1.071, 2.275, .657, 1.674, .158, .19, STONE)
            for k in (-1, 0, 1):
                wing.box(u+k*1.1633, 6.789, .537, .053, 6.325, .061, TIMBER, 16)
            for y in (5.194, 8.424):
                wing.box(u, y, .534, 3.456, .066, .078, TIMBER, 16)

    b.part('Stacks | rear and side lintels, eaves and water tables')
    # Same endpoints and bay count as stacks() in heritage.js. Door bays
    # are excluded at ground level so the service canopies keep their clearance.
    runs = [(-82.89, 32.11, -115.19, 34.8, 7, False),
            (-65.68, 47.65, -82.89, 32.11, 5, True),
            (-39.05, 46.91, -65.68, 47.65, 5, False),
            (-35.94, 96.56, -39.05, 46.91, 11, False),
            (-60.61, 97.44, -35.94, 96.56, 5, False),
            (-59.55, 119.67, -60.61, 97.44, 5, False),
            (-74.77, 120.38, -59.55, 119.67, 3, True),
            (-76.47, 98.67, -74.77, 120.38, 5, False)]
    for x, z, X, Z, n, hall in runs:
        side = Wall.survey(b, (x+X)/2, (z+Z)/2, -atan2(Z-z, X-x))
        width = hypot(X-x, Z-z)
        cornice(side, width)
        step = width/n
        if width > 18:
            rain_pipe(side, .5*width-.515, .213, 13.316)
        for j in range(n):
            u = step*(j-(n-1)/2)
            if hall:
                fanlight(side, u, 10.048, .412, min(.265*step, 1.63))
            else:
                size = min(2.13, step*.49)
                for y in (4.189, 8.621):
                    for k in (-1, 1):
                        side.box(u+k*(size/2+.123), y+1.54, .428, .155, 3.075, .179, CLAY, 5)
                    side.box(u, y+3.116, .589, size+.455, .063, .155, SIENNA)
                    side.box(u, y+3.397, .544, size+.524, .093, .204, RED)
                    side.box(u, y-.231, .478, size+.164, .115, .307, SHADE)
