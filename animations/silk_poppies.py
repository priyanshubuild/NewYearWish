from __future__ import annotations

import math
import os
from pathlib import Path

import numpy as np
import pygame


WIDTH, HEIGHT = 1080, 1920
BACKGROUND = (0, 0, 0)
SEED = 47
VIEW_WIDTH = 1.0

FRAME_WIDTH = 640.0
CAMERA_CENTER = (318.0, 478.0)

SPRITE_DETAIL = 1.35

APRICOT, RUST, BLUSH, CREAM, ICE, EMBER, PLUM, SLATE, IVORY, COPPER = range(10)
FLOWERS = (
    ((318, 200), -90, 0, (
        ((310, 196), -120, 134, 34, CREAM, 0.78),
        ((324, 196), -58, 136, 34, CREAM, 0.78),
        ((318, 200), -90, 162, 40, CREAM, 0.98),
        ((330, 200), -46, 96, 34, APRICOT, 0.72),
        ((304, 200), -132, 94, 34, APRICOT, 0.82),
        ((312, 206), -100, 128, 26, CREAM, 1.12))),
    ((214, 224), -140, 1, (
        ((216, 220), -74, 158, 26, BLUSH, 0.76),
        ((206, 222), 142, 168, 36, BLUSH, 0.72),
        ((212, 222), -112, 184, 40, APRICOT, 0.84),
        ((206, 224), 172, 176, 40, BLUSH, 0.90),
        ((210, 222), -146, 182, 44, APRICOT, 0.86),
        ((206, 222), 156, 142, 30, BLUSH, 1.00),
        ((214, 222), -106, 168, 36, BLUSH, 0.98),
        ((212, 224), -160, 154, 46, RUST, 0.92),
        ((216, 226), -88, 150, 30, BLUSH, 1.10),
        ((214, 226), -126, 142, 44, APRICOT, 1.10))),
    ((414, 218), -45, 1, (
        ((420, 216), -72, 172, 30, APRICOT, 0.80),
        ((422, 220), 34, 162, 32, PLUM, 0.70),
        ((420, 218), -44, 190, 38, APRICOT, 0.92),
        ((422, 220), 6, 164, 36, PLUM, 0.84),
        ((420, 216), -58, 158, 34, BLUSH, 0.95),
        ((418, 218), -20, 166, 38, RUST, 0.90),
        ((412, 218), -94, 164, 22, CREAM, 1.10),
        ((420, 222), 16, 122, 34, PLUM, 1.00),
        ((416, 220), -50, 140, 42, APRICOT, 1.06))),
    ((318, 350), -90, 0, (
        ((326, 330), -48, 132, 34, BLUSH, 0.70),
        ((312, 336), -134, 112, 36, BLUSH, 0.78),
        ((318, 330), -90, 150, 44, APRICOT, 0.80),
        ((296, 300), -118, 92, 46, APRICOT, 0.86),
        ((340, 298), -58, 92, 46, APRICOT, 0.86),
        ((318, 296), -94, 92, 48, CREAM, 0.88),
        ((284, 308), -152, 52, 52, APRICOT, 0.96),
        ((350, 304), -30, 54, 52, APRICOT, 0.92),
        ((302, 302), -104, 66, 56, APRICOT, 1.00),
        ((336, 306), -72, 64, 56, CREAM, 0.96),
        ((326, 356), -62, 104, 34, RUST, 0.92),
        ((304, 354), -126, 82, 38, BLUSH, 0.98),
        ((316, 358), -94, 92, 40, APRICOT, 1.12))),
    ((172, 378), 90, 2, (
        ((190, 388), 26, 142, 36, EMBER, 0.72),
        ((180, 386), 98, 150, 25, EMBER, 0.86),
        ((190, 388), 66, 194, 32, EMBER, 1.00),
        ((184, 374), -44, 122, 48, ICE, 0.82),
        ((170, 376), -98, 126, 56, CREAM, 0.84),
        ((164, 378), -164, 124, 46, ICE, 0.90),
        ((166, 384), 144, 128, 46, ICE, 1.02),
        ((186, 384), -14, 74, 48, ICE, 0.98),
        ((174, 390), 104, 80, 58, ICE, 1.08))),
    ((466, 376), 90, 3, (
        ((450, 390), 166, 170, 34, EMBER, 0.98),
        ((458, 392), 112, 158, 30, EMBER, 0.78),
        ((460, 394), 88, 186, 28, EMBER, 0.98),
        ((474, 368), -44, 130, 46, ICE, 0.78),
        ((460, 374), -110, 126, 54, CREAM, 0.84),
        ((474, 380), -6, 120, 40, ICE, 0.88),
        ((468, 390), 14, 134, 32, ICE, 1.10),
        ((452, 384), -164, 86, 50, ICE, 1.04),
        ((456, 392), 142, 72, 50, ICE, 1.10))),
)
STAMEN_LAYERS = {4: 8, 5: 8}
PLEATS, PLEAT_DEPTH, PLEAT_LIGHT = 32.0, 0.42, 0.55
RUFFLE, FRILL, FRILL_COUNT = 0.085, 0.075, 7.0
PETAL_NOTCH, PETAL_CUP, PETAL_BEND = 0.26, 0.16, 9.0
RIM_OVERLAP, LAYER_STEP = 0.55, 17.0
FOLD_SHADOW = 0.82
SUPERSAMPLE, POINT_DENSITY = 2, 1.4

STAMENS, STAMEN_REACH, STAMEN_FLAT = 210, (18.0, 44.0), {4: (1.0, 0.86), 5: (0.80, 1.0)}
ANTHER_SIZE, PISTIL_SIZE = 2.5, 13.0

PETAL_LIGHT, RIM_WIDTH, RIM_LIGHT, RIM_FLOW = 1.08, 1.5, 0.42, 0.45
SILK, SILK_LIGHT = 4.2, 0.17
FLOWER_SHIFTS = ((-1.62, 1.20), (2.91, 0.88), (-0.26, -1.77), (-2.74, 0.26), (2.04, 1.60), (1.43, -1.30))
FLOWER_TILTS = (0.04, 1.22, -0.82, -0.68, 1.27, -0.13)
SILK_ANGLES = (5.14, 0.56, 2.26, 3.96, 5.66, 1.07)

STEMS = (
    (1, ((354, 955), (308, 765), (282, 600), (270, 420), (250, 290), (212, 224)), 9.0),
    (0, ((322, 962), (318, 765), (320, 580), (320, 380), (318, 200)), 9.0),
    (2, ((286, 952), (328, 765), (354, 600), (366, 420), (392, 300), (416, 220)), 10.0),
    (3, ((306, 966), (314, 765), (312, 600), (314, 450), (318, 350)), 9.0),
    (4, ((372, 944), (302, 765), (262, 620), (210, 480), (172, 378)), 8.0),
    (4, ((338, 962), (310, 765), (280, 610), (236, 470), (172, 378)), 9.5),
    (5, ((266, 944), (334, 765), (378, 610), (412, 470), (466, 376)), 9.0),
    (5, ((298, 960), (326, 765), (364, 600), (396, 460), (466, 376)), 8.5),
)
NECK_OWNERS, NECK_SHARE = (1, 2), 0.93
STEM_LIGHT, STEM_SHINE = 1.20, 0.55
BASE_FADE = (1010, 880)

TIE, TIE_WIDTH = (318.0, 762.0), 34.0
BACK_SHEETS = (
    (((62, 500), (108, 452), (318, 440), (532, 452), (578, 498)), SLATE, 0.62),
    (((84, 482), (150, 490), (318, 470), (486, 490), (556, 476)), IVORY, 0.60),
)
FRONT_SHEETS = (
    (((232, 846), (276, 880), (326, 862), (368, 884), (412, 842)), IVORY, 0.80),
    (((222, 836), (262, 866), (312, 842), (362, 868), (420, 830)), SLATE, 0.92),
    (((90, 510), (150, 572), (236, 598), (318, 640), (356, 690)), IVORY, 0.92),
    (((286, 690), (330, 632), (410, 584), (496, 562), (552, 504)), IVORY, 0.95),
    (((70, 508), (124, 584), (206, 622), (292, 668), (356, 722)), SLATE, 0.95),
    (((262, 726), (326, 664), (420, 616), (512, 580), (570, 506)), SLATE, 1.08),
)
SHEET_FOLDS, SHEET_DEPTH, SHEET_CREASE, SHEET_LIGHT = 13.0, 12.0, 11.0, 1.02
RIBBONS = (
    (((318, 762), (270, 722), (208, 716), (200, 748), (254, 772), (318, 766)), 42.0, 6),
    (((318, 762), (364, 718), (426, 708), (440, 740), (386, 770), (318, 766)), 42.0, 6),
    (((318, 766), (292, 806), (296, 850), (258, 914)), 33.0, 3),
    (((318, 766), (346, 812), (338, 862), (380, 926)), 33.0, 3),
    (((280, 764), (300, 770), (336, 770), (356, 762)), 26.0, 12),
    (((306, 750), (316, 757), (321, 768), (318, 782)), 25.0, 20),
)
RIBBON_LIGHT = 1.05

DUST, DUST_LIGHT, DUST_SIZE = 90, 1.5, (0.9, 1.9)
DUST_RISE, DUST_DRIFT = (120.0, 330.0), 34.0
SPARKLES, SPARKLE_LIGHT, SPARKLE_SIZE = 46, 2.0, (7.0, 18.0)
SPARKLE_WIDTH = 0.95

SMOKE_LIGHT, SMOKE_LINES = 0.62, (2, 5)
HALO_LIGHT = 0.10

PALETTES = (
    ((255, 236, 186), (252, 196, 104), (222, 116, 50), (244, 160, 92), (255, 196, 118)),
    ((255, 226, 160), (246, 170, 74), (190, 72, 28), (212, 104, 56), (240, 168, 116)),
    ((255, 224, 176), (240, 172, 116), (214, 116, 78), (232, 156, 132), (248, 206, 190)),
    ((255, 186, 74), (252, 210, 128), (247, 221, 173), (233, 208, 170), (252, 229, 188)),
    ((228, 206, 140), (206, 208, 198), (182, 204, 216), (176, 204, 222), (222, 238, 248)),
    ((150, 60, 10), (255, 176, 26), (222, 104, 34), (190, 84, 48), (226, 150, 112)),
    ((255, 206, 92), (232, 122, 44), (166, 56, 38), (164, 72, 72), (222, 142, 138)),
    ((58, 78, 104), (74, 100, 130), (88, 118, 150), (104, 136, 168), (150, 182, 208)),
    ((196, 172, 138), (218, 198, 164), (232, 216, 186), (240, 228, 204), (252, 244, 224)),
    ((150, 58, 28), (206, 96, 48), (226, 122, 66), (240, 150, 92), (250, 184, 130)),
)
SHADE_COLOR = (44, 20, 22)
RIM_COLOR = (255, 240, 220)
STAMEN_DARK, STAMEN_GOLD, PISTIL_COLOR = (116, 84, 30), (255, 230, 150), (226, 232, 110)
STEM_DARK, STEM_PALE, STEM_GLOW = (52, 74, 58), (142, 168, 138), (255, 206, 130)
SMOKE_COOL, SMOKE_WARM = (40, 62, 92), (104, 58, 40)
HALO_COLOR, SPARKLE_COLOR, DUST_COLOR = (150, 80, 36), (255, 244, 226), (255, 206, 120)

CHAR_SIZE = 6.75
LINE_HEIGHT = 0.90
BOLD = True
CELL_SAMPLES = (3, 5)
CELL_FILL = 0.58
BRIGHTNESS = 1.22
SHARPNESS = 0.75
GLOW_INTENSITY = 0.973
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
BLOOM_THRESHOLD = 0.36
BLOOM_CEILING = 1.1
BLOOM_TINT = (1.0, 0.84, 0.66)

SMOKE_M, STEM_M, PAPER_M, PETAL_M, THREAD_M, SPARK_M = range(6)
WORDS = {
    SMOKE_M: "dream",
    STEM_M: "stem",
    PAPER_M: "bouquet",
    PETAL_M: "silkpoppy",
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


def palette_color(palette: int, s: np.ndarray) -> np.ndarray:
    return np.stack([np.interp(s, (0.0, 0.24, 0.55, 0.82, 1.0), [tone(step)[i] for step in PALETTES[palette]]) for i in range(3)], -1).astype(np.float32)


def fan_petal(s, v, wave, length: float, spread: float, heading: float):
    reach = spread * v
    fold = value_noise(PLEATS * reach + 7 * wave[0] + 0.5 * np.sin(4 * s + wave[1]), 1.3 * s + wave[2], SEED)
    fine = value_noise(2.3 * PLEATS * reach + 5 * wave[3], 2.0 * s + wave[4], SEED + 1)
    folds = 0.7 * fold + 0.3 * fine
    broad = 2.6 * (value_noise(3.4 * reach + 9 * wave[0], 1.5 * s + wave[1], SEED + 3) - 0.5) + 0.5 * np.sin(4.2 * reach + wave[0] + 1.4 * s)
    frill = 3.2 * (value_noise(FRILL_COUNT * reach + 11 * wave[2], 2.2 * s + wave[3], SEED + 4) - 0.5)
    across = reach[:1]
    jagged = value_noise(4.5 * across + 13 * wave[1], 0 * across, SEED + 5) - 0.5 + 0.45 * (value_noise(17 * across + 3 * wave[5], 0 * across, SEED + 6) - 0.5)
    rim = length * (1 - 0.34 * np.abs(v) ** 3.5) * (1 + (PETAL_NOTCH * jagged + 0.05 * (folds - 0.5)) * s ** 3)
    height = length * (PETAL_CUP * (np.sin(math.pi * 0.9 * s) - 0.5 * v ** 2 * s)
                       + RUFFLE * broad * s ** 1.3 + FRILL * frill * s ** 4)
    height = height + PLEAT_DEPTH * length / PLEATS * (folds - 0.5) * 2 * s ** 0.8
    out = 0.02 * length + s * rim - RIM_OVERLAP * length * (RUFFLE * broad * s ** 3 + FRILL * frill * s ** 6)
    bend = math.radians(PETAL_BEND) * (math.sin(wave[4]) * s ** 2 + 0.8 * s * np.sin(2.6 * s + 2.2 * reach + wave[5]) + 0.7 * frill * s ** 5)
    angle = heading + reach * (0.70 + 0.30 * np.sin(math.pi / 2 * s)) + bend
    place = np.stack([out * np.cos(angle), out * np.sin(angle), height], -1).astype(np.float32)
    border = np.minimum((1 - np.abs(v)) * spread * s * length, (1 - s) * length)
    return place, folds, border


class Layer:
    def __init__(self, center, reach: float, detail: float):
        self.center, self.reach, self.detail = np.asarray(center, np.float64), reach, detail
        self.side = math.ceil(2 * reach * detail)
        self.fine, self.scale = self.side * SUPERSAMPLE, detail * SUPERSAMPLE
        self.image = np.zeros((self.fine ** 2, 7), np.float32)
        self.height = np.full(self.fine ** 2, -np.inf, np.float32)
        self.top = np.empty(self.fine ** 2, np.int64)

    def _finish(self) -> None:
        self._shade_folds(self.fine, self.scale)
        self.layers = self.image.reshape(self.side, SUPERSAMPLE, self.side, SUPERSAMPLE, 7).mean(axis=(1, 3)).reshape(-1, 7)
        solid = self.layers[:, 3] > 0
        self.near = solid.copy()
        for step in (1, self.side, self.side + 1):
            self.near[:-step] |= solid[step:]
        self.image = self.height = self.top = None

    def _cover(self, place, paint, scale: float) -> None:
        fine = self.side * SUPERSAMPLE
        cell = ((place[:, :2] + self.reach) * scale).astype(np.int64)
        inside = ((cell >= 0) & (cell < fine)).all(axis=1)
        place, paint, cell = place[inside], paint[inside], cell[inside]
        flat, order = cell[:, 1] * fine + cell[:, 0], np.argsort(place[:, 2], kind="stable")
        self.top[flat[order]] = order
        chosen = order[(self.top[flat[order]] == order) & (place[order, 2] >= self.height[flat[order]])]
        self.image[flat[chosen]], self.height[flat[chosen]] = paint[chosen], place[chosen, 2]

    def _shade_folds(self, fine: int, scale: float) -> None:
        filled = np.flatnonzero(np.isfinite(self.height))
        if not len(filled):
            return
        tall = self.height[filled] - self.height[filled].min()
        depth = np.zeros((fine, fine, 2), np.float32)
        depth.reshape(-1, 2)[filled] = np.stack([tall, np.ones_like(tall)], -1)
        dark = np.zeros(len(filled), np.float32)
        for radius, reach, weight in ((1.6, 9.0, 0.50), (6.0, 26.0, 0.75)):
            soft = soft_blur(depth, max(1, round(radius * scale))).reshape(-1, 2)[filled]
            dark += weight * np.clip((soft[:, 0] / np.maximum(soft[:, 1], 1e-3) - tall) / reach, 0, 1)
        dark = np.clip(dark, 0, 1)[:, None] * FOLD_SHADOW
        self.image[filled, :3] *= 1 - dark * np.array([0.78, 0.94, 0.98], np.float32)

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


class Flower(Layer):
    def __init__(self, number: int, detail: float):
        self.number, petals = number, FLOWERS[number][3]
        ends = np.array([np.array(base) + size * np.array([math.cos(a), math.sin(a)])
                         for base, turn, size, wide, *_ in petals for a in np.radians((turn - wide, turn, turn + wide))])
        ends = np.concatenate([ends, [petal[0] for petal in petals]])
        low, high = ends.min(axis=0), ends.max(axis=0)
        super().__init__((low + high) / 2, float((high - low).max()) / 2 + 26, detail)
        scale = self.scale
        rng = np.random.default_rng((SEED, 10, number))
        for layer, petal in enumerate(petals):
            self._petal(petal, layer, rng.uniform(0, TAU, 6).tolist(), scale)
            if STAMEN_LAYERS.get(number) == layer:
                self._stamens(layer, scale)
        self._finish()

    def _petal(self, petal, layer: int, wave, scale: float) -> None:
        base, turn, size, wide, palette, light = petal
        heading, spread, dense = math.radians(turn), math.radians(wide), POINT_DENSITY
        rows, columns = max(20, round(dense * size * scale)), max(12, round(2.2 * dense * spread * size * scale))
        s, v = np.meshgrid(np.linspace(0, 1, rows, dtype=np.float32), np.linspace(-1, 1, columns, dtype=np.float32), indexing="ij")
        place, folds, border = fan_petal(s, v, wave, size, spread, heading)
        facing = surface_normals(place) @ (np.array((-0.42, -0.60, 0.68), np.float32))
        shade = np.clip(0.30 + 0.80 * facing, 0, 1.1) * (0.55 + 0.45 * smoothstep(0.0, 0.35, s))
        shade = shade * (1 + PLEAT_LIGHT * 2 * (folds - 0.5) * smoothstep(0.04, 0.30, s)) * light
        blend = np.clip(s + 0.30 * (folds - 0.5) * smoothstep(0.1, 0.5, s) + 0.05 * math.sin(wave[5]), 0, 1)
        paint = np.empty((*s.shape, 7), np.float32)
        color = mix(tone(SHADE_COLOR), palette_color(palette, blend), smoothstep(0.0, 0.62, shade))
        paint[..., :3] = PETAL_LIGHT * color * (0.20 + 0.90 * shade)[..., None]
        gleam = 0.35 + 0.65 * np.sin(5 * spread * v + wave[4]) ** 2
        rim = np.exp(-(border / RIM_WIDTH) ** 2) * gleam * smoothstep(0.45, 0.85, s) * light
        swirl = wave[3] + 2.2 * v
        paint[..., 3], paint[..., 4] = 1, rim
        paint[..., 5], paint[..., 6] = rim * np.cos(swirl), rim * np.sin(swirl)
        place = place + np.array([*(np.array(base) - self.center), LAYER_STEP * layer], np.float32)
        self._cover(place.reshape(-1, 3), paint.reshape(-1, 7), scale)

    def _stamens(self, layer: int, scale: float) -> None:
        rng, (heart, flat) = np.random.default_rng((SEED, 11, self.number)), (FLOWERS[self.number][0], STAMEN_FLAT[self.number])
        around, far = rng.uniform(0, TAU, STAMENS), rng.uniform(0, 1, STAMENS) ** 0.7
        reach = (STAMEN_REACH[0] + (STAMEN_REACH[1] - STAMEN_REACH[0]) * far)
        ends = reach[:, None] * np.stack([flat[0] * np.cos(around), flat[1] * np.sin(around)], -1)
        shine, level = rng.uniform(0.55, 1.1, STAMENS), LAYER_STEP * layer + 34
        s = np.linspace(0.2, 1, max(8, round(1.3 * STAMEN_REACH[1] * scale)))[None, :, None]
        thread = ends[:, None] * s + 0.10 * ends[:, None, ::-1] * np.array([-1, 1]) * np.sin(math.pi * s)
        self._specks(thread, level + 5 * s[..., 0] - 0.10 * reach[:, None], 0.55 * shine[:, None] * np.ones(s.shape[1]), heart, scale)
        side = max(3, round(2 * ANTHER_SIZE * scale))
        u, w = (part.ravel() for part in np.meshgrid(np.linspace(-1, 1, side), np.linspace(-1, 1, side)))
        inside = u ** 2 + w ** 2 <= 1
        u, w = u[inside], w[inside]
        head = ends[:, None] + ANTHER_SIZE * np.stack([u, 0.8 * w], -1)[None]
        ball = np.clip(0.75 - 0.30 * u - 0.45 * w, 0.15, 1.3)
        self._specks(head, level + 7 - 0.10 * reach[:, None] + 2 * (1 - u ** 2 - w ** 2), shine[:, None] * ball, heart, scale)
        side = max(8, round(2.6 * PISTIL_SIZE * scale))
        u, w = (part.ravel() for part in np.meshgrid(np.linspace(-1, 1, side), np.linspace(-1, 1, side)))
        far, angle = np.hypot(u, w), np.arctan2(w, u)
        inside = far < 0.88 + 0.12 * np.cos(9 * angle)
        u, w, far, angle = u[inside], w[inside], far[inside], angle[inside]
        ball = (0.55 + 0.5 * np.cos(4.5 * angle) ** 8 * smoothstep(0.1, 0.4, far)) * np.clip(1 - 0.35 * u - 0.45 * w, 0.3, 1.5) * (1 - 0.35 * far ** 3)
        self._specks(PISTIL_SIZE * np.stack([u * flat[0], w * flat[1]], -1), level + 14 - 3 * far, ball, heart, scale, PISTIL_COLOR)

    def _specks(self, place, level, light, heart, scale: float, color=STAMEN_GOLD) -> None:
        light = np.broadcast_to(light, place.shape[:-1]).ravel().astype(np.float32)
        spots = np.empty((len(light), 3), np.float32)
        spots[:, :2] = place.reshape(-1, 2) + np.array(heart) - self.center
        spots[:, 2] = np.broadcast_to(level, place.shape[:-1]).ravel()
        paint = np.zeros((len(light), 7), np.float32)
        paint[:, :3] = mix(tone(STAMEN_DARK), tone(color), np.clip(light, 0, 1)) * (0.35 + 0.75 * light)[:, None]
        paint[:, 3] = 1
        self._cover(spots, paint, scale)


class Wrap(Layer):
    def __init__(self, k: float, sheets, seed: int, ribbons=()):
        super().__init__((318, 690), 285, k)
        rng = np.random.default_rng((SEED, 12, seed))
        for order, sheet in enumerate(sheets):
            self._sheet(order, *sheet, rng.uniform(0, 40, 4).tolist())
        for order, ribbon in enumerate(ribbons):
            self._ribbon(order, *ribbon)
        self._finish()

    def _sheet(self, order: int, edge, palette: int, light: float, wave) -> None:
        u, s = np.linspace(0, 1, 900, dtype=np.float32), np.linspace(0, 1, 40)
        wide = float(np.hypot(*np.diff(spline(edge, u), axis=0).T).sum())
        tall = float(np.abs(np.array(edge)[:, 1] - TIE[1]).max())
        rows, columns = round(1.7 * tall * self.scale), round(1.5 * wide * self.scale)
        s, u = np.meshgrid(np.linspace(0, 1, rows, dtype=np.float32), np.linspace(0, 1, columns, dtype=np.float32), indexing="ij")
        folds = value_noise(SHEET_FOLDS * u + wave[0], 0.9 * s + wave[1], SEED + 7)
        folds = 0.72 * folds + 0.28 * value_noise(2.7 * SHEET_FOLDS * u + wave[2], 1.6 * s + wave[3], SEED + 8)
        ends = spline(edge, u[0])
        ends[:, 1] += 7 * (value_noise(11 * u[0] + wave[1], 0 * u[0], SEED + 9) - 0.5)
        start = np.stack([TIE[0] + TIE_WIDTH * (2 * u[0] - 1), TIE[1] + 0 * u[0]], -1)
        place = start + (ends - start) * s[..., None]
        place[..., 0] += 9 * np.sin(math.pi * s) * np.sign(2 * u - 1) * np.abs(2 * u - 1) ** 2
        crumple = fbm(place[..., 0] / 34 + wave[2], place[..., 1] / 46 + wave[3], 3, 51 + order)
        round_part = np.sqrt(np.clip(1 - ((place[..., 0] - TIE[0]) / 290) ** 2, 0, 1))
        height = 90 * round_part * s + 2 * SHEET_DEPTH * (folds - 0.5) * (0.25 + 0.75 * s) + SHEET_CREASE * (crumple - 0.5) * s
        solid = np.concatenate([place, height[..., None]], -1).astype(np.float32)
        facing = surface_normals(solid) @ np.array((-0.42, -0.45, 0.79), np.float32)
        shade = np.clip(0.34 + 0.72 * facing, 0.16, 1.15) * (0.72 + 0.56 * (folds - 0.5) + 0.28 * smoothstep(0.0, 0.25, s)) * light
        border = (1 - s) * np.linalg.norm(ends - start, axis=1)[None]
        rim = np.exp(-(border / 1.5) ** 2) * light
        self._lay(solid, palette, np.clip(0.75 * shade + 0.25 * s, 0, 1), SHEET_LIGHT * shade, rim, order)

    def _ribbon(self, order: int, points, width: float, level: int) -> None:
        path = even_path(points, 0.6 / self.scale)
        u = np.linspace(0, 1, len(path), dtype=np.float32)
        slim = 0.42 + 0.58 * np.clip(np.sin(math.pi * np.clip(1.25 * u if order in (2, 3) else u, 0, 0.5 if order in (2, 3) else 1)), 0, 1) ** 0.7
        s, v = np.meshgrid(u, np.linspace(-1, 1, max(12, round(1.5 * width * self.scale)), dtype=np.float32), indexing="ij")
        across = 0.5 * width * (slim if order < 4 else np.ones_like(u))[:, None] * v
        place = path[:, None] + normals(path)[:, None] * across[..., None]
        if order in (2, 3):
            place[..., 1] += 9 * np.abs(v) * smoothstep(0.93, 1.0, s)
        front = 7 * smoothstep(0.35, 0.65, s) if order < 2 else 0 * s
        solid = np.concatenate([place, (front + 2.5 * (1 - v ** 2))[..., None]], -1).astype(np.float32)
        satin = 0.58 + 0.30 * np.sin(TAU * (1.5 * s + 0.16 * v) + 1.3 * order) + 0.12 * np.sin(TAU * (0.6 * s + 0.75 * v) + order)
        satin = np.clip(satin * (0.70 + 0.30 * smoothstep(0.0, 0.2, s) * (1 if order < 4 else 0) + 0.25 * (order >= 4)), 0.10, 1.1)
        rim = np.exp(-((1 - np.abs(v)) * width / 2.4) ** 2)
        self._lay(solid, COPPER, satin, RIBBON_LIGHT * satin, 0.45 * rim, level)

    def _lay(self, solid, palette: int, blend, shade, rim, level: int) -> None:
        paint = np.zeros((*rim.shape, 7), np.float32)
        paint[..., :3] = mix(tone(SHADE_COLOR), palette_color(palette, blend), smoothstep(0.0, 0.55, shade)) * (0.18 + 0.86 * shade)[..., None]
        paint[..., 3], paint[..., 4], paint[..., 5] = 1, rim, 0.4 * rim
        solid = solid - np.array([*self.center, -LAYER_STEP * level], np.float32)
        self._cover(solid.reshape(-1, 3), paint.reshape(-1, 7), self.scale)


def silk(x, y, heart, number: int):
    dx, dy = (x - heart[0]) / 100, (y - heart[1]) / 100
    far, angle = np.clip(np.hypot(dx, dy), 0, 1.9) ** 1.6, SILK_ANGLES[number]
    first, second = np.sin(angle - 3.0 * dy - 1.6 * dx), np.sin(angle - 2.2 * dx + 1.8 * dy + 1.9)
    return SILK * far * first, SILK * far * second, SILK_LIGHT * np.minimum(far, 1.5) * np.sin(angle - 3.0 * dy - 1.6 * dx + 1.2)


class Stems:
    def __init__(self, k: float):
        parts = []
        for owner, points, width in STEMS:
            path = even_path(points, 0.75 / k)
            columns, share = max(4, round(width * k / 0.6)), np.linspace(0, 1, len(path), dtype=np.float32)
            neck = np.broadcast_to((share > NECK_SHARE)[:, None] & (owner in NECK_OWNERS), (len(path), columns)).ravel()
            v = np.linspace(-1, 1, columns, dtype=np.float32)
            place = path[:, None] + normals(path)[:, None] * (0.5 * width * v)[None, :, None]
            grain = value_noise(2.5 * v[None] + owner * 7, path[:, 1:] / 40, SEED + 2)
            lit = (0.95 * np.exp(-((v + 0.30) / 0.50) ** 2) + 0.55 * np.exp(-((v - 0.88) / 0.16) ** 2))[None] * (0.65 + 0.6 * grain)
            fade = smoothstep(*BASE_FADE, path[:, 1])
            color = STEM_LIGHT * mix(tone(STEM_DARK), tone(STEM_PALE), lit) * (0.38 + 0.62 * lit)[..., None]
            shape, area = lit.shape, 0.75 * width * k / columns
            line = np.exp(-(v / 0.22) ** 2)[None] * np.ones(shape)
            wide = [np.broadcast_to(part, shape).ravel().astype(np.float32) for part in (share[:, None], area * line * fade[:, None], area * fade[:, None])]
            parts.append((place.reshape(-1, 2), (color * area * fade[:, None, None]).reshape(-1, 3), *wide,
                          np.full(lit.size, owner), neck))
        self.place, self.color, self.share, self.line, self.area, self.owner, self.front = (np.concatenate(part) for part in zip(*parts))

    def light(self, front: bool):
        pick = np.flatnonzero(self.front == front)
        share, owner = self.share[pick], self.owner[pick]
        color = self.color[pick]
        if not front:
            shine = (0.5 + 0.5 * np.cos(TAU * (1.2 * share + 0.31 * owner + 0.182))) ** 14
            color = color + STEM_SHINE * (self.line[pick] * shine)[:, None] * tone(STEM_GLOW)
        return self.place[pick] + np.array(FLOWER_SHIFTS, np.float32)[owner] * share[:, None] ** 2, color, self.area[pick]


class Mist:
    def __init__(self, x: np.ndarray, y: np.ndarray):
        u, w = x / FRAME_WIDTH + 3, y / FRAME_WIDTH + 3
        first, second = fbm(u * 1.6, w * 1.6, 4, 21), fbm(u * 1.6 + 5.2, w * 1.6 + 1.3, 4, 23)
        self.wide = fbm(u * 1.5 + 1.4 * first, w * 1.0 + 1.2 * second, 4, 25)
        self.thin = fbm(u * 2.4 + 1.6 * second, w * 1.0 - 0.8 * first + 2, 4, 29)
        self.drift = fbm(u * 2, w * 2, 3, 31) - 0.5, fbm(u * 2 + 3.3, w * 2, 3, 37) - 0.5
        self.aura = np.exp(-((x - 318) / 330) ** 4 - ((y - 400) / 470) ** 4)
        self.halo = np.exp(-((x - 318) / 250) ** 2 - ((y - 320) / 250) ** 2)
        self.color = mix(tone(SMOKE_COOL), tone(SMOKE_WARM), smoothstep(0.40, 0.62, fbm(u * 1.6 + 9, w * 1.6, 3, 43)))

    def light(self) -> np.ndarray:
        along, across = self.drift
        veil = 0.5 + 0.5 * np.cos(TAU * SMOKE_LINES[0] * self.wide + 1.6 * (0.841 * along - 0.541 * across) + 0.571)
        wisp = (0.5 + 0.5 * np.cos(TAU * SMOKE_LINES[1] * self.thin + 1.4 * (0.841 * across + 0.541 * along) + 1.142)) ** 4
        strength = SMOKE_LIGHT * self.aura * (0.10 + 0.60 * veil ** 2 + 0.40 * wisp * veil)
        halo = HALO_LIGHT * self.halo[..., None] * tone(HALO_COLOR)
        return (self.color * strength[..., None] + halo).astype(np.float32)


class Scene:
    def __init__(self, width: int, height: int):
        self.width, self.height = width, height
        self.k = width / (FRAME_WIDTH * VIEW_WIDTH)
        self.flowers = [Flower(number, SPRITE_DETAIL * self.k) for number in range(len(FLOWERS))]
        self.stems = Stems(SPRITE_DETAIL * self.k)
        self.wraps = [Wrap(self.k, BACK_SHEETS, 0), Wrap(self.k, FRONT_SHEETS, 1), Wrap(self.k, (), 2, RIBBONS)]
        rows, columns = math.ceil(height / CELL_SAMPLES[1]), math.ceil(width / CELL_SAMPLES[0])
        x = ((np.arange(columns) + 0.5) * CELL_SAMPLES[0] - width / 2) / self.k + CAMERA_CENTER[0]
        y = ((np.arange(rows) + 0.5) * CELL_SAMPLES[1] - height / 2) / self.k + CAMERA_CENTER[1]
        self.mist = Mist(*np.meshgrid(x.astype(np.float32), y.astype(np.float32)))
        rng = np.random.default_rng((SEED, 5))
        angle, far = rng.uniform(0, TAU, SPARKLES), rng.uniform(0.25, 1.12, SPARKLES)
        self.sparkle_place = np.array([318, 300]) + far[:, None] * np.stack([285 * np.cos(angle), 265 * np.sin(angle)], -1)
        self.sparkle_glow = (0.5 + 0.5 * np.cos(TAU * (rng.random(SPARKLES) - rng.integers(3, 7, SPARKLES) / 11))) ** 7
        self.sparkle_size = rng.uniform(*SPARKLE_SIZE, SPARKLES)
        rng.random(SPARKLES)  # rastgele sayıların sırasını korur
        self.dust_origin = np.array([FLOWERS[i][0] for i in rng.choice((4, 5), DUST)]) + rng.normal(0, 17, (DUST, 2))
        self.dust_chance = rng.random((DUST, 3))
        self.dust_height = (self.dust_chance[:, 0] - rng.integers(1, 3, DUST) / 11) % 1.0
        self.dust_rise, self.dust_size = rng.uniform(*DUST_RISE, DUST), rng.uniform(*DUST_SIZE, DUST)

    def project(self, place: np.ndarray) -> tuple[np.ndarray, np.ndarray]:
        return ((place[:, 0] - CAMERA_CENTER[0]) * self.k + self.width / 2, (place[:, 1] - CAMERA_CENTER[1]) * self.k + self.height / 2)

    def _gather(self, place: np.ndarray, weight: np.ndarray) -> np.ndarray:
        return gather(*self.project(place), weight, self.width, self.height)

    def render(self) -> tuple[np.ndarray, np.ndarray]:
        mist = self.mist.light()
        mist = np.repeat(np.repeat(mist, CELL_SAMPLES[1], 0)[:self.height], CELL_SAMPLES[0], 1)[:, :self.width]
        self.image = mist.reshape(-1, 3).copy()
        self.kind = np.full(len(self.image), SMOKE_M, np.uint8)
        self._wrap(0)
        self._stems(False)
        self._wrap(1)
        self._wrap(2)
        for number in range(len(FLOWERS)):
            if number == 3:
                self._stems(True)
            self._flower(number)
        self._dust()
        self._sparkle()
        return self.image.reshape(self.height, self.width, 3), self.kind.reshape(self.height, self.width)

    def _stems(self, front: bool) -> None:
        place, color, area = self.stems.light(front)
        color, area = color / SPRITE_DETAIL ** 2, area / SPRITE_DETAIL ** 2
        light = np.stack([self._gather(place, color[:, i]) for i in range(3)], -1)
        cover = self._gather(place, area)
        light, cover = light / np.maximum(cover, 1)[:, None], np.clip(cover, 0, 1)
        self.image = self.image * (1 - 0.95 * cover)[:, None] + light
        self.kind[cover > 0.4] = STEM_M

    def _flower(self, number: int) -> None:
        flower = self.flowers[number]
        x, y, target = self._spots(flower, np.array(FLOWER_SHIFTS[number], np.float32), math.radians(FLOWER_TILTS[number]))
        dx, dy, sheen = silk(x, y, np.array(FLOWERS[number][0]) - flower.center, number)
        seen, data = flower.sample(x - dx, y - dy)
        data[:, :3] *= 1 + sheen.ravel()[seen, None]
        self._light_petals(target[seen], data, PETAL_M)

    def _spots(self, layer: Layer, shift, angle: float):
        center = layer.center.astype(np.float32) + shift
        (left, right), (top, bottom) = self.project(center[None] + layer.reach * np.array([[-1], [1]], np.float32))
        left, right = max(0, int(left)), min(self.width, int(right) + 1)
        top, bottom = max(0, int(top)), min(self.height, int(bottom) + 1)
        x = (np.arange(left, right, dtype=np.float32) + 0.5 - self.width / 2) / self.k + CAMERA_CENTER[0] - center[0]
        y = (np.arange(top, bottom, dtype=np.float32) + 0.5 - self.height / 2) / self.k + CAMERA_CENTER[1] - center[1]
        x, y = np.meshgrid(x, y)
        return x + angle * y, y - angle * x, (np.arange(top, bottom)[:, None] * self.width + np.arange(left, right)).ravel()

    def _wrap(self, number: int) -> None:
        x, y, target = self._spots(self.wraps[number], np.zeros(2, np.float32), 0.0)
        seen, data = self.wraps[number].sample(x, y)
        self._light_petals(target[seen], data, PAPER_M)

    def _light_petals(self, target, data, kind: int) -> None:
        alpha = data[:, 3]
        rim = data[:, 4] * (1 - 0.5 * RIM_FLOW) - 1.2 * RIM_FLOW * (0.142 * data[:, 5] + 0.990 * data[:, 6])
        rim = RIM_LIGHT * np.maximum(rim, 0.1 * data[:, 4])
        self.image[target] = self.image[target] * (1 - alpha)[:, None] + data[:, :3] + rim[:, None] * tone(RIM_COLOR)
        self.kind[target[alpha > 0.35]] = kind

    def _dust(self) -> None:
        high, chance = self.dust_height, self.dust_chance
        swing = np.sin(TAU * (high + chance[:, 1])) - np.sin(TAU * chance[:, 1])
        lean = np.sign(self.dust_origin[:, 0] - 318) * 60 * high ** 1.5
        place = self.dust_origin + np.stack([DUST_DRIFT * swing * high + lean, -self.dust_rise * high], -1)
        light = DUST_LIGHT * smoothstep(0, 0.12, high) * smoothstep(1.0, 0.55, high)
        light = light * (0.55 + 0.45 * np.cos(TAU * (chance[:, 2] + 0.455)))
        angle, far = TAU * 0.618034 * np.arange(24), np.sqrt((np.arange(24) + 0.5) / 24)
        disc = np.stack([far * np.cos(angle), far * np.sin(angle)], -1)
        spots = place[:, None] + disc[None] * self.dust_size[:, None, None]
        weight = np.repeat(light * math.pi * (self.dust_size * self.k) ** 2 / 24, 24)
        speck = self._gather(spots.reshape(-1, 2), weight)
        self.image += speck[:, None] * tone(DUST_COLOR)
        self.kind[speck > 0.25] = SPARK_M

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

    def _stretch(self, image: np.ndarray) -> np.ndarray:
        for axis, size in enumerate(self.sample[::-1]):
            place = np.clip((np.arange(size) + 0.5) * image.shape[axis] / size - 0.5, 0, image.shape[axis] - 1.001)
            low = place.astype(np.int64)
            share = (place - low).astype(np.float32).reshape((-1, 1, 1) if axis == 0 else (1, -1, 1))
            image = np.take(image, low, axis) * (1 - share) + np.take(image, low + 1, axis) * share
        return image

    def _cells(self, image: np.ndarray, kind: np.ndarray):
        across, down = CELL_SAMPLES
        if image.shape[:2] != self.sample[::-1]:
            image = self._stretch(image)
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
                 (f"flowers {len(FLOWERS)}   petals {sum(len(flower[3]) for flower in FLOWERS)}", HUD_DIM),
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
