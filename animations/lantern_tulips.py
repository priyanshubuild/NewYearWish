from __future__ import annotations

import math
import os
from pathlib import Path

import numpy as np
import pygame


WIDTH, HEIGHT = 1080, 1920
BACKGROUND = (0, 0, 0)
SEED = 23
VIEW_WIDTH = 1.0

FRAME_WIDTH = 740.0
CAMERA_CENTER = (467.0, 486.0)
DENSITY = 1.35

CHAR_SIZE = 6.75
LINE_HEIGHT = 0.90
BOLD = True
CELL_SAMPLES = (3, 5)
CELL_FILL = 0.62
BRIGHTNESS = 1.42
VIVID = 1.18
SHARPNESS = 0.80
GLOW_TINT = 0.25
EDGE_CONTRAST, EDGE_SHARE = 0.07, 0.26
EDGE_FILL = 0.35
EDGE_LIGHT = 1.12
DARKEST_LETTER = 0.030
LIGHT_RANGE = 2.5
FONT_NAMES = "consolas,jetbrainsmono,couriernew,dejavusansmono,menlo,monospace"
HUD_SIZE, HUD_MARGIN = 26, 56
USERNAME = "diamondart.dev"
HUD_COLOR = (225, 225, 230)
HUD_DIM = (136, 122, 100)

KNOT = (361.0, 564.0, 0.0)
PINK, IVORY, MAGENTA, WINE = range(4)
TULIPS = (
    ((462, 300, 150), 140, (0.10, -0.86, 0.50), MAGENTA, -0.028),
    ((348, 338, 146), 137, (-0.22, -0.66, 0.72), IVORY, 0.308),
    ((441, 420, 158), 135, (0.34, -0.52, 0.78), IVORY, 0.172),
    ((517, 484, 128), 137, (0.62, -0.42, 0.66), PINK, 0.188),
    ((405, 238, 92), 142, (0.04, -0.93, 0.36), IVORY, 0.152),
    ((538, 262, 98), 140, (0.40, -0.80, 0.44), PINK, 0.168),
    ((585, 399, 92), 133, (0.80, -0.38, 0.46), IVORY, 0.14),
    ((636, 308, 82), 137, (0.78, -0.50, 0.38), IVORY, 0.196),
    ((357, 162, 44), 148, (-0.10, -0.96, 0.26), IVORY, 0.24),
    ((260, 272, 52), 144, (-0.46, -0.82, 0.34), PINK, 0.132),
    ((266, 190, 6), 126, (-0.50, -0.82, 0.24), PINK, 0.184),
    ((509, 177, 34), 133, (0.20, -0.94, 0.28), PINK, 0.16),
    ((456, 143, 2), 122, (0.04, -0.98, 0.20), PINK, 0.168),
    ((574, 152, 0), 113, (0.34, -0.91, 0.22), IVORY, 0.168),
    ((612, 218, 66), 133, (0.66, -0.64, 0.40), MAGENTA, 0.064),
    ((680, 228, 10), 120, (0.70, -0.68, 0.20), PINK, 0.172),
    ((688, 342, 28), 129, (0.90, -0.34, 0.28), PINK, 0.16),
    ((637, 465, 56), 129, (0.92, -0.06, 0.38), PINK, 0.112),
    ((538, 566, 60), 118, (0.86, 0.22, 0.46), WINE, 0.008),
    ((618, 580, 40), 133, (0.78, 0.50, 0.38), PINK, 0.2),
    ((312, 128, -22), 118, (-0.28, -0.94, 0.20), IVORY, 0.14),
)
LAMPS = (1.06, 0.933, 1.082, 0.921, 0.908, 1.095, 0.999, 1.038, 0.991, 0.912, 0.961, 1.007, 1.094, 0.947, 0.965, 0.9, 0.995, 1.062,
         0.921, 0.988, 1.003)  # her lalenin içindeki fenerin parlaklığı
TULIP_WIDTH, PETAL_SPREAD, INNER_REACH = 0.375, 1.06, 0.87
PETAL_TIP, PETAL_OVERLAP, PETAL_PLEAT, PETAL_WAVE = (2.0, 0.80), 0.085, 0.075, 0.045
CLOSED_TIP, OPEN_TIP = 0.22, 1.22
PETAL_VEINS, VEIN_DEPTH = 31, 0.17
PETAL_COLORS = {
    PINK: ((250, 208, 164), (226, 106, 108), (255, 198, 184)),
    IVORY: ((210, 194, 136), (250, 226, 200), (255, 250, 240)),
    MAGENTA: ((214, 120, 116), (176, 24, 74), (246, 112, 142)),
    WINE: ((120, 50, 40), (124, 18, 34), (190, 58, 66)),
}
GRID = (15, 13)
PISTIL_COLOR, ANTHER_COLOR = (206, 214, 122), (92, 58, 40)

SPIKES = (
    ((452, 300, 40), (462, 190, 78), (474, 86, 96), 15.0),
    ((345, 300, 60), (306, 246, 112), (268, 206, 122), 14.5),
    ((470, 400, 150), (566, 356, 172), (656, 342, 160), 16.0),
    ((600, 440, 40), (700, 412, 60), (780, 436, 60), 13.5),
    ((560, 520, 10), (670, 530, 20), (728, 562, 20), 11.0),
    ((560, 250, 0), (640, 180, 0), (690, 128, 0), 11.0),
)
SPIKE_BEADS, BEAD_SIZE = 120, 0.46
SPIKE_COLOR, SPIKE_TIP = (84, 118, 44), (206, 212, 124)
LEAVES = (
    ((372, 548, 8), (470, 500, 44), (600, 500, 52), (704, 536, 40), 27.0),
    ((352, 545, 4), (318, 470, 40), (292, 420, 50), (246, 378, 30), 19.0),
    ((362, 540, 20), (376, 480, 70), (366, 420, 90), (330, 380, 90), 21.0),
    ((372, 545, 14), (420, 500, 60), (470, 470, 80), (500, 420, 60), 22.0),
    ((400, 520, 0), (560, 330, -20), (650, 190, -20), (700, 150, -20), 20.0),
)
LEAF_COLOR, LEAF_EDGE = (44, 74, 30), (92, 122, 54)
STEM_RADIUS = 4.3
STEM_LENGTH, FOOT_WAY, FOOT_SPREAD = (190.0, 236.0), (-0.42, 0.91), 0.34
STEM_COLOR, CUT_COLOR = (70, 98, 42), (150, 164, 100)

LEFT_BOW = (((350, 551), (346, 562), (348, 574)), ((313, 509), (300, 538), (304, 566)),
             ((281, 479), (262, 519), (270, 560)), ((255, 475), (239, 509), (253, 551)))
LEFT_BACK = (((350, 554), (347, 563), (350, 572)), ((316, 530), (300, 556), (306, 582)),
             ((284, 522), (264, 560), (276, 594)), ((258, 526), (247, 556), (256, 584)))
RIGHT_BOW = (((372, 549), (376, 562), (372, 576)), ((414, 539), (422, 564), (416, 589)),
              ((462, 537), (475, 568), (464, 602)), ((498, 547), (509, 574), (490, 604)))
LEFT_TAIL = ((354, 570, 8), (316, 622, 15), (262, 672, 19), (206, 704, 17), (170, 734, 12), (154, 766, 2))
RIGHT_TAIL = ((370, 570, 8), (432, 598, 20), (492, 646, 25), (506, 706, 20), (474, 760, 15), (492, 812, 21), (558, 878, 3))
KNOT_SIZE, KNOT_DEPTH = (17.0, 20.0, 14.0), 50.0
ORGANZA_COLOR, KNOT_COLOR = (206, 172, 156), (190, 140, 122)
ORGANZA_ALPHA, HEM_ALPHA, ORGANZA_FOLD = 0.32, 0.80, 4.2
ORGANZA_SHINE, ORGANZA_COOL = 0.85, 0.22
GLINT_PLACE, GLINT_WIDTH, GLINT_LIGHT = 0.378, 0.085, 1.5  # kurdeledeki parlak bant
SHEET_FOLDS = ((4.80, 4.58, 0.18, 3.36), (0.12, 4.07, 3.93, 5.42), (1.91, 3.51, 1.61, 4.20), (0.50, 2.42, 0.47, 6.26), (5.31, 5.76, 4.66, 3.07))

LAMP_LIGHT, LAMP_SHADE, LAMP_DIM = 1.30, 0.60, 0.66
LAMP_COLOR = (255, 150, 84)

LIGHT = (-0.62, -0.54, 0.57)
KEY_LIGHT, DIFFUSE_WRAP = 1.42, 0.04
KEY_COLOR = (255, 230, 204)
FILL_DIRECTION, FILL_LIGHT, FILL_COLOR = (0.85, -0.10, 0.50), 0.20, (255, 170, 150)
AMBIENT, AMBIENT_COLOR = 0.13, (255, 204, 184)
THIN_LIGHT = 0.26
SHADOW_STEPS = (3, 6, 10, 15, 21, 28, 37, 48, 62)
SHADOW_BIAS, SHADOW_SOFT, SHADOW_THICK = 1.0, 3.6, 90.0
SHADOW_LIGHT = 0.24
NOOK_RADIUS, NOOK_DEPTH, NOOK_DARK = 8.0, 34.0, 0.74

# Çiçeklerin, başakların ve kurdelenin duruş kaymaları (x, y)
TULIP_BENDS = ((-3.1, -1.0), (-4.4, -1.1), (-4.7, -0.7), (-4.7, -0.9), (-4.3, -1.1), (-4.6, -1.0), (-4.3, -1.1),
               (-4.5, -1.1), (-3.7, -1.1), (-2.4, -0.7), (-4.2, -1.2), (-3.9, -1.1), (-4.7, -0.7), (-4.5, -1.1),
               (-4.6, -1.1), (-4.6, -1.1), (-3.3, -1.0), (-3.7, -1.1), (-4.7, -1.0), (-3.3, -1.0), (-3.7, -1.1))
SPIKE_BENDS = ((-3.8, -1.2), (-0.8, 0.3), (-5.4, -1.5), (-3.5, -1.1), (-5.4, -1.5), (-5.5, -1.5))
RIBBON_BENDS = (((255, 515), (-2.0, -0.6)), ((480, 575), (-2.4, -0.4)), ((330, 660), (-1.3, -0.2)), ((290, 750), (-0.6, -0.2)),
                ((206, 704), (-2.6, -0.5)), ((160, 750), (3.3, 3.2)), ((500, 700), (-0.6, 0.6)), ((530, 850), (3.1, 3.2)))
BEND_REACH = 80.0
STARS, STAR_LIGHT, STAR_SIZE = 210, (0.35, 2.4), (0.8, 2.3)
STAR_COLORS = ((255, 238, 214), (255, 196, 146), (255, 214, 206))
DUST, DUST_LIGHT, DUST_HEIGHT = 46, 0.9, (-20.0, 110.0)
DUST_COLOR = (255, 204, 126)
DRIFTERS = (  # havadaki yapraklar: yer, boy, eğim açıları, renk
    ((770.9, 913.5), 28.5, (3.80, 3.25, 4.21), PINK),
    ((630.7, 1033.3), 29.2, (4.56, 1.41, 0.64), PINK),
    ((165.5, 29.9), 34.7, (3.47, 2.14, 4.83), PINK),
    ((568.6, 218.2), 25.3, (4.81, 4.55, 1.42), PINK),
    ((286.7, 421.1), 27.1, (1.32, 0.15, 0.77), IVORY),
    ((384.0, 594.0), 30.9, (2.98, 4.62, 0.70), PINK),
    ((215.5, 724.7), 32.3, (1.87, 6.10, 5.66), PINK),
)
DRIFT_LIGHT = 0.90
SPARKLES = (  # yıldız parıltıları: x, y, boy, parlaklık
    (386.2, 289.7, 26.7, 0.47), (477.5, 448.3, 15.9, 0.93), (349.1, 262.7, 33.6, 0.66), (494.3, 734.5, 18.7, 0.73),
    (483.9, 822.2, 34.8, 0.34), (634.6, 309.1, 32.1, 0.78), (511.9, 531.8, 20.2, 0.04), (240.6, 690.6, 23.6, 0.93),
    (463.8, 348.8, 17.2, 0.88), (500.6, 420.0, 14.0, 0.22), (637.9, 421.6, 32.6, 0.03), (493.4, 658.1, 16.2, 0.38),
    (223.7, 298.8, 14.8, 0.06), (556.8, 183.3, 20.3, 0.20), (630.1, 229.8, 26.0, 0.08), (494.4, 526.6, 15.7, 0.63),
    (305.7, 639.8, 35.1, 0.19), (498.8, 336.4, 21.9, 0.03), (469.6, 581.6, 16.2, 0.03),
)
SPARKLE_WIDTH = 1.15
SPARKLE_LIGHT = 3.0
SPARKLE_COLOR = (255, 236, 204)

BLOOM_SCALE = 4
BLOOM_RADII = (2, 6, 18)
BLOOM_GAINS = (0.18, 0.14, 0.12)
BLOOM_THRESHOLD = 0.45
BLOOM_CEILING = 1.0
BLOOM_TINT = (1.0, 0.76, 0.56)

NONE_M, PETAL_M, POLLEN_M, STEM_M, SPIKE_M, ORGANZA_M, DUST_M, SPARK_M = range(8)
WORDS = {
    PETAL_M: "tulip",
    POLLEN_M: "pollen",
    STEM_M: "stem",
    SPIKE_M: "veronica",
    ORGANZA_M: "organza",
    DUST_M: "\u00b7*",
    SPARK_M: "*+\u00b7",
}
EDGE_CHARS = "/\\|_-=()[]<>^v~'`\",.:;+*LJTYV7rjilcoxzbdpq"
LUMA = np.array([0.30, 0.59, 0.11], np.float32)
NORMAL, ALBEDO = slice(0, 3), slice(3, 6)
GLOSS, GLOW, DEPTH, NOOK, THIN, LAMP = 6, 7, 8, 9, 10, 11
CHANNELS = 12
FAR = -190.0
TAU = 2 * math.pi


def tone(color) -> np.ndarray:
    return np.array(color, np.float32) / 255.0


def smoothstep(low, high, value):
    t = np.clip((value - low) / (high - low), 0.0, 1.0)
    return t * t * (3.0 - 2.0 * t)


def mix(first, second, amount) -> np.ndarray:
    return first + (second - first) * np.asarray(amount, np.float32)[..., None]


def unit(vector) -> np.ndarray:
    vector = np.asarray(vector, np.float32)
    return vector / np.maximum(np.linalg.norm(vector, axis=-1, keepdims=True), 1e-6)


def spline(points, t: np.ndarray) -> np.ndarray:
    points = np.asarray(points, np.float32)
    padded = np.concatenate([2 * points[:1] - points[1:2], points, 2 * points[-1:] - points[-2:-1]])
    place = np.clip(t, 0.0, 1.0) * (len(points) - 1)
    index = np.minimum(place.astype(np.int64), len(points) - 2)
    f = (place - index).astype(np.float32).reshape(-1, *[1] * (points.ndim - 1))
    a, b, c, d = (padded[index + k] for k in range(4))
    return 0.5 * (2 * b + (c - a) * f + (2 * a - 5 * b + 4 * c - d) * f ** 2 + (3 * b - a - 3 * c + d) * f ** 3)


def patch(rows, u: np.ndarray, v: np.ndarray) -> np.ndarray:
    return spline(np.stack([spline(row, 0.5 + 0.5 * v) for row in rows]), u)


def box_blur(image: np.ndarray, radius: int, axis: int) -> np.ndarray:
    pad = [(0, 0)] * image.ndim
    pad[axis] = (radius + 1, radius)
    total = np.cumsum(np.pad(image, pad), axis=axis, dtype=np.float32)
    size, width = image.shape[axis], 2 * radius + 1
    high = np.take(total, np.arange(width, width + size), axis=axis)
    return ((high - np.take(total, np.arange(size), axis=axis)) / width).astype(np.float32)


def soft_blur(image: np.ndarray, radius: int) -> np.ndarray:
    for _ in range(3):
        image = box_blur(box_blur(image, radius, 0), radius, 1)
    return image


def surface_normals(place: np.ndarray) -> np.ndarray:
    down, across = np.gradient(place, axis=-3), np.gradient(place, axis=-2)
    normal = np.cross(down, across)
    normal[..., -1, :, :] = normal[..., -2, :, :]
    normal = unit(normal)
    return normal * np.where(normal[..., 2:] < 0, -1, 1)


def turning(angles: np.ndarray) -> np.ndarray:
    (cx, cy, cz), (sx, sy, sz) = np.cos(angles).T, np.sin(angles).T
    zero, one = np.zeros_like(cx), np.ones_like(cx)
    tilt = np.stack([one, zero, zero, zero, cx, -sx, zero, sx, cx], -1).reshape(-1, 3, 3)
    roll = np.stack([cy, zero, sy, zero, one, zero, -sy, zero, cy], -1).reshape(-1, 3, 3)
    spin = np.stack([cz, -sz, zero, sz, cz, zero, zero, zero, one], -1).reshape(-1, 3, 3)
    return (tilt @ roll @ spin).astype(np.float32)


def stretch(count: int, fine: int) -> np.ndarray:
    place = np.linspace(0, count - 1, fine)
    low = np.minimum(place.astype(np.int64), count - 2)
    table = np.zeros((fine, count), np.float32)
    table[np.arange(fine), low] = 1 - (place - low)
    table[np.arange(fine), low + 1] = place - low
    return table


def band_rows(line) -> list:
    line = np.array(line, np.float32)
    along = unit(np.gradient(line[:, :2], axis=0))
    side = np.stack([along[:, 1], -along[:, 0]], -1) * line[:, 2:]
    return [np.stack([place - out, place, place + out]) for place, out in zip(line[:, :2], side)]


SHEETS = ((LEFT_BACK, 20, -10, True), (band_rows(LEFT_TAIL), 30, 8, False), (band_rows(RIGHT_TAIL), 34, 8, False),
          (LEFT_BOW, 44, 20, True), (RIGHT_BOW, 44, 20, True))


def settle(place: np.ndarray, scene: Scene) -> tuple[np.ndarray, np.ndarray]:
    spot = np.floor(place[:, :2] * scene.k + scene.shift).astype(np.int32)
    inside = np.flatnonzero((spot[:, 0] >= 0) & (spot[:, 1] >= 0) & (spot[:, 0] < scene.width) & (spot[:, 1] < scene.height))
    depth = ((place[inside, 2] + 400) * 60).clip(0, 65535).astype(np.uint16)
    order = inside[np.argsort(depth, kind="stable")]
    pixel = spot[order, 1].astype(np.int64) * scene.width + spot[order, 0]
    scene.owner[pixel] = order
    pixel = pixel[scene.owner[pixel] == order]
    return pixel, scene.owner[pixel]


class Cloud:
    def __init__(self):
        self.places, self.traits, self.kinds = [], [], []

    def add(self, place, normal, color, kind: int, gloss=0.0, glow=0.0, nook=1.0, thin=0.0) -> None:
        shape = place.shape[:-1]
        traits = np.zeros((*shape, CHANNELS), np.float32)
        traits[..., NORMAL], traits[..., ALBEDO] = normal, color
        for channel, value in ((GLOSS, gloss), (GLOW, glow), (DEPTH, place[..., 2]), (NOOK, nook), (THIN, thin)):
            traits[..., channel] = value
        self.places.append(place.reshape(-1, 3))
        self.traits.append(traits.reshape(-1, CHANNELS))
        self.kinds.append(np.full(math.prod(shape), kind, np.uint8))

    def flatten(self, scene: Scene) -> tuple[np.ndarray, np.ndarray, np.ndarray]:
        place, traits, kinds = (np.concatenate(part) for part in (self.places, self.traits, self.kinds))
        pixel, owner = settle(place, scene)
        return pixel, traits[owner], kinds[owner]


def add_tube(cloud: Cloud, line: np.ndarray, radius: np.ndarray, color: np.ndarray, density: float, rng: np.random.Generator) -> None:
    v = np.linspace(-1, 1, math.ceil(2 * float(radius.max()) * density) + 2, dtype=np.float32)
    along = unit(np.gradient(line, axis=0))
    side = unit(np.cross(along, np.array([0, 0, 1], np.float32)))
    front = np.cross(side, along)
    front = front * np.where(front[:, 2:] < 0, -1, 1)
    normal = side[:, None] * v[None, :, None] + front[:, None] * np.sqrt(1 - v ** 2)[None, :, None]
    grain = 1 + 0.16 * np.interp(v, np.linspace(-1, 1, 7), rng.uniform(-1, 1, 7))
    cloud.add(line[:, None] + normal * radius[:, None, None], normal, color[:, None] * grain[None, :, None], STEM_M, gloss=0.22)


def add_beads(cloud: Cloud, centers: np.ndarray, radii: np.ndarray, colors: np.ndarray, kind: int, density: float) -> None:
    side = np.linspace(-1, 1, math.ceil(2 * float(radii.max()) * density) + 2, dtype=np.float32)
    x, y = (axis.ravel() for axis in np.meshgrid(side, side))
    inside = x ** 2 + y ** 2 <= 1
    ball = np.stack([x, y, np.sqrt(np.clip(1 - x ** 2 - y ** 2, 0, 1))], -1)[inside]
    shade = 0.55 + 0.45 * ball[:, 2]
    cloud.add((centers[:, None] + ball[None] * radii[:, None, None]).astype(np.float32), ball[None], colors[:, None] * shade[None, :, None],
              kind, gloss=0.25, nook=shade[None], thin=0.35)


class Tulip:
    def __init__(self, size: float, sort: int, rng: np.random.Generator, density: float):
        self.size = size
        self.turn = np.array([0, 1, 2, 0.5, 1.5, 2.5], np.float32) * TAU / 3 + rng.normal(0, 0.09, 6) + rng.uniform(-0.45, 0.45)
        self.reach = np.where(np.arange(6) < 3, 1.0, INNER_REACH) * rng.uniform(0.97, 1.03, 6)
        self.length = np.where(np.arange(6) < 3, 0.96, 1.0) * rng.uniform(0.95, 1.05, 6)
        self.lean, self.wave = rng.normal(0, 0.05, 6), rng.uniform(0, TAU, 6)
        self.fine = (math.ceil(1.12 * size * density) + 4, math.ceil(2.1 * PETAL_SPREAD * TULIP_WIDTH * size * density) + 4)
        self.down, self.across = (stretch(count, steps) for count, steps in zip(GRID, self.fine))
        self.pick = [np.linspace(0, count - 1, steps, dtype=np.float32) for count, steps in zip(GRID, self.fine)]
        self._paint(sort, rng)
        self._seed_heart(rng, density)

    def _paint(self, sort: int, rng: np.random.Generator) -> None:
        u = np.linspace(0, 1, self.fine[0], dtype=np.float32)[None, :, None]
        v = np.linspace(-1, 1, self.fine[1], dtype=np.float32)[None, None]
        base, body, edge = (tone(color) for color in PETAL_COLORS[sort])
        veins = rng.uniform(-1, 1, (6, 1, PETAL_VEINS)).astype(np.float32) @ stretch(PETAL_VEINS, self.fine[1]).T
        broad = rng.uniform(-1, 1, (6, 1, 7)).astype(np.float32) @ stretch(7, self.fine[1]).T
        rib = np.exp(-(v / 0.05) ** 2) * (1 - smoothstep(0.55, 0.95, u))
        rim = np.clip(smoothstep(0.62, 1.0, np.abs(v)) * 0.55 + 0.55 * smoothstep(0.90, 0.98, np.abs(v)) + smoothstep(0.70, 1.0, u) * 0.60 + 0.16 * broad, 0, 1)
        color = mix(body, edge, np.broadcast_to(rim, (6, *self.fine)))
        color = mix(color, base, np.broadcast_to(0.85 * (1 - smoothstep(0.03, 0.30, u + 0.05 * veins)), color.shape[:3]))
        shade = (1 + VEIN_DEPTH * veins * (1 - 0.35 * u) - 0.16 * rib) * rng.uniform(0.92, 1.04, (6, 1, 1))
        self.color = (color * shade[..., None]).reshape(-1, 3).astype(np.float32)

    def _seed_heart(self, rng: np.random.Generator, density: float) -> None:
        turn = np.arange(6) * TAU / 6 + rng.uniform(0, 1)
        ring = np.stack([0.11 * np.cos(turn), 0.11 * np.sin(turn), np.full(6, 0.40)], -1)
        column = np.stack([np.zeros(9), np.zeros(9), np.linspace(0.12, 0.46, 9)], -1)
        self.heart = (np.concatenate([np.repeat(ring, 3, axis=0) + np.tile([[0, 0, -0.05], [0, 0, 0], [0, 0, 0.05]], (6, 1)), column]) * self.size).astype(np.float32)
        self.heart_size = np.concatenate([np.full(18, 0.030), np.full(8, 0.040), [0.055]]) * self.size
        self.heart_color = np.concatenate([np.tile(tone(ANTHER_COLOR), (18, 1)), np.tile(tone(PISTIL_COLOR), (9, 1))])
        self.density = density

    def _shape(self, opened: float) -> np.ndarray:
        u, v = np.linspace(0, 1, GRID[0], dtype=np.float32)[None, :, None], np.linspace(-1, 1, GRID[1], dtype=np.float32)[None, None]
        turn, reach, length, lean, wave = (part[:, None, None] for part in (self.turn, self.reach, self.length, self.lean, self.wave))
        cup = np.sqrt(np.clip(1 - (1 - np.clip(u / 0.44, 0, 1)) ** 2.3, 0, 1))
        tip = np.clip(CLOSED_TIP + (OPEN_TIP - CLOSED_TIP) * opened + lean, 0.12, 1.4)
        rise = np.clip((u - 0.36) / 0.64, 0, 1)
        radius = cup * (1 + (tip - 1) * rise ** 1.7)
        wide = PETAL_SPREAD * np.clip(1 - np.clip((u - 0.38) / 0.62, 0, 1) ** PETAL_TIP[0], 0, 1) ** PETAL_TIP[1]
        wide = wide / np.maximum(0.70 + 0.30 * radius, 0.5)
        edge = v ** 2
        radius = radius * (1 + PETAL_OVERLAP * v + PETAL_PLEAT * np.cos(math.pi * v) + PETAL_WAVE * edge * np.sin(4.5 * u + wave) * (0.4 + u))
        radius = radius + 0.10 * edge * rise * (0.4 + opened) - 0.030 * np.exp(-(v / 0.16) ** 2) * rise
        angle = turn + wide * v
        out = TULIP_WIDTH * reach * radius
        height = length * (u + 0.035 * np.sin(math.pi * u)) * (1 - 0.10 * opened * rise) - 0.03 * edge * u
        return np.stack([out * np.cos(angle), out * np.sin(angle), height * np.ones_like(angle)], -1).astype(np.float32) * self.size

    def build(self, scene: Scene, base: np.ndarray, axis: np.ndarray, opened: float):
        side = unit(np.cross(np.array([0.0, 1.0, 0.02], np.float32), axis))
        basis = np.stack([side, np.cross(axis, side), axis]).astype(np.float32)
        spot = (self._shape(opened) @ basis + base).astype(np.float32)
        normal = unit(np.cross(np.gradient(spot, axis=1), np.gradient(spot, axis=2)))
        normal[:, 0], normal[:, -1] = normal[:, 1], normal[:, -2]
        outward = np.sign((normal * (spot - base - np.einsum("...i,i->...", spot - base, axis)[..., None] * axis)).sum(axis=(1, 2, 3)))
        normal = normal * outward[:, None, None, None]
        fine = np.matmul(np.matmul(self.down, spot.transpose(0, 3, 1, 2)), self.across.T)
        pixel, owner = settle(fine.transpose(0, 2, 3, 1).reshape(-1, 3), scene)
        petal, rest = np.divmod(owner, self.fine[0] * self.fine[1])
        row, col = np.divmod(rest, self.fine[1])
        x, y = self.pick[0][row], self.pick[1][col]
        i, j = np.minimum(x.astype(np.int64), GRID[0] - 2), np.minimum(y.astype(np.int64), GRID[1] - 2)
        fx, fy = (x - i)[:, None], (y - j)[:, None]
        facing = (normal[petal, i, j] * (1 - fy) + normal[petal, i, j + 1] * fy) * (1 - fx)
        facing += (normal[petal, i + 1, j] * (1 - fy) + normal[petal, i + 1, j + 1] * fy) * fx
        facing = unit(facing)
        inner = facing[:, 2] < 0
        u, v = row / (self.fine[0] - 1), 2 * col / (self.fine[1] - 1) - 1
        traits = np.zeros((len(owner), CHANNELS), np.float32)
        traits[:, NORMAL] = facing * np.where(inner, -1, 1)[:, None]
        traits[:, ALBEDO] = self.color[owner]
        traits[:, GLOSS] = 0.16
        traits[:, DEPTH] = fine.transpose(0, 2, 3, 1).reshape(-1, 3)[owner, 2]
        traits[:, NOOK] = np.where(inner, 0.30 + 0.55 * u, 0.62 + 0.38 * smoothstep(0, 0.35, u))
        traits[:, THIN] = 1.0
        core = np.exp(-((u - 0.40) / 0.36) ** 2) * (0.50 + 0.50 * np.abs(facing[:, 2])) * (1 - 0.55 * smoothstep(0.45, 1.0, np.abs(v)))
        traits[:, LAMP] = np.where(inner, 0.95 - 0.35 * u, core)
        parts = [(pixel, traits, np.full(len(pixel), PETAL_M, np.uint8))]
        if axis[2] > 0.42:
            cloud = Cloud()
            add_beads(cloud, self.heart @ basis + base, self.heart_size, self.heart_color, POLLEN_M, self.density)
            pixel, traits, kind = cloud.flatten(scene)
            traits[:, NOOK] *= 0.7
            traits[:, LAMP] = 1.2
            parts.append((pixel, traits, kind))
        return parts


class Scene:
    def __init__(self, width: int, height: int):
        self.width, self.height = width, height
        self.k = width / (FRAME_WIDTH * VIEW_WIDTH)
        self.shift = np.array([width / 2, height / 2], np.float32) - np.array(CAMERA_CENTER, np.float32) * self.k
        self.density = self.k * DENSITY
        self.owner = np.zeros(width * height, np.int64)
        self.light = unit(LIGHT)
        self._plant(np.random.default_rng((SEED, 1)))
        self._build_bend()
        self._build_sky(np.random.default_rng((SEED, 4)))

    def _plant(self, rng: np.random.Generator) -> None:
        middle = np.array([tulip[0] for tulip in TULIPS], np.float32)
        size = np.array([tulip[1] for tulip in TULIPS], np.float32)
        self.axis = unit([tulip[2] for tulip in TULIPS])
        self.base = middle - 0.5 * size[:, None] * self.axis
        self.tulips = [Tulip(tulip[1], tulip[3], np.random.default_rng((SEED, 100 + i)), self.density) for i, tulip in enumerate(TULIPS)]
        self.course = math.atan2(*(middle[0, :2] - KNOT[:2])[::-1])
        self.items = []
        for i in range(len(TULIPS)):
            self.items.append(self._stem(self.base[i], self.axis[i], np.random.default_rng((SEED, 300 + i))))
        for i, spike in enumerate(SPIKES):
            self.items.append(self._spike(spike, np.random.default_rng((SEED, 400 + i))))
        for i, leaf in enumerate(LEAVES):
            self.items.append(self._leaf(leaf, np.random.default_rng((SEED, 500 + i))))

    def _stem(self, head: np.ndarray, axis: np.ndarray, rng: np.random.Generator) -> Cloud:
        knot = np.array(KNOT, np.float32)
        away = head - knot
        tie = knot + np.array([np.clip(0.055 * away[0], -13, 13), rng.uniform(-6, 6), rng.uniform(-9, 9)], np.float32)
        lean = math.atan2(away[1], away[0]) - self.course
        lean = -FOOT_SPREAD * ((lean + math.pi) % TAU - math.pi) + rng.normal(0, 0.10)
        way = np.array([FOOT_WAY[0] * math.cos(lean) + FOOT_WAY[1] * math.sin(lean), FOOT_WAY[1] * math.cos(lean) - FOOT_WAY[0] * math.sin(lean), 0])
        base = tie + way * rng.uniform(*STEM_LENGTH) + (0, 0, rng.uniform(-14, 14))
        neck = head - 0.30 * np.linalg.norm(away) * unit(0.55 * axis + 0.65 * unit(away))
        t = np.linspace(0, 1, math.ceil(820 * self.density), dtype=np.float32)
        line = spline(np.stack([base, 0.5 * (base + tie), tie, 0.5 * (tie + neck) + (0, 4, 0), neck, head + 3 * axis]), t)
        color = mix(tone(CUT_COLOR), tone(STEM_COLOR), smoothstep(0.0, 0.03, t)) * rng.uniform(0.55, 1.05)
        cloud = Cloud()
        add_tube(cloud, line, STEM_RADIUS * (1.1 - 0.2 * t), color, self.density, rng)
        return cloud

    def _spike(self, spike, rng: np.random.Generator) -> Cloud:
        first, middle, last, girth = spike
        cloud = Cloud()
        root = np.array(KNOT, np.float32)
        t = np.linspace(0, 1, math.ceil(600 * self.density), dtype=np.float32)
        stem = spline(np.stack([root, 0.5 * (root + first) + (0, 0, -10), first, middle, last]), t)
        add_tube(cloud, stem, np.full(len(t), 2.4), np.tile(tone(STEM_COLOR) * 0.8, (len(t), 1)), self.density, rng)
        s = np.sqrt(np.linspace(0, 1, SPIKE_BEADS)) * 0.35 + np.linspace(0, 1, SPIKE_BEADS) * 0.65
        line = spline(np.stack([first, middle, last]), s)
        along = unit(np.gradient(line, axis=0))
        side = unit(np.cross(along, (0, 0, 1)))
        turn = np.arange(SPIKE_BEADS) * 2.39996
        taper = girth * (1 - 0.80 * s ** 1.6) * smoothstep(-0.12, 0.10, s)
        out = np.cos(turn)[:, None] * side + np.sin(turn)[:, None] * np.cross(side, along)
        centers = line + out * taper[:, None] * 0.85 + along * rng.normal(0, 1.4, (SPIKE_BEADS, 1))
        color = mix(tone(SPIKE_COLOR), tone(SPIKE_TIP), np.clip(0.15 + 0.55 * s + rng.normal(0, 0.16, SPIKE_BEADS), 0, 1))
        color = color * rng.uniform(0.65, 1.1, (SPIKE_BEADS, 1))
        add_beads(cloud, centers.astype(np.float32), np.maximum(BEAD_SIZE * taper, 1.5), color, SPIKE_M, self.density)
        return cloud

    def _leaf(self, leaf, rng: np.random.Generator) -> Cloud:
        *line, wide = leaf
        u = np.linspace(0, 1, math.ceil(430 * self.density), dtype=np.float32)
        v = np.linspace(-1, 1, math.ceil(2.4 * wide * self.density), dtype=np.float32)
        middle = spline(np.array(line, np.float32), u)
        along = unit(np.gradient(middle, axis=0))
        side = unit(np.cross(along, (0, 0, 1)))
        half = wide * np.clip(np.sin(math.pi * (0.02 + 0.98 * u) ** 0.8), 0, 1) ** 0.75
        place = middle[:, None] + (half[:, None] * v)[..., None] * side[:, None]
        place[..., 2] += 0.45 * half[:, None] * v ** 2 + 5 * np.sin(5 * u + rng.uniform(0, TAU))[:, None] * v
        grain = 1 + 0.20 * np.interp(v, np.linspace(-1, 1, 17), rng.uniform(-1, 1, 17))
        color = mix(tone(LEAF_COLOR), tone(LEAF_EDGE), np.broadcast_to(v ** 4, place.shape[:2])) * grain[None, :, None]
        cloud = Cloud()
        cloud.add(place.astype(np.float32), surface_normals(place), color, STEM_M, gloss=0.18, thin=0.4)
        return cloud

    def _build_bend(self) -> None:
        bends = [((x, y), bend) for ((x, y, _), *_), bend in zip(TULIPS, TULIP_BENDS)]
        bends += [((x, y), bend) for (_, _, (x, y, _), _), bend in zip(SPIKES, SPIKE_BENDS)]
        bends += [(KNOT[:2], (0.0, 0.0))] * 4 + list(RIBBON_BENDS)
        spots, moves = (np.array(part, np.float32) for part in zip(*bends))
        self.bend_shrink = 8
        rows, cols = (math.ceil(side / self.bend_shrink) + 1 for side in (self.height, self.width))
        x = (np.arange(cols) * self.bend_shrink - self.shift[0]) / self.k
        y = (np.arange(rows) * self.bend_shrink - self.shift[1]) / self.k
        far = (x[None, :, None] - spots[:, 0]) ** 2 + (y[:, None, None] - spots[:, 1]) ** 2
        weight = np.exp(-far / BEND_REACH ** 2)
        weight = (weight / (weight.sum(axis=2, keepdims=True) + 0.02)).astype(np.float32)
        self.bend = (weight @ moves) * self.k

    def _build_sky(self, rng: np.random.Generator) -> None:
        self.star_place = CAMERA_CENTER + rng.uniform(-0.5, 0.5, (STARS, 2)) * (1.8 * FRAME_WIDTH, 1.8 * FRAME_WIDTH)
        share = rng.random(STARS) ** 4
        self.star_size = STAR_SIZE[0] + (STAR_SIZE[1] - STAR_SIZE[0]) * share
        self.star_color = np.array([tone(color) for color in STAR_COLORS])[rng.integers(0, 3, STARS)]
        self.star_light = (STAR_LIGHT[0] + (STAR_LIGHT[1] - STAR_LIGHT[0]) * share) * rng.uniform(0.1, 1.0, STARS)
        self.dust_place = np.array([tulip[0][:2] for tulip in TULIPS])[rng.integers(0, len(TULIPS), DUST)] + rng.normal(0, 34, (DUST, 2))
        self.dust_place -= np.stack([rng.uniform(-20, 20, DUST), rng.uniform(*DUST_HEIGHT, DUST)], -1)
        self.dust_light = DUST_LIGHT * rng.random(DUST)

    def _greens(self) -> tuple[np.ndarray, np.ndarray, np.ndarray]:
        whole = Cloud()
        for item in self.items:
            whole.places += item.places
            whole.traits += item.traits
            whole.kinds += item.kinds
        return whole.flatten(self)

    def _gather(self) -> tuple[np.ndarray, np.ndarray, np.ndarray]:
        traits = np.zeros((self.width * self.height, CHANNELS), np.float32)
        traits[:, DEPTH] = FAR
        kind = np.zeros(self.width * self.height, np.uint8)
        parts = [(self._greens(), None)]
        parts += [(part, i) for i, tulip in enumerate(self.tulips) for part in tulip.build(self, self.base[i], self.axis[i], TULIPS[i][4])]
        for (pixel, values, kinds), index in parts:
            near = np.flatnonzero(values[:, DEPTH] > traits[pixel, DEPTH])
            target, chosen = pixel[near], values[near]
            if index is not None:
                chosen[:, LAMP] *= LAMPS[index]
            traits[target] = chosen
            kind[target] = kinds[near]
        depth = traits[:, DEPTH].reshape(self.height, self.width)
        around = soft_blur(np.maximum(depth, -60), max(1, round(NOOK_RADIUS * self.k / 1.7))).ravel()
        shown = np.flatnonzero(kind)
        traits = traits[shown]
        traits[:, NOOK] *= 1 - NOOK_DARK * smoothstep(0, NOOK_DEPTH, around[shown] - traits[:, DEPTH])
        return shown, traits, kind

    def _shadow(self, shown: np.ndarray, depth: np.ndarray) -> np.ndarray:
        field = np.full(self.width * self.height, FAR, np.float32)
        field[shown] = depth
        x, y = (shown % self.width).astype(np.float32), (shown // self.width).astype(np.float32)
        dark = np.zeros(len(shown), np.float32)
        for step in SHADOW_STEPS:
            column = np.clip(x + self.light[0] * step * self.k, 0, self.width - 1).astype(np.int64)
            row = np.clip(y + self.light[1] * step * self.k, 0, self.height - 1).astype(np.int64)
            above = field[row * self.width + column] - depth - self.light[2] * step
            dark = np.maximum(dark, np.clip((above - SHADOW_BIAS) / (SHADOW_SOFT + 0.12 * step), 0, 1) * (above < SHADOW_THICK))
        return 1 - (1 - SHADOW_LIGHT) * dark

    def render(self) -> tuple[np.ndarray, np.ndarray]:
        self.dawn = 1 - LAMP_DIM * float(np.clip(LAMPS, 0, 1).mean())
        shown, traits, kind = self._gather()
        self.image, self.kind = np.zeros((self.width * self.height, 3), np.float32), kind.copy()
        self.image[shown] = self._shade(shown, traits)
        self._ribbon()
        image, kind = self._lean(self.image.reshape(self.height, self.width, 3), self.kind.reshape(self.height, self.width))
        self.image, self.kind = image.reshape(-1, 3), kind.reshape(-1)
        self._sky()
        self._drift()
        for x, y, reach, light in SPARKLES:
            self._star(*(np.array([x, y]) * self.k + self.shift), reach, light, tone(SPARKLE_COLOR))
        return image, kind

    def _shade(self, shown, traits) -> np.ndarray:
        normal, albedo, nook, thin = traits[:, NORMAL], traits[:, ALBEDO], traits[:, NOOK], traits[:, THIN]
        facing = normal @ self.light
        lit = np.clip((facing + DIFFUSE_WRAP) / (1 + DIFFUSE_WRAP), 0, 1) + THIN_LIGHT * thin * np.clip(0.35 - facing, 0, 1)
        x, y = (shown % self.width - self.shift[0]) / self.k, (shown // self.width - self.shift[1]) / self.k
        dawn = self.dawn * (1 - LAMP_SHADE * np.clip(traits[:, LAMP], 0, 1))
        power = KEY_LIGHT * dawn * self._shadow(shown, traits[:, DEPTH])
        power = power * (1.08 - 0.46 * smoothstep(420, 760, x + 0.55 * (y - 300))) * (1 - 0.45 * smoothstep(600, 800, y))
        shine = np.clip(normal @ unit(self.light + np.array([0, 0, 1], np.float32)), 0, 1)
        light = (lit * power * (0.35 + 0.65 * nook))[:, None] * tone(KEY_COLOR)
        light += (AMBIENT * dawn * nook)[:, None] * tone(AMBIENT_COLOR)
        light += (FILL_LIGHT * dawn * nook * np.clip(normal @ unit(FILL_DIRECTION), 0, 1))[:, None] * tone(FILL_COLOR)
        color = albedo * light + (traits[:, GLOSS] * shine ** 14 * power * nook)[:, None] * tone(KEY_COLOR)
        return color + (LAMP_LIGHT * traits[:, LAMP])[:, None] * tone(LAMP_COLOR) * (0.16 + 0.84 * albedo)

    def _ribbon(self) -> None:
        for sheet, folds in zip(SHEETS, SHEET_FOLDS):
            self._veil(self._sheet(*sheet, folds))
        angle = np.linspace(0, math.pi, math.ceil(60 * self.density), dtype=np.float32)
        tall = np.linspace(-1, 1, math.ceil(54 * self.density), dtype=np.float32)[:, None]
        ring = np.sqrt(np.clip(1 - np.abs(tall) ** 2.6, 0, 1)) * (1 + 0.07 * np.sin(10 * tall + 1.6 * np.cos(angle)))
        wide, high, deep = KNOT_SIZE
        place = np.stack([wide * ring * np.cos(angle), high * tall * np.ones_like(ring), deep * ring * np.sin(angle)], -1)
        place = (place + (KNOT[0], KNOT[1], KNOT_DEPTH)).astype(np.float32)
        cloud = Cloud()
        cloud.add(place, surface_normals(place), tone(KNOT_COLOR), ORGANZA_M, nook=1.6, thin=0.0)
        self._veil(cloud)

    def _sheet(self, rows, depth: float, bulge: float, is_loop: bool, folds) -> Cloud:
        u = np.linspace(0, 1, math.ceil((185 if is_loop else 470) * self.density) + 4, dtype=np.float32)
        v = np.linspace(-1, 1, math.ceil((140 if is_loop else 62) * self.density), dtype=np.float32)
        flat = patch(rows, u, v)
        u, w = u[:, None], v[None]
        gather = np.exp(-u / 0.26)
        body = np.sin(3.14 * (0.04 + 0.96 * u)) ** 0.8
        if is_loop:
            height = bulge * body * (1 - 0.75 * w ** 2) + ORGANZA_FOLD * (0.5 + u) * np.sin(4.2 * w + folds[0] + 2.4 * u)
        else:
            height = bulge * np.sin(7.0 * u + folds[0] + 0.9 * w) * smoothstep(0, 0.2, u)
            height = height + ORGANZA_FOLD * np.sin(3.6 * w + folds[1] + 6.0 * u) * smoothstep(0.02, 0.2, u)
        height = height + 2.8 * gather * np.sin(12 * w + folds[2]) + 1.1 * np.sin(7.5 * w - 5.0 * u + folds[3]) * body
        place = np.concatenate([flat, (depth + height).astype(np.float32)[..., None]], -1)
        half = np.linalg.norm(flat[:, -1:] - flat[:, :1], axis=-1) / 2
        hem = np.exp(-((1 - np.abs(w)) * half / 2.0) ** 2)
        hem = np.maximum(hem, np.exp(-((1 - u) * (170 if is_loop else 400) / 2.2) ** 2))
        cloud = Cloud()
        cloud.add(place, surface_normals(place), tone(ORGANZA_COLOR) * (1 - 0.25 * gather * np.sin(12 * w) ** 2)[..., None],
                  ORGANZA_M, glow=u, nook=gather, thin=hem)
        return cloud

    def _veil(self, cloud: Cloud) -> None:
        pixel, traits, _ = cloud.flatten(self)
        normal, u, hem = traits[:, NORMAL], traits[:, GLOW], traits[:, THIN]
        x = (pixel % self.width - self.shift[0]) / self.k
        warm = smoothstep(230, 440, x)
        alpha = 1 - (1 - ORGANZA_ALPHA) ** (1 / np.clip(normal[:, 2], 0.22, 1))
        alpha = np.maximum(np.maximum(alpha, HEM_ALPHA * hem), 0.62 * traits[:, NOOK])
        face = np.clip(0.40 + 0.60 * normal @ self.light, 0, 1)
        gold = np.clip(normal @ unit(self.light + np.array([0, 0, 1], np.float32)), 0, 1)
        cool = np.clip(normal @ unit(unit(FILL_DIRECTION) + np.array([0, 0, 1], np.float32)), 0, 1)
        glint = np.exp(-((u - GLINT_PLACE) / GLINT_WIDTH) ** 2)
        shine = ORGANZA_SHINE * (0.55 + 0.65 * warm) * (gold ** 60 + 0.10 * gold ** 10) + GLINT_LIGHT * glint * (0.10 + 0.50 * gold ** 8)
        color = traits[:, ALBEDO] * (self.dawn * (0.55 + 0.95 * face ** 2 * (0.75 + 0.35 * warm) + 0.45 * hem))[:, None] * tone(KEY_COLOR)
        color = color * alpha[:, None] + (shine * self.dawn)[:, None] * tone(KEY_COLOR)
        color += (ORGANZA_COOL * (1.1 - warm) * (cool ** 30 + 0.25 * cool ** 6) * self.dawn)[:, None] * tone(FILL_COLOR)
        self.image[pixel] = self.image[pixel] * (1 - alpha[:, None]) + color
        self.kind[pixel] = ORGANZA_M

    def _sky(self) -> None:
        for place, size, light, color in zip(self.star_place, self.star_size, self.star_light, self.star_color):
            self._dot(place, size, float(light), color, False)
        for place, light in zip(self.dust_place, self.dust_light):
            self._dot(place, 1.3, float(light), tone(DUST_COLOR), True)

    def _drift(self) -> None:
        for (x, y), size, angles, sort in DRIFTERS:
            u = np.linspace(0, 1, math.ceil(58 * self.density), dtype=np.float32)[:, None]
            v = np.linspace(-1, 1, math.ceil(40 * self.density), dtype=np.float32)[None]
            half = 0.36 * (0.30 + 0.75 * smoothstep(0, 0.6, u)) * np.sqrt(np.clip(1 - np.clip((u - 0.6) / 0.4, 0, 1) ** 2.4, 0, 1))
            shape = np.stack([half * v, (u - 0.5) * np.ones_like(v), 0.6 * (u - 0.5) ** 2 + 0.6 * half * v ** 2], -1)
            place = (size * shape).astype(np.float32) @ turning(np.array([angles]))[0]
            light = 0.45 + 0.75 * np.abs(surface_normals(place) @ self.light)
            color = light.reshape(-1, 1) * tone(PETAL_COLORS[sort][2]) * tone(KEY_COLOR) * DRIFT_LIGHT
            pixel = np.floor((place[..., :2].reshape(-1, 2) + (x, y)) * self.k + self.shift).astype(np.int64)
            keep = (pixel >= 0).all(axis=1) & (pixel[:, 0] < self.width) & (pixel[:, 1] < self.height)
            target, color = pixel[keep, 1] * self.width + pixel[keep, 0], color[keep]
            free = np.isin(self.kind[target], (NONE_M, DUST_M))
            self.image[target[free]] = color[free]
            self.kind[target[free]] = PETAL_M

    def _lean(self, image: np.ndarray, kind: np.ndarray) -> tuple[np.ndarray, np.ndarray]:
        rows, cols = np.flatnonzero(kind.any(axis=1)), np.flatnonzero(kind.any(axis=0))
        slack = math.ceil(np.abs(self.bend).max()) + 1
        top, bottom = max(0, rows[0] - slack), min(self.height, rows[-1] + slack + 1)
        left, right = max(0, cols[0] - slack), min(self.width, cols[-1] + slack + 1)
        y, x = np.arange(top, bottom, dtype=np.float32), np.arange(left, right, dtype=np.float32)
        row, col = (y / self.bend_shrink).astype(np.int64), (x / self.bend_shrink).astype(np.int64)
        fy, fx = (y / self.bend_shrink - row)[:, None, None], (x / self.bend_shrink - col)[None, :, None]
        tall = self.bend[row] * (1 - fy) + self.bend[row + 1] * fy
        move = tall[:, col] * (1 - fx) + tall[:, col + 1] * fx
        sx = np.clip(x[None] - move[..., 0], 0, self.width - 1.01).ravel()
        sy = np.clip(y[:, None] - move[..., 1], 0, self.height - 1.01).ravel()
        ix, iy = sx.astype(np.int64), sy.astype(np.int64)
        fx, fy = (sx - ix)[:, None].astype(np.float32), (sy - iy)[:, None].astype(np.float32)
        base, flat = iy * self.width + ix, image.reshape(-1, 3)
        upper = flat.take(base, axis=0) * (1 - fx) + flat.take(base + 1, axis=0) * fx
        lower = flat.take(base + self.width, axis=0) * (1 - fx) + flat.take(base + self.width + 1, axis=0) * fx
        result, kinds = np.zeros_like(image), np.zeros_like(kind)
        size = (bottom - top, right - left)
        result[top:bottom, left:right] = (upper * (1 - fy) + lower * fy).reshape(*size, 3)
        near = base + (fx[:, 0] > 0.5) + self.width * (fy[:, 0] > 0.5)
        kinds[top:bottom, left:right] = kind.ravel().take(near).reshape(size)
        return result, kinds

    def _spot(self, x: float, y: float, reach: int):
        left, right = max(0, int(x) - reach), min(self.width, int(x) + reach + 1)
        top, bottom = max(0, int(y) - reach), min(self.height, int(y) + reach + 1)
        if left >= right or top >= bottom:
            return None
        dx, dy = np.abs(np.arange(left, right) + 0.5 - x)[None], np.abs(np.arange(top, bottom) + 0.5 - y)[:, None]
        return dx, dy, (np.arange(top, bottom)[:, None] * self.width + np.arange(left, right)).ravel()

    def _dot(self, place, size: float, light: float, color: np.ndarray, front: bool) -> None:
        x, y = np.asarray(place[:2]) * self.k + self.shift
        size = max(0.75, size * self.k)
        spot = self._spot(x, y, math.ceil(2.5 * size))
        if not spot:
            return
        dx, dy, target = spot
        glow = (light * np.exp(-(dx ** 2 + dy ** 2) / size ** 2)).ravel().astype(np.float32)
        if not front:
            free = np.isin(self.kind[target], (NONE_M, DUST_M))
            target, glow = target[free], glow[free]
        self.image[target] += glow[:, None] * color
        self.kind[target[glow > 0.25]] = DUST_M

    def _star(self, x: float, y: float, reach: float, light: float, color: np.ndarray) -> None:
        arm = reach * self.k * (0.45 + 0.55 * light)
        spot = self._spot(x, y, math.ceil(1.5 * arm))
        if not spot:
            return
        dx, dy, target = spot
        thin = max(0.6, SPARKLE_WIDTH * self.k)
        star = np.exp(-(dy / thin) ** 2 - (dx / (0.55 * arm)) ** 2) + np.exp(-(dx / thin) ** 2 - (dy / (0.55 * arm)) ** 2)
        star += 0.8 * np.exp(-(dx ** 2 + dy ** 2) / (2.2 * self.k) ** 2)
        star = (SPARKLE_LIGHT * light * star).ravel().astype(np.float32)
        self.image[target] += star[:, None] * color
        self.kind[target[star > 0.35]] = SPARK_M


def load_font(size: int, bold: bool = False) -> pygame.font.Font:
    return pygame.font.Font(pygame.font.match_font(FONT_NAMES, bold=bold), size)


class Painter:
    def __init__(self, width: int, height: int):
        self.size = (width, height)
        self.k = width / WIDTH
        self.canvas = pygame.Surface(self.size, 0, 32)
        size = max(5, round(CHAR_SIZE * self.k))
        font = load_font(size, BOLD)
        self.cell_w = font.size("0")[0]
        self.cell_h = max(1, round(size * LINE_HEIGHT))
        self.cols, self.rows = width // self.cell_w, height // self.cell_h
        self.grid_size = (self.cols * self.cell_w, self.rows * self.cell_h)
        self.hud_font = load_font(max(11, round(HUD_SIZE * self.k)))
        self.sample = (self.cols * CELL_SAMPLES[0], self.rows * CELL_SAMPLES[1])
        self.scene = Scene(self.sample[0], round(self.sample[0] * self.grid_size[1] / self.grid_size[0]))
        self._build_atlas(font)
        self._build_letters()
        self._build_bloom()

    def _build_atlas(self, font: pygame.font.Font) -> None:
        self.chars = sorted(set(" " + "".join(WORDS.values()) + EDGE_CHARS))
        self.blank = self.chars.index(" ")
        self.atlas = np.zeros((len(self.chars), self.cell_w, self.cell_h), np.uint32)
        shapes = np.zeros((len(self.chars), CELL_SAMPLES[0] * CELL_SAMPLES[1]), np.float32)
        for i, char in enumerate(self.chars):
            cell = pygame.Surface((self.cell_w, self.cell_h), 0, 32)
            glyph = font.render(char, True, (255, 255, 255))
            cell.blit(glyph, (0, (self.cell_h - glyph.get_height()) // 2))
            self.atlas[i] = pygame.surfarray.array3d(cell)[:, :, 0].astype(np.uint32) * 0x010101
            small = pygame.transform.smoothscale(cell, CELL_SAMPLES)
            shapes[i] = pygame.surfarray.array3d(small)[:, :, 0].T.ravel() / 255.0
        self.edge_codes = np.array([self.chars.index(char) for char in dict.fromkeys(EDGE_CHARS)])
        shapes = shapes[self.edge_codes]
        shapes = shapes - shapes.mean(axis=1, keepdims=True)
        self.edge_shapes = (shapes / np.maximum(np.linalg.norm(shapes, axis=1, keepdims=True), 1e-6)).T

    def _build_letters(self) -> None:
        row, col = np.mgrid[0:self.rows, 0:self.cols]
        self.letters = np.full((SPARK_M + 1, self.rows, self.cols), self.blank, np.int64)
        for kind, word in WORDS.items():
            codes = np.array([self.chars.index(char) for char in word])
            self.letters[kind] = codes[(col + 5 * row) % len(word)]

    def _build_bloom(self) -> None:
        self.shrink = max(1, round(BLOOM_SCALE * self.scene.width / WIDTH))
        self.small = tuple(math.ceil(side / self.shrink) for side in (self.scene.height, self.scene.width))
        self.lerp = []
        for full, small in zip((self.scene.height, self.scene.width), self.small):
            place = np.clip((np.arange(full) + 0.5) / self.shrink - 0.5, 0, small - 1)
            low = np.minimum(place.astype(np.int64), small - 2)
            self.lerp.append((low, (place - low).astype(np.float32)))

    def _bloom(self, image: np.ndarray) -> np.ndarray:
        rows, cols = self.small
        padded = np.zeros((rows * self.shrink, cols * self.shrink, 3), np.float32)
        padded[:image.shape[0], :image.shape[1]] = np.minimum(image, BLOOM_CEILING)
        small = padded.reshape(rows, self.shrink, cols, self.shrink, 3).mean(axis=(1, 3))
        peak = small.max(axis=2, keepdims=True)
        bright = small * np.clip((peak - BLOOM_THRESHOLD) / (1 - BLOOM_THRESHOLD), 0, 1)
        glow = sum(gain * soft_blur(bright, max(1, round(radius * self.scene.width / WIDTH * BLOOM_SCALE / self.shrink))) for radius, gain in zip(BLOOM_RADII, BLOOM_GAINS))
        glow = np.maximum(glow * np.array(BLOOM_TINT, np.float32) - 0.003, 0)
        (low, part), (left, share) = self.lerp
        glow = glow[low] * (1 - part)[:, None, None] + glow[low + 1] * part[:, None, None]
        return glow[:, left] * (1 - share)[None, :, None] + glow[:, left + 1] * share[None, :, None]

    def _cells(self, image: np.ndarray, kind: np.ndarray):
        across, down = CELL_SAMPLES
        if image.shape[:2] != self.sample[::-1]:
            surface = pygame.surfarray.make_surface((np.clip(image / LIGHT_RANGE, 0, 1) ** 0.5 * 255 + 0.5).astype(np.uint8).transpose(1, 0, 2))
            surface = pygame.transform.smoothscale(surface, self.sample)
            image = (pygame.surfarray.array3d(surface).transpose(1, 0, 2).astype(np.float32) / 255.0) ** 2 * LIGHT_RANGE
        blocks = image.reshape(self.rows, down, self.cols, across, 3).transpose(0, 2, 1, 3, 4)
        row = ((np.arange(self.sample[1]) + 0.5) * kind.shape[0] / self.sample[1]).astype(np.int64)
        col = ((np.arange(self.sample[0]) + 0.5) * kind.shape[1] / self.sample[0]).astype(np.int64)
        kind = kind[row[:, None], col].reshape(self.rows, down, self.cols, across).max(axis=(1, 3))
        return blocks.reshape(self.rows, self.cols, down * across, 3), kind

    def _characters(self, blocks: np.ndarray, kind: np.ndarray):
        color = blocks.mean(axis=2)
        char = np.take_along_axis(self.letters, kind[None].astype(np.int64), axis=0)[0]
        char[color.max(axis=2) < DARKEST_LETTER] = self.blank
        level = np.maximum(color @ LUMA, 1e-4)
        around = box_blur(box_blur(level, 1, 0), 1, 1)
        color = color * np.clip(1 + SHARPNESS * (1 - around / level), 0.65, 1.5)[..., None]
        front = self._expose(color)
        back = front * CELL_FILL
        light = blocks @ LUMA
        low, high = light.min(axis=2), light.max(axis=2)
        edge = np.flatnonzero(((high - low) > np.maximum(EDGE_CONTRAST, EDGE_SHARE * high)).ravel())
        block, light = blocks.reshape(-1, *blocks.shape[2:])[edge], light.reshape(-1, light.shape[2])[edge]
        low, high = low.ravel()[edge, None], high.ravel()[edge, None]
        share = (light - low) / (high - low)
        match = (share - share.mean(axis=1, keepdims=True)) @ self.edge_shapes
        star = kind.ravel()[edge] == SPARK_M
        char.reshape(-1)[edge] = np.where(star, char.ravel()[edge], self.edge_codes[np.argmax(match, axis=1)])
        bright = (block * (share ** 2)[..., None]).sum(axis=1) / (share ** 2).sum(axis=1, keepdims=True)
        dark = (block * ((1 - share) ** 2)[..., None]).sum(axis=1) / ((1 - share) ** 2).sum(axis=1, keepdims=True)
        front.reshape(-1, 3)[edge] = self._expose(bright * EDGE_LIGHT)
        back.reshape(-1, 3)[edge] = self._expose(dark + (block.mean(axis=1) - dark) * EDGE_FILL) * CELL_FILL
        return char, front, back

    @staticmethod
    def _expose(color: np.ndarray) -> np.ndarray:
        gray = (color @ LUMA)[..., None]
        color = np.maximum(gray + (color - gray) * VIVID, 0) * BRIGHTNESS
        peak = np.maximum(color.max(axis=-1, keepdims=True), 1e-6)
        shown = np.where(peak > 0.75, 1 - 0.25 * np.exp(-(np.maximum(peak, 0.75) - 0.75) / 0.25), peak)
        color = color * (shown / peak)
        return color + (shown - color) * 0.60 * smoothstep(0.85, 2.2, peak)

    def _layer(self, color: np.ndarray) -> pygame.Surface:
        pixels = (np.clip(color, 0, 1) * 255 + 0.5).astype(np.uint8).transpose(1, 0, 2)
        return pygame.transform.scale(pygame.surfarray.make_surface(pixels), self.grid_size).convert(self.canvas)

    def draw(self) -> pygame.Surface:
        image, kind = self.scene.render()
        glow = self._bloom(image)
        char, front, back = self._characters(*self._cells(image + GLOW_TINT * glow, kind))
        ink = self.atlas[char.T].transpose(0, 2, 1, 3).reshape(self.grid_size)
        mask = pygame.Surface(self.grid_size, 0, 32)
        pygame.surfarray.blit_array(mask, ink)
        letters = self._layer(front)
        letters.blit(mask, (0, 0), special_flags=pygame.BLEND_RGB_MULT)
        pygame.surfarray.blit_array(mask, 0xFFFFFF - ink)
        ground = self._layer(back)
        ground.blit(mask, (0, 0), special_flags=pygame.BLEND_RGB_MULT)
        letters.blit(ground, (0, 0), special_flags=pygame.BLEND_RGB_ADD)
        light = pygame.surfarray.make_surface((np.clip(glow, 0, 1) * 255 + 0.5).astype(np.uint8).transpose(1, 0, 2))
        self.canvas.fill(BACKGROUND)
        self.canvas.blit(pygame.transform.smoothscale(light, self.grid_size), (0, 0))
        self.canvas.blit(letters, (0, 0), special_flags=pygame.BLEND_RGB_MAX)
        self._draw_hud(int((char != self.blank).sum()))
        return self.canvas

    def _draw_hud(self, letters: int) -> None:
        font, margin = self.hud_font, round(HUD_MARGIN * self.k)
        line = round(font.get_linesize() * 1.25)
        lines = ((USERNAME, HUD_COLOR),
                 (f"bloom 100%   lanterns lit {sum(lamp > 0.5 for lamp in LAMPS)}", HUD_DIM),
                 (f"letters {letters:,}", HUD_DIM))
        top = self.size[1] - margin - line * len(lines)
        for i, (text, color) in enumerate(lines):
            self.canvas.blit(font.render(text, True, color), (margin, top + i * line))


def show(image: pygame.Surface) -> None:
    desk_w, desk_h = pygame.display.get_desktop_sizes()[0]
    fit = min(1.0, desk_w * 0.95 / image.get_width(), desk_h * 0.88 / image.get_height())
    size = (round(image.get_width() * fit), round(image.get_height() * fit))
    window = pygame.display.set_mode(size)
    window.blit(pygame.transform.smoothscale(image, size), (0, 0))
    pygame.display.flip()
    while True:
        event = pygame.event.wait()
        if event.type == pygame.QUIT or (event.type == pygame.KEYDOWN and event.key == pygame.K_ESCAPE):
            return


def main() -> None:
    os.environ.setdefault("SDL_WINDOWS_DPI_AWARENESS", "permonitorv2")
    pygame.init()
    try:
        pygame.display.set_mode((1, 1), pygame.HIDDEN)
        print("Görsel çiziliyor...")
        image = Painter(WIDTH, HEIGHT).draw()
        path = Path(__file__).with_suffix(".png")
        pygame.image.save(image, str(path))
        print(f"Kaydedildi: {path}")
        pygame.display.set_caption(f"{path.name} - kapatmak için Esc")
        show(image)
    finally:
        pygame.quit()


if __name__ == "__main__":
    main()
