"""Конфигурации 5 уникальных залов — единый источник для API и фронтенда."""

HALL_CONFIGS = {
    1: {
        "id": 1,
        "name": "IMAX Арена",
        "theme": "arena",
        "rows": 10,
        "seats_per_row": [10, 12, 14, 16, 18, 18, 16, 14, 12, 10],
        "vip_rows": [1, 2],
        "description": "Стадионная арена — ряды расширяются к экрану, эффект погружения",
        "color": "#3b82f6",
        "glow": "rgba(59,130,246,0.4)",
    },
    2: {
        "id": 2,
        "name": "Неон Туннель",
        "theme": "tunnel",
        "rows": 12,
        "seats_per_row": [4, 4, 5, 5, 6, 6, 7, 7, 6, 6, 5, 4],
        "vip_rows": [5, 6, 7],
        "description": "Узкий длинный зал — кинематографический туннель в неоне",
        "color": "#a855f7",
        "glow": "rgba(168,85,247,0.45)",
    },
    3: {
        "id": 3,
        "name": "Кристалл VIP",
        "theme": "diamond",
        "rows": 9,
        "seats_per_row": [4, 6, 8, 10, 12, 12, 10, 8, 6],
        "vip_rows": [3, 4, 5, 6, 7],
        "description": "Ромбовидная рассадка — премиум в центре кристалла",
        "color": "#f59e0b",
        "glow": "rgba(245,158,11,0.5)",
    },
    4: {
        "id": 4,
        "name": "Амфитеатр",
        "theme": "amphitheater",
        "rows": 10,
        "seats_per_row": [8, 10, 12, 14, 16, 18, 18, 16, 14, 12],
        "vip_rows": [9, 10],
        "description": "Классический амфитеатр — лучший обзор с задних рядов",
        "color": "#10b981",
        "glow": "rgba(16,185,129,0.4)",
    },
    5: {
        "id": 5,
        "name": "Волна",
        "theme": "wave",
        "rows": 10,
        "seats_per_row": [6, 10, 8, 12, 10, 14, 12, 10, 8, 6],
        "vip_rows": [5, 6],
        "description": "Волнообразная схема — каждый ряд уникален",
        "color": "#ec4899",
        "glow": "rgba(236,72,153,0.45)",
    },
}

CLEANUP_MINUTES = 15
ADMIN_PASSWORD = "cinema2026"
ADMIN_TOKEN = "cinema-admin-bearer-token-v2"


def get_hall_config(hall_id):
    cfg = HALL_CONFIGS.get(hall_id)
    if not cfg:
        return {
            "id": hall_id,
            "name": "Стандартный зал",
            "theme": "standard",
            "rows": 10,
            "seats_per_row": [12] * 10,
            "vip_rows": [],
            "description": "",
            "color": "#64748b",
            "glow": "rgba(100,116,139,0.3)",
        }
    return cfg


def total_seats(config):
    spr = config["seats_per_row"]
    if isinstance(spr, list):
        return sum(spr)
    return config["rows"] * spr


def seats_per_row_list(config):
    spr = config["seats_per_row"]
    if isinstance(spr, list):
        return spr
    return [spr] * config["rows"]
