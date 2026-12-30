from __future__ import annotations

import math
import os
from pathlib import Path

import numpy as np
import pygame


WIDTH, HEIGHT = 1080, 1920
BACKGROUND = (0, 0, 0)
SEED = 31
VIEW_WIDTH = 1.0

FRAME_WIDTH = 558.0
CAMERA_CENTER = (279.0, 456.0)

OPEN, SIDE, BUD, HALF = range(4)
AMBER, SALMON, FLAME, ROSE, COPPER, BLUSH = range(6)
FLOWERS = (
    ((107, 172), 40.0, (-0.10, -0.95, 0.20), 0.4, BUD, COPPER),
    ((99, 260), 60.0, (-0.22, -0.95, 0.22), 1.7, BUD, COPPER),
    ((415, 284), 78.0, (0.38, -0.90, 0.20), 2.6, BUD, COPPER),
    ((388, 520), 50.0, (0.10, -0.90, 0.42), 0.9, HALF, BLUSH),
    ((371, 137), 108.0, (0.06, -0.96, -0.26), 0.2, SIDE, ROSE),
    ((250, 240), 108.0, (0.02, -0.34, 0.94), 0.5, OPEN, AMBER),
    ((125, 455), 110.0, (-0.34, -0.22, 0.92), 2.1, OPEN, SALMON),
    ((432, 652), 100.0, (0.26, -0.24, 0.93), 3.4, OPEN, FLAME),
)
PETAL_LAYERS = {
    OPEN: ((1.00, 8, 70, 104, 0), (0.92, 8, 60, 92, 0), (0.62, 7, 56, 74, 0)),
    SIDE: ((1.00, 9, 58, 78, 0), (1.00, 9, 42, 60, 0), (0.96, 8, 26, 42, 0), (0.88, 6, 10, 24, 0), (0.05, 7, 98, -20, 1)),
    BUD: ((1.00, 5, 38, -32, 0), (0.94, 5, 42, -34, 0), (0.60, 5, 52, -30, 1)),
    HALF: ((1.00, 7, 62, 6, 0), (0.80, 6, 44, -14, 0), (0.35, 5, 74, 2, 1)),
}
PETAL_WIDTH, PETAL_RUFFLE, PETAL_CUP = 0.27, 0.055, 0.22
PETAL_STRAY, PETAL_NOTCH, PETAL_FRAY = (0.18, 0.11, 10.0), 0.15, 0.08
FIBERS, FIBER_LIGHT = 15.0, 0.55
FOLD_SHADOW = 0.74
STAMENS, STAMEN_LENGTH, STAMEN_SPREAD = 90, 0.36, 34.0
SUPERSAMPLE = 2

PETAL_LIGHT, CORE_LIGHT = (0.90, 1.45, 1.20, 1.20), 0.30
RIM_WIDTH, RIM_LIGHT, RIM_FLOW = 1.1, 0.70, 0.45
VEIL_LINES = 0.06

SILK = 3.2
FLOWER_SHIFTS = ((-1.84, 1.81), (3.40, 0.84), (-1.59, -2.66), (-1.79, 1.85), (3.40, 0.79), (-1.64, -2.65), (-1.74, 1.88), (3.40, 0.75))
FLOWER_TILTS = (0.05, 1.36, -1.42, 0.07, 1.34, -1.43, 0.10, 1.33)
FLOWER_WARMTH = (-0.109, 0.091, 0.034, -0.119, 0.065, 0.064, -0.119, 0.034)
SILK_ANGLES = (5.71, 1.13, 2.83, 4.53, 6.23, 1.65, 3.35, 5.05)

STEMS = (
    (0, ((250, 760), (222, 600), (190, 440), (160, 300), (135, 225), (118, 198), (108, 172)), 2.6),
    (1, ((262, 900), (238, 690), (200, 520), (165, 380), (132, 305), (110, 280), (100, 260)), 3.4),
    (2, ((286, 960), (290, 760), (294, 640), (308, 550), (332, 450), (366, 362), (400, 308), (414, 284)), 5.4),
    (3, ((318, 960), (322, 760), (346, 640), (372, 570), (388, 520)), 3.0),
    (4, ((300, 960), (302, 740), (322, 560), (352, 400), (364, 290), (361, 220), (371, 140)), 4.0),
    (5, ((280, 960), (288, 760), (292, 640), (282, 560), (258, 480), (248, 400), (254, 330), (250, 245)), 5.4),
    (6, ((262, 960), (248, 760), (238, 660), (210, 570), (166, 505), (130, 460)), 4.6),
    (7, ((322, 960), (318, 830), (330, 750), (366, 700), (400, 678), (432, 655)), 5.0),
    (7, ((306, 960), (308, 820), (318, 745), (352, 694), (396, 668), (430, 652)), 3.0),
)
STEM_LIGHT = 0.95
RISERS, RISER_WIDTH, RISER_LIGHT = 7, 7.0, 0.62
LEAVES = (
    (((364, 384), (400, 370), (440, 380), (464, 408)), 21.0, 0, 0.95),
    (((318, 350), (336, 342), (350, 356), (358, 378)), 13.0, 1, 0.90),
    (((232, 640), (205, 640), (182, 660), (172, 690)), 17.0, 0, 0.62),
    (((290, 600), (268, 588), (246, 600), (230, 620)), 14.0, 0, 0.55),
    (((300, 580), (322, 556), (344, 548), (366, 552)), 15.0, 0, 0.60),
    (((234, 560), (222, 530), (228, 500), (248, 476)), 14.0, 1, 0.60),
    (((150, 800), (118, 776), (80, 776), (40, 806)), 19.0, 0, 0.80),
    (((420, 838), (462, 800), (505, 790), (546, 806)), 24.0, 1, 0.62),
    (((200, 830), (172, 838), (140, 860), (112, 896)), 20.0, 1, 0.40),
    (((180, 740), (150, 716), (122, 716), (98, 734)), 17.0, 0, 0.42),
    (((346, 790), (380, 762), (404, 730), (414, 700)), 14.0, 1, 0.48),
    (((156, 646), (140, 630), (122, 624), (102, 632)), 13.0, 1, 0.45),
    (((372, 900), (400, 870), (440, 866), (478, 884)), 18.0, 0, 0.38),
    (((210, 800), (196, 770), (214, 742), (236, 726)), 12.0, 1, 0.42),
)
LEAF_RAG = 0.09
BASE_FADE = (955, 835)

CURL_OWNERS = ((4, 15), (5, 17), (6, 17), (7, 17), (2, 5), (1, 5), (3, 4))
CURL_STRANDS, CURL_SPREAD, CURL_LIGHT = 4, 9.0, 1.05
THREAD_LIGHT, THREAD_FLOW, THREAD_WAVES = 0.90, 0.60, 1.2
THREAD_SWING, THREAD_FAN = 5.0, 1.6

RAIN_THREADS, RAIN_LIGHT, RAIN_BEAD = 46, 0.26, 1.5
RAIN_SPAN, RAIN_TOP, RAIN_END = (-170.0, 728.0), -420.0, (140.0, 940.0)
RAIN_TAIL, RAIN_SWING = 46.0, 2.4
DRIPS = (
    (4, 299, 122, 58, 0), (4, 432, 128, 92, 1), (4, 326, 118, 34, 0), (4, 460, 120, 40, 1),
    (5, 182, 292, 62, 0), (5, 262, 326, 84, 0), (5, 330, 268, 66, 0), (5, 224, 316, 46, 2),
    (6, 42, 488, 74, 1), (6, 96, 552, 96, 0), (6, 146, 548, 60, 0), (6, 204, 474, 50, 2),
    (7, 372, 716, 64, 0), (7, 424, 742, 92, 0), (7, 462, 726, 74, 0), (7, 508, 658, 84, 0),
    (3, 372, 512, 44, 1), (2, 440, 300, 60, 0),
)
DRIP_LIGHT, DRIP_BEAD, DRIP_FALL = 0.80, 2.7, 190.0

SPARKLES, SPARKLE_LIGHT, SPARKLE_SIZE = 64, 2.1, (6.5, 17.0)
SPARKLE_WIDTH = 0.85

SMOKE_LIGHT, SMOKE_REACH, SMOKE_LINES = 0.80, 0.20, (2, 5)
GHOST_LEAVES, GHOST_LEAF_LIGHT = 190, 0.42
HALO_LIGHT = 0.10

PALETTES = (
    ((140, 40, 8), (246, 116, 14), (255, 166, 48), (252, 216, 164), (226, 232, 242)),
    ((146, 46, 22), (240, 108, 48), (255, 164, 62), (234, 190, 168), (210, 218, 232)),
    ((136, 30, 6), (250, 92, 10), (255, 134, 28), (255, 176, 92), (242, 226, 216)),
    ((196, 92, 10), (255, 170, 44), (255, 146, 84), (250, 118, 140), (255, 206, 216)),
    ((104, 48, 18), (196, 100, 40), (222, 138, 74), (236, 178, 128), (242, 214, 188)),
    ((140, 52, 34), (238, 116, 92), (248, 138, 128), (240, 184, 170), (222, 214, 208)),
)
CALYX_COLORS = ((44, 30, 14), (112, 78, 38), (150, 112, 62), (168, 132, 84), (190, 160, 112))
STAMEN_DARK, STAMEN_GOLD = (120, 40, 6), (255, 190, 84)
SHADE_COLOR = (34, 24, 40)
RIM_COLOR, CORE_COLOR = (255, 240, 226), (255, 132, 40)
LIGHT_STEPS = (0.0, 0.20, 0.55, 1.05, 1.80, 3.00)
GOLD_THREAD = ((0, 0, 0), (66, 38, 16), (178, 112, 52), (240, 182, 104), (255, 224, 168), (255, 248, 230))
COOL_THREAD = ((0, 0, 0), (30, 40, 56), (96, 116, 144), (172, 190, 214), (222, 232, 246), (250, 252, 255))
STEM_DARK, STEM_PALE = (36, 24, 16), (190, 138, 84)
LEAF_TONES = (((22, 28, 32), (176, 178, 158)), ((34, 24, 14), (186, 138, 76)))
SMOKE_BLUE, SMOKE_GREY = (44, 62, 92), (92, 98, 118)
GHOST_LEAF_TONES = ((64, 80, 106), (92, 98, 112), (112, 84, 56))
HALO_COLOR, SPARKLE_COLOR = (150, 86, 40), (255, 244, 226)
DRIP_COLORS = ((255, 122, 26), (255, 104, 112), (220, 226, 240))

CHAR_SIZE = 6.75
LINE_HEIGHT = 0.90
BOLD = True
CELL_SAMPLES = (3, 5)
CELL_FILL = 0.58
BRIGHTNESS = 1.22
SHARPNESS = 0.75
GLOW_INTENSITY = 0.968
GLOW_TINT = 0.15
EDGE_CONTRAST, EDGE_SHARE = 0.09, 0.30
EDGE_FILL = 0.35
EDGE_LIGHT = 1.10
DARKEST_LETTER = 0.030
FONT_NAMES = "consolas,jetbrainsmono,couriernew,dejavusansmono,menlo,monospace"
HUD_SIZE, HUD_MARGIN = 26, 56
USERNAME = "diamondart.dev"
HUD_COLOR = (225, 225, 230)
HUD_DIM = (116, 122, 138)

BLOOM_SCALE = 4
BLOOM_RADII = (2, 7, 22)
BLOOM_GAINS = (0.26, 0.26, 0.32)
BLOOM_THRESHOLD = 0.28
BLOOM_CEILING = 1.1
BLOOM_TINT = (1.0, 0.82, 0.70)

SMOKE_M, STEM_M, PETAL_M, THREAD_M, SPARK_M = range(5)
WORDS = {
    SMOKE_M: "rain",
    STEM_M: "stem",
    PETAL_M: "watercolor",
    THREAD_M: "light",
    SPARK_M: "*+\u00b7",
}
EDGE_CHARS = "/\\|_-=()[]<>^v~'`\",.:;+*LJTYV7rjilcoxzbdpq"
LUMA = np.array([0.30, 0.59, 0.11], np.float32)
TAU = 2 * math.pi


def tone(color) -> np.ndarray:
    return np.array(color, np.float32) / 255.0


def smoothstep(low, high, value):
    t = np.clip((value - low) / (high - low), 0.0, 1.0)
    return t * t * (3.0 - 2.0 * t)


def mix(first, second, amount) -> np.ndarray:
    amount = np.asarray(amount, np.float32)
    return first + (second - first) * amount[..., None]


def spline(points, t: np.ndarray) -> np.ndarray:
    points = np.asarray(points, np.float32)
    padded = np.concatenate([2 * points[:1] - points[1:2], points, 2 * points[-1:] - points[-2:-1]])
    place = np.clip(t, 0.0, 1.0) * (len(points) - 1)
    index = np.minimum(place.astype(np.int64), len(points) - 2)
    f = (place - index).astype(np.float32)[..., None]
    a, b, c, d = (padded[index + k] for k in range(4))
    return 0.5 * (2 * b + (c - a) * f + (2 * a - 5 * b + 4 * c - d) * f ** 2 + (3 * b - a - 3 * c + d) * f ** 3)


def even_path(points, step: float) -> np.ndarray:
    fine = spline(points, np.linspace(0, 1, 600))
    for _ in range(12):
        fine[1:-1] = 0.25 * fine[:-2] + 0.5 * fine[1:-1] + 0.25 * fine[2:]
    length = np.concatenate([[0], np.cumsum(np.hypot(*np.diff(fine, axis=0).T))])
    place = np.linspace(0, length[-1], max(8, math.ceil(length[-1] / step)))
    return np.stack([np.interp(place, length, fine[:, 0]), np.interp(place, length, fine[:, 1])], -1).astype(np.float32)


def normals(path: np.ndarray) -> np.ndarray:
    along = np.gradient(path, axis=0)
    along = along / np.maximum(np.linalg.norm(along, axis=1, keepdims=True), 1e-6)
    return np.stack([-along[:, 1], along[:, 0]], -1)


def value_noise(x, y, seed: int) -> np.ndarray:
    table = np.random.default_rng(seed).random((64, 64)).astype(np.float32)
    column, row = np.floor(x).astype(np.int64), np.floor(y).astype(np.int64)
    fx, fy = x - column, y - row
    fx, fy = fx * fx * (3 - 2 * fx), fy * fy * (3 - 2 * fy)
    corner = lambda i, j: table[(row + j) % 64, (column + i) % 64]
    return (corner(0, 0) * (1 - fx) + corner(1, 0) * fx) * (1 - fy) + (corner(0, 1) * (1 - fx) + corner(1, 1) * fx) * fy


def fbm(x, y, octaves: int, seed: int) -> np.ndarray:
    total = sum(value_noise(x * 2 ** i, y * 2 ** i, seed + i) * 0.5 ** i for i in range(octaves))
    return total / sum(0.5 ** i for i in range(octaves))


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


def unit(vector) -> np.ndarray:
    vector = np.asarray(vector, np.float32)
    return vector / np.linalg.norm(vector)


def facing(axis, spin: float) -> np.ndarray:
    normal = unit(axis)
    side = unit(np.cross((0.0, 0.0, 1.0) if abs(normal[1]) > 0.8 else (0.0, 1.0, 0.0), normal))
    up = np.cross(normal, side)
    c, s = math.cos(spin), math.sin(spin)
    return np.array([[c, s, 0], [-s, c, 0], [0, 0, 1]], np.float32) @ np.stack([side, up, normal]).astype(np.float32)


def surface_normals(place: np.ndarray) -> np.ndarray:
    normal = np.cross(np.gradient(place, axis=0), np.gradient(place, axis=1))
    normal /= np.maximum(np.linalg.norm(normal, axis=-1, keepdims=True), 1e-9)
    return normal * np.where(normal[..., 2:] < 0, -1.0, 1.0)


def gather(x, y, weight, width: int, height: int) -> np.ndarray:
    x, y = x - 0.5, y - 0.5
    column, row = np.floor(x).astype(np.int64), np.floor(y).astype(np.int64)
    fx, fy = x - column, y - row
    total = np.zeros(width * height, np.float64)
    for right, down in ((0, 0), (1, 0), (0, 1), (1, 1)):
        col, line = column + right, row + down
        inside = (col >= 0) & (col < width) & (line >= 0) & (line < height)
        part = weight * (fx if right else 1 - fx) * (fy if down else 1 - fy)
        total += np.bincount((line * width + col)[inside], part[inside], width * height)
    return total.astype(np.float32)


def ramp(light: np.ndarray, colors) -> np.ndarray:
    return np.stack([np.interp(light, LIGHT_STEPS, [tone(step)[i] for step in colors]) for i in range(3)], -1).astype(np.float32)


def palette_color(palette, s: np.ndarray) -> np.ndarray:
    return np.stack([np.interp(s, (0.0, 0.26, 0.50, 0.76, 1.0), [tone(step)[i] for step in palette]) for i in range(3)], -1).astype(np.float32)


def petal_shape(s, v, size: float, layer: float, angles, wave):
    length = size * (0.46 + 0.54 * layer)
    ripple = np.sin(3.8 * v + wave[0]) + 0.7 * np.sin(8.5 * v + wave[1]) + 0.4 * np.sin(17 * v + wave[2])
    fray = PETAL_FRAY * np.sin(41 * v + 3 * wave[3]) * np.sin(23 * v + 5 * wave[0])
    bend = np.radians(angles[0] + (angles[1] - angles[0]) * s ** 1.2) + 0.12 * np.sin(5 * s + wave[3]) * s
    step = length / (len(s) - 1) * (1 + (PETAL_NOTCH * ripple + 4 * fray) * s ** 4)
    out = 0.05 * size + np.cumsum(np.sin(bend) * step, axis=0)
    rise = np.cumsum(np.cos(bend) * step, axis=0)
    tip = np.sqrt(np.clip(1 - ((s - 0.68) / 0.32) ** 2, 0, 1)) ** 0.8
    base = 0.24 + 0.76 * np.sin(math.pi / 2 * np.clip(s / 0.68, 0, 1)) ** 1.2
    half = PETAL_WIDTH * length * np.where(s > 0.68, tip, base)
    edge = np.maximum(np.abs(v) ** 2.2, 0.8 * s ** 4)
    lift = half * PETAL_CUP * v ** 2 * (1.5 - layer) + size * PETAL_RUFFLE * ripple * edge * s
    border = np.minimum((1 - np.abs(v)) * half, (1 - s) * length)
    return np.stack([out - lift * np.cos(bend), half * v, rise + lift * np.sin(bend)], -1).astype(np.float32), border, half


class Flower:
    def __init__(self, number: int, k: float):
        self.center, self.size, axis, spin, self.form, palette = FLOWERS[number]
        self.palette = PALETTES[palette]
        self.detail = k
        self.reach = 1.32 * self.size
        self.side = math.ceil(2 * self.reach * self.detail)
        fine, scale = self.side * SUPERSAMPLE, self.detail * SUPERSAMPLE
        self.image = np.zeros((fine * fine, 8), np.float32)
        self.height = np.full(fine * fine, -np.inf, np.float32)
        self.top = np.empty(fine * fine, np.int64)
        self.lines = np.zeros(self.side * self.side, np.float32)
        rng, matrix = np.random.default_rng((SEED, 10, number)), facing(axis, spin)
        for level, (layer, count, low, high, calyx) in enumerate(PETAL_LAYERS[self.form]):
            for petal in range(count):
                around = TAU * (petal + 0.5 * (level % 2)) / count + 0.4 * level
                self._petal(rng.uniform(0, TAU, 6), rng.normal(0, 1, 4), layer, around, (low, high), calyx, matrix, scale)
        if self.form == OPEN:
            self._stamens(rng, matrix, scale)
        self._shade_folds(fine, scale * self.size / 110)
        image = self.image.reshape(self.side, SUPERSAMPLE, self.side, SUPERSAMPLE, 8).mean(axis=(1, 3))
        self.layers = np.concatenate([image, self.lines.reshape(self.side, self.side, 1)], -1).reshape(-1, 9)
        solid = self.layers[:, 3] > 0
        self.near = solid.copy()
        for step in (1, self.side, self.side + 1):
            self.near[:-step] |= solid[step:]
        self.image = self.height = self.top = self.lines = None

    def _petal(self, wave, chance, layer: float, around: float, spread, calyx: int, matrix, scale: float) -> None:
        chance = np.clip(chance, -1.5, 1.5)
        size = self.size * (1 + PETAL_STRAY[1] * float(chance[1]))
        stray = PETAL_STRAY[2] * chance[2] * (1.0 if self.form in (OPEN, SIDE) and not calyx else 0.35)
        angles = [wide + stray for wide in spread]
        length = size * (0.46 + 0.54 * layer)
        rows, columns = max(24, round(1.2 * length * scale)), max(20, round(2.7 * PETAL_WIDTH * length * scale))
        s, v = np.meshgrid(np.linspace(0, 1, rows, dtype=np.float32), np.linspace(-1, 1, columns, dtype=np.float32), indexing="ij")
        place, border, half = petal_shape(s, v, size, layer, angles, wave)
        if calyx:
            place = place * np.array([1.12, 1.0, 1.0], np.float32) - np.array([0, 0, 0.03 * self.size], np.float32)
        turned = around + PETAL_STRAY[0] * chance[0]
        c, d = math.cos(turned), math.sin(turned)
        place = place @ np.array([[c, d, 0], [-d, c, 0], [0, 0, 1]], np.float32)
        far = np.linalg.norm(place, axis=-1) / self.size
        place = place @ matrix
        fiber = value_noise(FIBERS * v * (1 - 0.25 * s) + 9 * wave[0], 1.6 * s + wave[1], SEED)
        light = np.clip((0.70 if self.form == SIDE else 0.52) + 0.58 * (surface_normals(place) @ unit((-0.40, -0.72, 0.45))), 0, 1) ** 1.15
        light = np.clip(light * (0.94 + 0.12 * chance[3]) * (0.60 + 0.40 * smoothstep(0.0, 0.5, s)), 0, 1.1)
        blend = np.clip(s + 0.20 * (fiber - 0.5) + 0.07 * chance[1], 0, 1)
        color = palette_color(CALYX_COLORS if calyx else self.palette, blend)
        streak = 1 + FIBER_LIGHT * (fiber - 0.5) * smoothstep(0.05, 0.3, s)
        color = mix(tone(SHADE_COLOR), color, smoothstep(0.0, 0.7, light)) * ((0.34 + 0.78 * light) * streak)[..., None]
        color = color + CORE_LIGHT * (np.exp(-(far / 0.36) ** 2) * (1 - 0.7 * calyx))[..., None] * tone(CORE_COLOR)
        gleam = np.clip((0.5 + 0.5 * np.sin(2.9 * v + wave[4])) ** 2 * (0.6 + 0.4 * np.sin(6.1 * v + wave[5])), 0, 1)
        rim = np.exp(-(border / RIM_WIDTH) ** 2) * (0.20 + gleam) * smoothstep(0.2, 0.55, s) * (1 - 0.6 * calyx)
        swirl = wave[3] + 2.4 * v
        paint = np.empty((*s.shape, 8), np.float32)
        paint[..., :3], paint[..., 3] = PETAL_LIGHT[self.form] * color, 1
        paint[..., 4], paint[..., 5], paint[..., 6] = rim, rim * np.cos(swirl), rim * np.sin(swirl)
        paint[..., 7] = far
        area = length / rows * 2 * half / columns * self.detail ** 2
        self._cover(place.reshape(-1, 3), paint.reshape(-1, 8), area.ravel(), scale)

    def _stamens(self, rng, matrix, scale: float) -> None:
        length = STAMEN_LENGTH * self.size
        rows, around = max(12, round(1.4 * length * scale)), rng.uniform(0, TAU, STAMENS)[:, None, None]
        lean = np.radians(STAMEN_SPREAD * np.sqrt(rng.random(STAMENS)))[:, None, None]
        tall = length * rng.uniform(0.62, 1.0, STAMENS)[:, None, None]
        columns = max(3, round(2.2 * scale))
        s = np.linspace(0, 1, rows, dtype=np.float32)[None, :, None]
        v = np.linspace(-1, 1, columns, dtype=np.float32)[None, None, :]
        head = smoothstep(0.84, 0.92, s)
        across = v * (0.45 + 0.75 * head)
        out = 0.06 * self.size * np.sqrt(lean) + tall * np.sin(lean * (0.55 + 0.75 * s ** 2)) * s
        rise = tall * s * np.cos(lean)
        place = np.stack(np.broadcast_arrays(out * np.cos(around) - across * np.sin(around), out * np.sin(around) + across * np.cos(around), rise), -1)
        far = np.linalg.norm(place, axis=-1) / self.size
        shine = rng.uniform(0.6, 1.15, STAMENS)[:, None, None]
        light = np.broadcast_to((0.35 + 0.35 * s + 0.75 * head) * shine * (1 - 0.35 * v ** 2), far.shape)
        paint = np.zeros((*far.shape, 8), np.float32)
        paint[..., :3] = mix(tone(STAMEN_DARK), tone(STAMEN_GOLD), np.clip(light, 0, 1)) * (0.55 + 0.6 * light)[..., None]
        paint[..., 3], paint[..., 7] = 1, 0.5 * far
        place = (place @ matrix).reshape(-1, 3).astype(np.float32)
        self._cover(place, paint.reshape(-1, 8), np.zeros(len(place), np.float32), scale)

    def _cover(self, place, paint, area, scale: float) -> None:
        fine = self.side * SUPERSAMPLE
        cell = ((place[:, :2] + self.reach) * scale).astype(np.int64)
        inside = ((cell >= 0) & (cell < fine)).all(axis=1)
        place, paint, cell, area = place[inside], paint[inside], cell[inside], area[inside]
        coarse = cell[:, 1] // SUPERSAMPLE * self.side + cell[:, 0] // SUPERSAMPLE
        self.lines += np.bincount(coarse, paint[:, 4] * area, self.side ** 2).astype(np.float32)
        flat, order = cell[:, 1] * fine + cell[:, 0], np.argsort(place[:, 2], kind="stable")
        self.top[flat[order]] = order
        chosen = order[(self.top[flat[order]] == order) & (place[order, 2] >= self.height[flat[order]])]
        self.image[flat[chosen]], self.height[flat[chosen]] = paint[chosen], place[chosen, 2]

    def _shade_folds(self, fine: int, scale: float) -> None:
        filled = np.flatnonzero(np.isfinite(self.height))
        tall = self.height[filled] - self.height[filled].min()
        depth = np.zeros((fine, fine, 2), np.float32)
        depth.reshape(-1, 2)[filled] = np.stack([tall, np.ones_like(tall)], -1)
        dark = np.zeros(len(filled), np.float32)
        for radius, reach, weight in ((1.4, 6.0, 0.60), (4.5, 15.0, 0.60)):
            soft = soft_blur(depth, max(1, round(radius * scale))).reshape(-1, 2)[filled]
            dark += weight * np.clip((soft[:, 0] / np.maximum(soft[:, 1], 1e-3) - tall) / reach, 0, 1)
        dark = np.clip(dark, 0, 1)[:, None] * FOLD_SHADOW
        self.image[filled, :3] *= 1 - dark * np.array([0.80, 0.96, 0.92], np.float32)

    def sample(self, x: np.ndarray, y: np.ndarray) -> tuple[np.ndarray, np.ndarray]:
        x = np.clip((x + self.reach) * self.detail - 0.5, 0, self.side - 1.01).ravel()
        y = np.clip((y + self.reach) * self.detail - 0.5, 0, self.side - 1.01).ravel()
        column, row = x.astype(np.int64), y.astype(np.int64)
        flat = row * self.side + column
        seen = np.flatnonzero(self.near[flat])
        flat, fx, fy = flat[seen], (x - column)[seen, None].astype(np.float32), (y - row)[seen, None].astype(np.float32)
        upper = self.layers[flat] * (1 - fx) + self.layers[flat + 1] * fx
        lower = self.layers[flat + self.side] * (1 - fx) + self.layers[flat + self.side + 1] * fx
        return seen, upper * (1 - fy) + lower * fy


def silk(x, y, size: float, number: int):
    far, angle = np.clip(np.hypot(x, y) / size, 0, 1.4) ** 2, SILK_ANGLES[number]
    return (SILK * far * np.sin(angle + 3.1 * y / size + 1.2 * x / size),
            SILK * far * np.sin(angle + 2.8 * x / size - 1.4 * y / size + 1.9))


class Threads:
    def __init__(self, k: float):
        self.k, parts = k, []
        rng = np.random.default_rng((SEED, 2))
        for bundle in self._bundles(rng):
            parts += self._strands(rng, *bundle)
        (self.place, self.side, self.weight, self.share, self.twist, self.owner, self.cool, self.front) = (
            np.concatenate(part) for part in zip(*parts))

    @staticmethod
    def _bundles(rng):
        for owner, curls in CURL_OWNERS:
            center, size, axis, _, form, _ = FLOWERS[owner]
            middle = np.array(center) + (0.45 * size * np.array(axis[:2]) if form != OPEN else 0)
            for number in range(curls):
                angle, spin = TAU * (number + rng.uniform(0, 1)) / curls, rng.choice((-1, 1))
                place = middle + size * (0.40 if form in (BUD, HALF) else 0.80) * rng.uniform(0.7, 1.1) * np.array([math.cos(angle), 0.8 * math.sin(angle)])
                heading, bend = angle + spin * rng.uniform(0.3, 1.0), rng.uniform(1.0, 3.6)
                points, wave, length = [place], rng.uniform(0, TAU), size * rng.uniform(0.55, 1.25)
                for step in range(9):
                    heading += spin * bend * (0.12 + 0.30 * (step / 9) ** 2) + 0.35 * math.sin(0.9 * step + wave)
                    place = place + length / 9 * np.array([math.cos(heading), math.sin(heading)])
                    points.append(place)
                cool, front = rng.random(2) < (0.30, 0.55)
                spread, light = CURL_SPREAD * rng.uniform(0.4, 1.5), CURL_LIGHT * rng.uniform(0.5, 1.3)
                rng.random()  # rastgele sayıların sırasını korur
                yield owner, points, spread, light, cool, front

    def _strands(self, rng, owner, points, spread, light, cool, front):
        path = even_path(points, 0.75 / self.k)
        side, u = normals(path), np.linspace(0, 1, len(path), dtype=np.float32)
        lean, twist, start = rng.uniform(0, TAU), rng.uniform(0.5, 1.1), rng.random()
        for number in range(CURL_STRANDS):
            spot = 2 * (number + rng.uniform(0.1, 0.9)) / CURL_STRANDS - 1
            opened = (0.18 + 0.82 * smoothstep(0.05, 0.8, u)) * np.cos(lean + math.pi * twist * u + 0.5 * spot)
            last = rng.uniform(0.74, 1.05)
            fade = smoothstep(0.0, 0.12, u) * smoothstep(last, last - 0.30, u)
            strength = THREAD_LIGHT * light * (1.6 if number == 1 else rng.uniform(0.25, 0.7)) * fade * 0.75
            same = np.ones(len(u), np.float32)
            rng.random()  # rastgele sayıların sırasını korur
            yield (path + side * (0.5 * THREAD_FAN * spread * spot * opened)[:, None], side, strength.astype(np.float32), u,
                   (start + 0.12 * spot) * same,
                   np.full(len(u), owner, np.int64), np.full(len(u), bool(cool)), np.full(len(u), bool(front)))

    def light(self) -> tuple[np.ndarray, ...]:
        swing = THREAD_SWING * (0.15 + 0.85 * self.share) * np.sin(TAU * (THREAD_WAVES * self.share + self.twist + 0.091))
        place = self.place + self.side * swing[:, None]
        center = np.array([flower[0] for flower in FLOWERS], np.float32)[self.owner]
        angle = np.radians(np.array(FLOWER_TILTS, np.float32))[self.owner]
        x, y = (place - center).T
        place = place + np.stack([-angle * y, angle * x], -1) + np.array(FLOWER_SHIFTS, np.float32)[self.owner]
        shine = (0.5 + 0.5 * np.cos(TAU * (1.2 * self.share + self.twist + 0.273))) ** 3
        return place, self.weight * (1 - 0.5 * THREAD_FLOW + 1.5 * THREAD_FLOW * shine)


class Greenery:
    def __init__(self, k: float):
        self.k, parts = k, []
        self.paths = [(owner, even_path(points, 0.75 / k)) for owner, points, _ in STEMS]
        for (owner, path), (_, _, width) in zip(self.paths, STEMS):
            columns, share = max(4, round(width * k / 0.6)), np.linspace(0, 1, len(path), dtype=np.float32)
            v = np.linspace(-1, 1, columns, dtype=np.float32)
            place = path[:, None] + normals(path)[:, None] * (0.5 * width * v)[None, :, None]
            grain = value_noise(3 * v[None] + owner * 7, path[:, 1:] / 26, SEED + 1)
            lit = (np.exp(-((v + 0.40) / 0.38) ** 2) + 0.45 * np.exp(-((v - 0.85) / 0.2) ** 2))[None] * (0.55 + 0.8 * grain)
            color = STEM_LIGHT * mix(tone(STEM_DARK), tone(STEM_PALE), lit) * (0.45 + 0.75 * share)[:, None, None]
            parts.append(self._part(place, color, 0.75 * width * k / columns, owner, share[:, None]))
        rng = np.random.default_rng((SEED, 4))
        for number, (points, width, shade, light) in enumerate(LEAVES):
            path, wave = even_path(points, 0.75 / k), rng.uniform(0, TAU, 3)
            columns = max(8, round(2 * width * k / 0.6))
            s, v = np.meshgrid(np.linspace(0, 1, len(path), dtype=np.float32), np.linspace(-1, 1, columns, dtype=np.float32), indexing="ij")
            rag = 1 + LEAF_RAG * (np.sin(19 * s + wave[0]) + 0.6 * np.sin(37 * s + wave[1])) * np.sign(v) * np.clip(np.abs(v), 0, 1)
            half = width * 2.6 * s ** 0.75 * (1 - s) ** 0.95 * rag
            place = path[:, None] + normals(path)[:, None] * (half * v)[..., None]
            rib = np.exp(-(v / 0.06) ** 2) + 0.45 * np.abs(np.sin(math.pi * (6.5 * s - 1.8 * np.abs(v)))) ** 12
            edge = np.exp(-((1 - np.abs(v)) * half / 1.1) ** 2)
            wash = value_noise(3 * s + 5 * number, 2.5 * v + 3, SEED + 2)
            lit = 0.10 + 0.55 * wash * (0.65 + 0.35 * np.sign(v + 0.01)) + 0.40 * rib + 0.50 * edge
            dark, pale = LEAF_TONES[shade]
            parts.append(self._part(place, light * mix(tone(dark), tone(pale), lit), 0.75 * 2 * half * k / columns, number % len(FLOWERS), np.full_like(s, 0.6)))
        self.place, self.color, self.owner, self.share = (np.concatenate(part) for part in zip(*parts))
        self.color *= smoothstep(*BASE_FADE, self.place[:, 1])[:, None]
        self._risers(np.random.default_rng((SEED, 3)))

    @staticmethod
    def _part(place, color, area, owner: int, share):
        shape = place.shape[:2]
        paint = color * np.broadcast_to(area, shape)[..., None]
        return (place.reshape(-1, 2).astype(np.float32), paint.reshape(-1, 3).astype(np.float32),
                np.full(shape[0] * shape[1], owner), np.broadcast_to(share, shape).ravel().astype(np.float32))

    def _risers(self, rng) -> None:
        parts = []
        for owner, path in self.paths:
            side, u = normals(path), np.linspace(0, 1, len(path), dtype=np.float32)
            for _ in range(RISERS):
                angle = TAU * (rng.uniform(1.2, 3.0) * u + rng.random())
                offset = RISER_WIDTH * rng.uniform(0.3, 1.0) * np.sin(angle) * (1.3 - 0.7 * u)
                strength = RISER_LIGHT * rng.uniform(0.2, 1.0) * (0.55 + 0.45 * np.cos(angle)) * smoothstep(1.0, 0.95, u) * 0.75
                strength = strength * smoothstep(*BASE_FADE, path[:, 1])
                parts.append((path + side * offset[:, None], strength, u, np.full(len(u), owner), np.full(len(u), rng.random())))
        self.riser_place, self.riser_weight, self.riser_share, self.riser_owner, self.riser_start = (np.concatenate(part) for part in zip(*parts))

    @staticmethod
    def _sway(place, owner, share) -> np.ndarray:
        return place + np.array(FLOWER_SHIFTS, np.float32)[owner] * share[:, None] ** 2

    def light(self):
        share = self.riser_share
        shine = (0.5 + 0.5 * np.cos(TAU * (2.0 * share + self.riser_start + 0.364))) ** 10
        return (self._sway(self.place, self.owner, self.share), self.color,
                self._sway(self.riser_place, self.riser_owner, share), self.riser_weight * (0.224 + 0.768 * shine))


class Rain:
    def __init__(self, k: float):
        rng = np.random.default_rng((SEED, 6))
        step = 0.75 / k
        self.left = np.linspace(*RAIN_SPAN, RAIN_THREADS) + rng.uniform(-9, 9, RAIN_THREADS)
        parts = []
        for number, left in enumerate(self.left):
            end, light = rng.uniform(*RAIN_END), RAIN_LIGHT * rng.uniform(0.25, 1.0)
            y = np.arange(RAIN_TOP, end, step, dtype=np.float32)
            x = left + 1.6 * np.sin(y / rng.uniform(60, 140) + rng.uniform(0, TAU))
            grain = value_noise(y / 38, np.full_like(y, number + 0.5), SEED + 3)
            weight = 0.75 * light * (0.35 + 1.1 * grain) * smoothstep(end, end - 160, y)
            same = np.ones(len(y), np.float32)
            parts.append((x, y, weight, -rng.integers(2, 5) / 11 * same, rng.random() * same, end * same))
            rng.random()  # rastgele sayıların sırasını korur
        self.x, self.y, self.weight, self.bead_shift, self.twist, self.end = (np.concatenate(part).astype(np.float32) for part in zip(*parts))
        self.drips = np.array([drip[1:4] for drip in DRIPS], np.float32)
        self.drip_owner = np.array([drip[0] for drip in DRIPS])
        self.drip_color = np.stack([tone(DRIP_COLORS[drip[4]]) for drip in DRIPS])
        self.drip_stage = (-rng.integers(2, 4, len(DRIPS)) / 11 + rng.random(len(DRIPS))) % 1.0
        self.trail = np.linspace(0, 1, math.ceil(self.drips[:, 2].max() / step), dtype=np.float32)
        angle, far = TAU * 0.618034 * np.arange(36), np.sqrt((np.arange(36) + 0.5) / 36)
        self.disc = np.stack([far * np.cos(angle), far * np.sin(angle)], -1).astype(np.float32)
        self.bead_weight = 1.6 * math.pi * (DRIP_BEAD * k) ** 2 / 36
        self.k = k

    def threads(self):
        length = self.end - RAIN_TOP + 220
        behind = RAIN_TOP + length * ((self.bead_shift + self.twist) % 1.0) - self.y
        glow = np.where(behind >= 0, np.exp(-np.abs(behind) / RAIN_TAIL), np.exp(-np.abs(behind) / 2.0))
        x = self.x + RAIN_SWING * np.sin(TAU * (self.twist - 0.091) + self.y / 170) * smoothstep(RAIN_TOP, 500, self.y)
        return np.stack([x, self.y], -1), self.weight * (1 + RAIN_BEAD / RAIN_LIGHT * 0.5 * glow)

    def drops(self) -> tuple[np.ndarray, np.ndarray]:
        grown, falling = np.clip(self.drip_stage / 0.62, 0, 1) ** 1.6, np.clip((self.drip_stage - 0.62) / 0.38, 0, 1)
        origin, length = self.drips[:, :2] + np.array(FLOWER_SHIFTS)[self.drip_owner], self.drips[:, 2] * grown
        y = self.trail * self.drips[:, 2:3]
        light = (0.22 + 0.9 * np.exp(-np.maximum(length[:, None] - y, 0) / 16)) * (y < length[:, None]) * ((1 - falling) ** 1.5 * DRIP_LIGHT)[:, None]
        line = np.stack(np.broadcast_arrays(origin[:, :1], origin[:, 1:] + y), -1)
        drop = origin + np.stack([np.zeros(len(length)), length + DRIP_FALL * falling ** 2], -1)
        stretch = np.stack([1 - 0.35 * falling, 1 + 1.4 * falling], -1) * DRIP_BEAD
        bead = drop[:, None] + self.disc[None] * stretch[:, None]
        strength = DRIP_LIGHT * smoothstep(0, 0.15, self.drip_stage) * smoothstep(1.0, 0.75, falling)
        bead_light = np.broadcast_to((self.bead_weight * strength)[:, None], bead.shape[:2])
        place = np.concatenate([line.reshape(-1, 2), bead.reshape(-1, 2)])
        color = [(part[..., None] * self.drip_color[:, None]).reshape(-1, 3) for part in (0.75 * light, bead_light)]
        return place, np.concatenate(color)


class Mist:
    def __init__(self, x: np.ndarray, y: np.ndarray):
        u, w = x / FRAME_WIDTH + 3, y / FRAME_WIDTH + 3
        first, second = fbm(u * 1.6, w * 1.6, 4, 21), fbm(u * 1.6 + 5.2, w * 1.6 + 1.3, 4, 23)
        self.wide = fbm(u * 1.5 + 1.4 * first, w * 1.0 + 1.2 * second, 4, 25)
        self.thin = fbm(u * 2.4 + 1.6 * second, w * 1.0 - 0.8 * first + 2, 4, 29)
        self.drift = fbm(u * 2, w * 2, 3, 31) - 0.5, fbm(u * 2 + 3.3, w * 2, 3, 37) - 0.5
        self.aura = np.exp(-((x - 285) / 270) ** 4 - ((y - 470) / 440) ** 4)
        self.halo = np.zeros(x.shape, np.float32)
        for (left, top), size, axis, _, form, *_ in FLOWERS:
            if form in (OPEN, SIDE):
                middle = top + (0.4 * size * axis[1] if form == SIDE else 0)
                far = np.maximum(np.hypot(x - left, y - middle) - 0.7 * size, 0)
                self.halo += np.exp(-far ** 2 / (2 * (0.4 * SMOKE_REACH * FRAME_WIDTH) ** 2))
        self.halo = np.clip(self.halo, 0, 1.2)
        self.color = mix(tone(SMOKE_BLUE), tone(SMOKE_GREY), smoothstep(0.38, 0.66, fbm(u * 1.8 + 9, w * 1.8, 3, 43)))
        self.leaves = self._ghost_leaves(x, y) * self.aura[..., None]

    @staticmethod
    def _ghost_leaves(x: np.ndarray, y: np.ndarray) -> np.ndarray:
        rng, image = np.random.default_rng((SEED, 7)), np.zeros((*x.shape, 3), np.float32)
        step_x, step_y = x[0, 1] - x[0, 0], y[1, 0] - y[0, 0]
        for number in range(GHOST_LEAVES):
            left, top = rng.uniform(-10, 570), 60 + 880 * rng.random() ** 0.62
            size, angle, plump = rng.uniform(16, 38), rng.uniform(0, TAU), rng.uniform(0.42, 0.75)
            light = rng.uniform(0.25, 1.0) * (0.45 + 0.55 * smoothstep(250, 760, top))
            shade = tone(GHOST_LEAF_TONES[rng.choice(3, p=(0.56, 0.32, 0.12))])
            across, down = int((left - x[0, 0]) / step_x), int((top - y[0, 0]) / step_y)
            wide, high = math.ceil(size / step_x) + 1, math.ceil(size / step_y) + 1
            rows, columns = slice(max(0, down - high), max(0, down + high)), slice(max(0, across - wide), max(0, across + wide))
            dx, dy = x[rows, columns] - left, y[rows, columns] - top
            if not dx.size:
                continue
            along = (dx * math.cos(angle) + dy * math.sin(angle)) / size
            side = (dy * math.cos(angle) - dx * math.sin(angle)) / size
            width = plump * np.clip(1 - along ** 2, 0, 1) ** 0.7 * (1 + 0.12 * np.sin(9 * along + number))
            inside = smoothstep(1.0, 0.80, np.abs(side) / np.maximum(width, 0.02))
            rib = np.exp(-(side / 0.05) ** 2)
            cover = inside * (0.75 * light)
            glow = inside * light * (0.45 + 0.50 * np.clip(0.5 - side / np.maximum(width, 0.05) * 0.6, 0, 1) + 0.35 * rib)
            image[rows, columns] = image[rows, columns] * (1 - cover)[..., None] + glow[..., None] * shade
        return GHOST_LEAF_LIGHT * 2 * image

    def light(self) -> np.ndarray:
        along, across = self.drift
        veil = 0.5 + 0.5 * np.cos(TAU * SMOKE_LINES[0] * self.wide + 1.6 * (0.841 * along - 0.541 * across) + 0.571)
        wisp = (0.5 + 0.5 * np.cos(TAU * SMOKE_LINES[1] * self.thin + 1.4 * (0.841 * across + 0.541 * along) + 1.142)) ** 4
        strength = SMOKE_LIGHT * self.aura * (0.16 + 0.60 * veil ** 2 + 0.36 * wisp * veil)
        smoke = self.color * strength[..., None] + self.leaves * (0.55 + 0.65 * veil)[..., None]
        halo = HALO_LIGHT * self.halo[..., None] ** 2 * tone(HALO_COLOR)
        return (smoke + halo).astype(np.float32)


class Scene:
    def __init__(self, width: int, height: int):
        self.width, self.height = width, height
        self.k = width / (FRAME_WIDTH * VIEW_WIDTH)
        self.flowers = [Flower(number, self.k) for number in range(len(FLOWERS))]
        self.threads, self.greenery, self.rain = Threads(self.k), Greenery(self.k), Rain(self.k)
        rows, columns = math.ceil(height / CELL_SAMPLES[1]), math.ceil(width / CELL_SAMPLES[0])
        x = ((np.arange(columns) + 0.5) * CELL_SAMPLES[0] - width / 2) / self.k + CAMERA_CENTER[0]
        y = ((np.arange(rows) + 0.5) * CELL_SAMPLES[1] - height / 2) / self.k + CAMERA_CENTER[1]
        self.mist = Mist(*np.meshgrid(x.astype(np.float32), y.astype(np.float32)))
        rng = np.random.default_rng((SEED, 5))
        owner = rng.choice((2, 3, 4, 5, 6, 7), SPARKLES, p=(0.08, 0.07, 0.20, 0.23, 0.21, 0.21))
        angle, far = rng.uniform(0, TAU, SPARKLES), rng.uniform(0.35, 1.45, SPARKLES)
        far = far * np.array([flower[1] for flower in FLOWERS])[owner]
        center = np.array([flower[0] for flower in FLOWERS])[owner]
        self.sparkle_place = center + far[:, None] * np.stack([np.cos(angle), 0.9 * np.sin(angle)], -1)
        self.sparkle_glow = (0.5 + 0.5 * np.cos(TAU * (rng.random(SPARKLES) - rng.integers(3, 7, SPARKLES) / 11))) ** 7
        self.sparkle_size = rng.uniform(*SPARKLE_SIZE, SPARKLES)

    def project(self, place: np.ndarray) -> tuple[np.ndarray, np.ndarray]:
        return ((place[:, 0] - CAMERA_CENTER[0]) * self.k + self.width / 2, (place[:, 1] - CAMERA_CENTER[1]) * self.k + self.height / 2)

    def _gather(self, place: np.ndarray, weight: np.ndarray) -> np.ndarray:
        return gather(*self.project(place), weight, self.width, self.height)

    def render(self) -> tuple[np.ndarray, np.ndarray]:
        mist = self.mist.light()
        mist = np.repeat(np.repeat(mist, CELL_SAMPLES[1], 0)[:self.height], CELL_SAMPLES[0], 1)[:, :self.width]
        self.image = mist.reshape(-1, 3).copy()
        self.kind = np.full(len(self.image), SMOKE_M, np.uint8)
        self.image += ramp(self._gather(*self.rain.threads()), COOL_THREAD)
        place, color, riser_place, riser = self.greenery.light()
        green = np.stack([self._gather(place, color[:, i]) for i in range(3)], -1)
        level = green.max(axis=1)
        self.image = self.image * (1 - 0.8 * np.clip(3 * level, 0, 1))[:, None] + green
        self.kind[level > 0.05] = STEM_M
        cool, front = self.threads.cool, self.threads.front
        place, weight = self.threads.light()
        self._glow_lines(place, weight, cool, ~front, (riser_place, riser))
        for number in range(len(FLOWERS)):
            self._flower(number)
        self._glow_lines(place, weight, cool, front)
        place, color = self.rain.drops()
        drops = np.stack([self._gather(place, color[:, i]) for i in range(3)], -1)
        self.image += drops
        self.kind[drops.max(axis=1) > 0.15] = THREAD_M
        self._sparkle()
        return self.image.reshape(self.height, self.width, 3), self.kind.reshape(self.height, self.width)

    def _glow_lines(self, place, weight, cool, chosen, extra=None) -> None:
        gold, pale = chosen & ~cool, chosen & cool
        warm, cold = self._gather(place[gold], weight[gold]), self._gather(place[pale], weight[pale])
        if extra:
            warm = warm + self._gather(*extra)
        light = warm + cold
        self.image = self.image * np.clip(1 - 0.35 * light, 0.35, 1)[:, None] + ramp(warm, GOLD_THREAD) + ramp(cold, COOL_THREAD)
        self.kind[light > 0.12] = THREAD_M

    def _flower(self, number: int) -> None:
        flower, angle = self.flowers[number], math.radians(FLOWER_TILTS[number])
        center = np.array(flower.center, np.float32) + np.array(FLOWER_SHIFTS[number], np.float32)
        (left, right), (top, bottom) = self.project(center[None] + flower.reach * np.array([[-1], [1]], np.float32))
        left, right = max(0, int(left)), min(self.width, int(right) + 1)
        top, bottom = max(0, int(top)), min(self.height, int(bottom) + 1)
        x = (np.arange(left, right, dtype=np.float32) + 0.5 - self.width / 2) / self.k + CAMERA_CENTER[0] - center[0]
        y = (np.arange(top, bottom, dtype=np.float32) + 0.5 - self.height / 2) / self.k + CAMERA_CENTER[1] - center[1]
        x, y = np.meshgrid(x, y)
        x, y = x + angle * y, y - angle * x
        dx, dy = silk(x, y, flower.size, number)
        seen, data = flower.sample(x - dx, y - dy)
        target = (np.arange(top, bottom)[:, None] * self.width + np.arange(left, right)).ravel()[seen]
        self._light_petals(target, data, number)

    def _light_petals(self, target, data, number: int) -> None:
        alpha = data[:, 3]
        far = data[:, 7] / np.maximum(alpha, 1e-3)
        rim = data[:, 4] * (1 - 0.5 * RIM_FLOW) - 1.3 * RIM_FLOW * (0.142 * data[:, 5] + 0.990 * data[:, 6])
        rim = np.maximum(rim, 0.1 * data[:, 4])
        body = data[:, :3] * (1 + FLOWER_WARMTH[number] * (0.5 + 1.4 * np.exp(-(far / 0.42) ** 2)))[:, None]
        lines = RIM_LIGHT * rim + VEIL_LINES * data[:, 8]
        self.image[target] = self.image[target] * (1 - 0.98 * alpha)[:, None] + body + lines[:, None] * tone(RIM_COLOR)
        self.kind[target[alpha > 0.35]] = PETAL_M

    def _star(self, x: float, y: float, size: float, light: float, color: np.ndarray) -> None:
        arm = size * self.k
        reach = math.ceil(1.5 * arm)
        left, right = max(0, int(x) - reach), min(self.width, int(x) + reach + 1)
        top, bottom = max(0, int(y) - reach), min(self.height, int(y) + reach + 1)
        if left >= right or top >= bottom or light < 0.03:
            return
        dx = np.abs(np.arange(left, right) + 0.5 - x)[None]
        dy = np.abs(np.arange(top, bottom) + 0.5 - y)[:, None]
        thin = max(0.6, SPARKLE_WIDTH * self.k)
        star = np.exp(-(dy / thin) ** 2 - (dx / (0.55 * arm)) ** 2) + np.exp(-(dx / thin) ** 2 - (dy / (0.55 * arm)) ** 2)
        star = (light * (star + 0.9 * np.exp(-(dx ** 2 + dy ** 2) / (2.8 * self.k) ** 2))).ravel().astype(np.float32)
        target = (np.arange(top, bottom)[:, None] * self.width + np.arange(left, right)).ravel()
        self.image[target] += star[:, None] * color
        self.kind[target[star > 0.35]] = SPARK_M

    def _sparkle(self) -> None:
        x, y = self.project(self.sparkle_place)
        for i in np.flatnonzero(self.sparkle_glow > 0.03):
            glow = float(self.sparkle_glow[i])
            self._star(x[i], y[i], self.sparkle_size[i] * (0.45 + 0.55 * glow), SPARKLE_LIGHT * glow, tone(SPARKLE_COLOR))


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
        glow = np.maximum(glow * np.array(BLOOM_TINT, np.float32) * GLOW_INTENSITY - 0.003, 0)
        (low, part), (left, share) = self.lerp
        glow = glow[low] * (1 - part)[:, None, None] + glow[low + 1] * part[:, None, None]
        return glow[:, left] * (1 - share)[None, :, None] + glow[:, left + 1] * share[None, :, None]

    def _cells(self, image: np.ndarray, kind: np.ndarray):
        across, down = CELL_SAMPLES
        if image.shape[:2] != self.sample[::-1]:
            surface = pygame.surfarray.make_surface((np.clip(image, 0, 1) * 255).astype(np.uint8).transpose(1, 0, 2))
            surface = pygame.transform.smoothscale(surface, self.sample)
            image = pygame.surfarray.array3d(surface).transpose(1, 0, 2).astype(np.float32) / 255.0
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
        color = color * BRIGHTNESS
        peak = np.maximum(color.max(axis=-1, keepdims=True), 1e-6)
        shown = np.where(peak > 0.75, 1 - 0.25 * np.exp(-(np.maximum(peak, 0.75) - 0.75) / 0.25), peak)
        soft = np.where(color > 0.75, 1 - 0.25 * np.exp(-(np.maximum(color, 0.75) - 0.75) / 0.25), color)
        return 0.5 * (color * (shown / peak) + soft)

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
                 (f"flowers {len(FLOWERS)}   rain {RAIN_THREADS}", HUD_DIM),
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
