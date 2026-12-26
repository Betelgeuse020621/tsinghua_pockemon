"""Joinery and stone returns in the original SecondGate.bin coordinate system."""

from math import cos, sin, pi


def _arch(b, x, spring, start, stop, count, profile, tint):
    """Sweep a moulding through the arch, with a continuous soffit between faces."""
    verts = []
    faces = []
    k = len(profile)
    for j in range(count + 1):
        a = start + (stop - start) * j / count
        verts.extend((x + r * cos(a), spring + r * sin(a), z) for r, z in profile)
        if j:
            for i in range(k):
                m = (j - 1) * k
                v, w = m + i, m + (i + 1) % k
                faces.append((v, v + k, w + k, w))
    faces.append(tuple(range(k)))
    faces.append(tuple(range(k * count, k * (count + 1)))[::-1])
    b.solid(verts, faces, tint)


def build(b):
    # Tint takes sRGB, while the original model stores linear vertex colours.
    ivory, plaster, lip = 0xEFEDE5, 0xE4E1D9, 0xF7F5EE
    stone, light, reveal = 0xBAB7B0, 0xC3BFB5, 0xADAAA3

    # The large key passes right through the arch. Stop both sweeps at its
    # shoulders. The small arches have neither a keystone nor an impost cap.
    b.part('Main arch | recessed intrados and arris')
    for a, z in ((0, pi / 2 - .089), (pi / 2 + .089, pi)):
        _arch(b, 0, 2.808, a, z, 30,
              [(1.149, -.387), (1.172, -.386), (1.172, .386),
               (1.149, .387), (1.133, .379), (1.128, .357),
               (1.128, .321), (1.136, .308), (1.136, -.308),
               (1.128, -.321), (1.128, -.357), (1.133, -.379)], plaster)
        for side in (-1, 1):
            # Cross section of a small half-round bead beside the existing fascia.
            p = [(1.150, .383), (1.201, .383), (1.197, .394),
                 (1.186, .403), (1.169, .403), (1.157, .397)]
            if side < 0:
                p = [(r, -v) for r, v in reversed(p)]
            _arch(b, 0, 2.808, a, z, 30, p, lip)
    for sign in (-1, 1):
        x = sign * 1.269
        # Straight returns below the spring line. Keep the jamb faces plain.
        for side in (-1, 1):
            b.box(sign * 1.153, 1.632, side * .354, .045, 2.128, .054, ivory, bevel=.008)
        b.box(x, .568, 0, .299, .057, .782, light, bevel=.011)
        b.box(x, .521, 0, .322, .042, .799, stone, bevel=.008)
        b.box(x, 2.661, 0, .295, .031, .76, plaster, bevel=.006)

    b.part('Side passages | limewashed brick reveals')
    for sign in (-1, 1):
        x = sign * 3.418
        # Small stepped offsets to catch the light from both courtyards.
        _arch(b, x, 1.586, 0, pi, 28,
              [(.397, -.332), (.425, -.331), (.425, .331), (.397, .332),
               (.391, .32), (.391, -.32)], ivory)
        for dx in (-.406, .406):
            b.box(x + dx, 1.066, 0, .03, 1.041, .658, ivory, bevel=.005)
        for side in (-1, 1):
            b.box(x, 2.614, side * .329, 1.221, .035, .048, ivory, bevel=.006)
        # Recessed band under each scroll, returned round the outside end.
        b.box(sign * 4.338, 2.669, 0, .728, .042, .868, plaster, bevel=.008)
        b.box(sign * 4.338, 2.894, 0, .797, .036, .907, lip, bevel=.008)
        b.box(sign * 4.338, .424, 0, .912, .052, .964, stone, bevel=.012)
        b.box(sign * 4.338, .108, 0, .925, .106, .994, reveal, bevel=.013)

    b.part('Granite | panel rebates and returned base mouldings')
    for sign in (-1, 1):
        x = sign * 2.1112
        # Plinth spans the detached front pair and the two rear pilasters.
        b.box(x, .111, .156, 1.234, .113, 1.748, reveal, bevel=.016)
        b.box(x, .416, .156, 1.202, .054, 1.707, stone, bevel=.009)
        b.box(x, 1.36, .156, 1.207, .042, 1.725, light, bevel=.009)
        b.box(x, 1.39, .156, 1.24, .033, 1.738, stone, bevel=.007)
        for side, depth in ((1, 1.0), (-1, -.684)):
            # Retain the deep rebate of the front die. The back face,
            # immediately below the pilasters, has only a shallow margin.
            for k in (-1, 1):
                b.box(x + k * .429, .872, depth, .037, .704, .064, light, bevel=.008)
                b.box(x, .872 + k * .335, depth, .823, .034, .061, light, bevel=.007)
            for k in (-1, 1):
                b.box(x + k * .393, .872, depth - side * .019, .034, .642, .036, stone, bevel=.006)
                b.box(x, .872 + k * .307, depth - side * .019, .755, .026, .036, stone, bevel=.005)

    b.part('Courtyard | paired Tuscan pilaster bases')
    for x in (-2.3894, -1.833, 1.833, 2.3894):
        for y, w, h, d, c in ((1.436, .509, .062, .278, plaster),
                               (1.491, .474, .052, .259, lip),
                               (1.531, .438, .034, .244, ivory),
                               (4.112, .44, .029, .243, ivory)):
            b.box(x, y, -.55, w, h, d, c, bevel=.008)

    b.part('Attic | outer fillet and flagstaff fittings')
    # Leave all three original stone tablets and the seals unobstructed.
    for side in (-1, 1):
        for k in (-1, 1):
            b.box(k * 1.244, 4.823, side * .389, .037, .516, .045, ivory, bevel=.006)
            b.box(0, 4.823 + k * .24, side * .389, 2.454, .036, .046, ivory, bevel=.006)
    metal = 0x4E4A43
    for y, r, h in ((6.774, .106, .06), (6.849, .071, .09), (9.521, .06, .029)):
        b.rod((0, y - h / 2, 0), (0, y + h / 2, 0), r, metal, 17, 16)
    b.rod((0, 9.492, 0), (.088, 9.492, 0), .014, metal, 17)
    b.rod((.088, 9.492, 0), (.081, 6.836, 0), .005, 0x8C887D, 17, 6)
    b.rod((.079, 6.837, 0), (0, 6.837, 0), .013, metal, 17)
