from flask import Flask, jsonify, request
from flask_cors import CORS
import mysql.connector
from datetime import date, datetime, timedelta
import json
import secrets

from hall_configs import (
    HALL_CONFIGS,
    get_hall_config,
    total_seats,
    CLEANUP_MINUTES,
    ADMIN_PASSWORD,
    ADMIN_TOKEN,
)

app = Flask(__name__)
CORS(app)


def get_db_connection():
    conn = mysql.connector.connect(
        host="localhost",
        user="root",
        password="root",
        database="cinema_db",
        charset="utf8mb4",
    )
    return conn


def format_show_time(show_time):
    if isinstance(show_time, datetime):
        return show_time.strftime("%H:%M")
    if isinstance(show_time, str):
        return show_time[11:16] if len(show_time) > 10 else show_time[:5]
    return str(show_time)[:5]


def format_show_date(show_time):
    if isinstance(show_time, datetime):
        return show_time.strftime("%Y-%m-%d")
    if isinstance(show_time, str):
        return show_time[:10]
    return str(show_time)[:10]


def require_admin():
    auth = request.headers.get("Authorization", "")
    if auth != f"Bearer {ADMIN_TOKEN}":
        return jsonify({"error": "Требуется авторизация администратора"}), 401
    return None


def session_interval(show_time, duration_min):
    start = show_time if isinstance(show_time, datetime) else datetime.strptime(
        str(show_time)[:19], "%Y-%m-%d %H:%M:%S"
    )
    end = start + timedelta(minutes=int(duration_min) + CLEANUP_MINUTES)
    return start, end


def find_session_conflict(cursor, hall_id, start_dt, end_dt, exclude_id=None):
    cursor.execute(
        """
        SELECT s.id, s.show_time, m.duration_min, m.title
        FROM sessions s
        JOIN movies m ON s.movie_id = m.id
        WHERE s.hall_id = %s
        """,
        (hall_id,),
    )
    for row in cursor.fetchall():
        if exclude_id and row["id"] == exclude_id:
            continue
        ex_start, ex_end = session_interval(row["show_time"], row["duration_min"])
        if start_dt < ex_end and end_dt > ex_start:
            return row
    return None


def occupied_from_tickets(cursor, session_id):
    cursor.execute(
        """
        SELECT `row`, seat FROM tickets WHERE session_id = %s
        """,
        (session_id,),
    )
    return [{"row": r["row"], "seat": r["seat"]} for r in cursor.fetchall()]


def hall_config_for_api(hall_id):
    cfg = get_hall_config(hall_id)
    return {
        "id": cfg["id"],
        "name": cfg["name"],
        "theme": cfg["theme"],
        "rows": cfg["rows"],
        "seats_per_row": cfg["seats_per_row"],
        "vip_rows": cfg["vip_rows"],
        "description": cfg["description"],
        "color": cfg["color"],
        "glow": cfg["glow"],
        "total_seats": total_seats(cfg),
    }


# ─── Public API ───────────────────────────────────────────────────────────────


@app.route("/api/halls", methods=["GET"])
def get_halls():
    return jsonify([hall_config_for_api(hid) for hid in sorted(HALL_CONFIGS.keys())])


@app.route("/api/movies", methods=["GET"])
def get_movies():
    conn = get_db_connection()
    cursor = conn.cursor(dictionary=True)
    try:
        date_str = request.args.get("date")
        if date_str:
            try:
                filter_date = datetime.strptime(date_str, "%Y-%m-%d").date()
            except ValueError:
                filter_date = date.today()
        else:
            filter_date = date.today()

        cursor.execute(
            """
            SELECT id, title, year, genre, rating, description, poster_url, duration_min
            FROM movies ORDER BY id DESC
            """
        )
        movies = cursor.fetchall()

        result = []
        for movie in movies:
            cursor.execute(
                """
                SELECT id AS session_id, show_time, hall_id AS hall, format, price
                FROM sessions
                WHERE movie_id = %s AND DATE(show_time) = %s
                ORDER BY show_time
                """,
                (movie["id"], filter_date),
            )
            sessions = []
            prices = []
            for ts in cursor.fetchall():
                sessions.append(
                    {
                        "session_id": ts["session_id"],
                        "show_time": format_show_time(ts["show_time"]),
                        "hall": ts["hall"],
                        "format": ts["format"],
                        "price": float(ts["price"]),
                    }
                )
                prices.append(float(ts["price"]))

            if sessions:
                movie["sessions"] = sessions
                movie["min_price"] = min(prices)
                result.append(movie)

        return jsonify(result)
    except mysql.connector.Error as e:
        return jsonify({"error": str(e)}), 500
    finally:
        cursor.close()
        conn.close()


@app.route("/api/movie/<int:movie_id>", methods=["GET"])
def get_movie(movie_id):
    conn = get_db_connection()
    cursor = conn.cursor(dictionary=True)
    try:
        date_str = request.args.get("date")
        filter_date = date.today()
        if date_str:
            try:
                filter_date = datetime.strptime(date_str, "%Y-%m-%d").date()
            except ValueError:
                pass

        cursor.execute(
            """
            SELECT id, title, year, genre, rating, description,
                   duration_min AS duration, poster_url
            FROM movies WHERE id = %s
            """,
            (movie_id,),
        )
        movie = cursor.fetchone()
        if not movie:
            return jsonify({"error": "Фильм не найден"}), 404

        cursor.execute(
            """
            SELECT s.id AS session_id, s.show_time, s.hall_id AS hall,
                   s.format, s.price
            FROM sessions s
            WHERE s.movie_id = %s AND DATE(s.show_time) >= %s
            ORDER BY s.show_time
            LIMIT 50
            """,
            (movie_id, filter_date),
        )
        sessions = cursor.fetchall()
        for s in sessions:
            raw = s["show_time"]
            s["show_date"] = format_show_date(raw)
            s["show_time"] = format_show_time(raw)
            s["price"] = float(s["price"])
            cfg = get_hall_config(s["hall"])
            s["hall_name"] = cfg["name"]
            s["hall_theme"] = cfg["theme"]

        movie["sessions"] = sessions
        return jsonify(movie)
    except mysql.connector.Error as e:
        return jsonify({"error": str(e)}), 500
    finally:
        cursor.close()
        conn.close()


@app.route("/api/session/<int:session_id>", methods=["GET"])
def get_session(session_id):
    conn = get_db_connection()
    cursor = conn.cursor(dictionary=True)
    try:
        cursor.execute(
            """
            SELECT s.id, s.show_time, s.hall_id AS hall, s.format, s.price,
                   m.title, m.poster_url, m.duration_min
            FROM sessions s
            JOIN movies m ON s.movie_id = m.id
            WHERE s.id = %s
            """,
            (session_id,),
        )
        session = cursor.fetchone()
        if not session:
            return jsonify({"error": "Сеанс не найден"}), 404

        raw_time = session.pop("show_time")
        session["show_time"] = format_show_time(raw_time)
        session["show_date"] = format_show_date(raw_time)

        session["price"] = float(session["price"])
        session["config"] = hall_config_for_api(session["hall"])
        session["occupied"] = occupied_from_tickets(cursor, session_id)
        return jsonify(session)
    except mysql.connector.Error as e:
        return jsonify({"error": str(e)}), 500
    finally:
        cursor.close()
        conn.close()


@app.route("/api/order", methods=["POST"])
def create_order():
    conn = get_db_connection()
    cursor = conn.cursor(dictionary=True)
    data = request.get_json() or {}

    session_id = data.get("sessionId")
    seats = data.get("seats", [])
    user = data.get("user", {})
    user_name = user.get("name")
    user_email = user.get("email")
    payment_method = data.get("paymentMethod")
    total_price = data.get("totalPrice")

    try:
        if not all([session_id, seats, user_name, user_email, payment_method]) or total_price is None:
            return jsonify({"error": "Неверные данные заказа"}), 400

        for s in seats:
            cursor.execute(
                """
                SELECT 1 FROM tickets
                WHERE session_id = %s AND `row` = %s AND seat = %s
                """,
                (session_id, s["row"], s["seat"]),
            )
            if cursor.fetchone():
                return jsonify(
                    {"error": f"Место Р{s['row']}-М{s['seat']} уже занято"}
                ), 400

        cursor.execute(
            """
            INSERT INTO orders (session_id, user_name, user_email, total_price,
                                payment_method, payment_status)
            VALUES (%s, %s, %s, %s, %s, 'paid')
            """,
            (session_id, user_name, user_email, total_price, payment_method),
        )
        order_id = cursor.lastrowid

        ticket_payloads = []
        for s in seats:
            ticket_code = secrets.token_urlsafe(16)
            cursor.execute(
                """
                INSERT INTO tickets (order_id, session_id, `row`, seat, price, ticket_code)
                VALUES (%s, %s, %s, %s, %s, %s)
                """,
                (
                    order_id,
                    session_id,
                    s["row"],
                    s["seat"],
                    s["price"],
                    ticket_code,
                ),
            )
            ticket_id = cursor.lastrowid
            ticket_payloads.append(
                {
                    "id": ticket_id,
                    "row": s["row"],
                    "seat": s["seat"],
                    "price": float(s["price"]),
                    "ticket_code": ticket_code,
                    "qr_data": json.dumps(
                        {
                            "v": 2,
                            "ticketId": ticket_id,
                            "orderId": order_id,
                            "sessionId": session_id,
                            "row": s["row"],
                            "seat": s["seat"],
                            "code": ticket_code,
                        },
                        ensure_ascii=False,
                    ),
                }
            )

        conn.commit()
        return jsonify(
            {
                "success": True,
                "orderId": order_id,
                "tickets": ticket_payloads,
            }
        ), 201
    except mysql.connector.Error as e:
        conn.rollback()
        return jsonify({"error": str(e)}), 400
    finally:
        cursor.close()
        conn.close()


@app.route("/api/order/<int:order_id>", methods=["GET"])
def get_order(order_id):
    conn = get_db_connection()
    cursor = conn.cursor(dictionary=True)
    try:
        cursor.execute(
            """
            SELECT o.id, o.user_name, o.user_email, o.total_price, o.payment_method,
                   o.created_at, s.show_time, s.hall_id AS hall, s.format,
                   m.title AS movie_title, m.poster_url
            FROM orders o
            JOIN sessions s ON s.id = o.session_id
            JOIN movies m ON m.id = s.movie_id
            WHERE o.id = %s
            """,
            (order_id,),
        )
        order = cursor.fetchone()
        if not order:
            return jsonify({"error": "Заказ не найден"}), 404

        order["show_time"] = format_show_time(order["show_time"])
        order["total_price"] = float(order["total_price"])
        order["hall_config"] = hall_config_for_api(order["hall"])

        cursor.execute(
            """
            SELECT id, `row`, seat, price, ticket_code
            FROM tickets WHERE order_id = %s
            """,
            (order_id,),
        )
        tickets = cursor.fetchall()
        for t in tickets:
            t["price"] = float(t["price"])
            t["qr_data"] = json.dumps(
                {
                    "v": 2,
                    "ticketId": t["id"],
                    "orderId": order_id,
                    "row": t["row"],
                    "seat": t["seat"],
                    "code": t["ticket_code"],
                },
                ensure_ascii=False,
            )
        order["tickets"] = tickets
        return jsonify(order)
    except mysql.connector.Error as e:
        return jsonify({"error": str(e)}), 500
    finally:
        cursor.close()
        conn.close()


# ─── Admin API ────────────────────────────────────────────────────────────────


@app.route("/api/admin/login", methods=["POST"])
def admin_login():
    data = request.get_json() or {}
    if data.get("password") == ADMIN_PASSWORD:
        return jsonify({"success": True, "token": ADMIN_TOKEN})
    return jsonify({"error": "Неверный пароль"}), 401


@app.route("/api/admin/movies", methods=["GET"])
def admin_list_movies():
    err = require_admin()
    if err:
        return err
    conn = get_db_connection()
    cursor = conn.cursor(dictionary=True)
    try:
        cursor.execute(
            "SELECT * FROM movies ORDER BY id DESC"
        )
        return jsonify(cursor.fetchall())
    finally:
        cursor.close()
        conn.close()


@app.route("/api/admin/movies", methods=["POST"])
def admin_create_movie():
    err = require_admin()
    if err:
        return err
    data = request.get_json() or {}
    title = data.get("title", "").strip()
    if not title:
        return jsonify({"error": "Укажите название фильма"}), 400

    conn = get_db_connection()
    cursor = conn.cursor()
    try:
        cursor.execute(
            """
            INSERT INTO movies (title, year, genre, rating, description, poster_url, duration_min)
            VALUES (%s, %s, %s, %s, %s, %s, %s)
            """,
            (
                title,
                data.get("year") or date.today().year,
                data.get("genre") or "Без жанра",
                data.get("rating") or 7.0,
                data.get("description") or "",
                data.get("poster_url") or "/img/default.webp",
                data.get("duration_min") or 90,
            ),
        )
        conn.commit()
        return jsonify({"success": True, "id": cursor.lastrowid}), 201
    except mysql.connector.Error as e:
        conn.rollback()
        return jsonify({"error": str(e)}), 400
    finally:
        cursor.close()
        conn.close()


@app.route("/api/admin/sessions", methods=["GET"])
def admin_list_sessions():
    err = require_admin()
    if err:
        return err
    conn = get_db_connection()
    cursor = conn.cursor(dictionary=True)
    try:
        cursor.execute(
            """
            SELECT s.id, s.movie_id, s.hall_id, s.show_time, s.format, s.price,
                   m.title AS movie_title, m.duration_min,
                   h.name AS hall_name
            FROM sessions s
            JOIN movies m ON m.id = s.movie_id
            LEFT JOIN halls h ON h.id = s.hall_id
            ORDER BY s.show_time DESC
            LIMIT 200
            """
        )
        rows = cursor.fetchall()
        for r in rows:
            r["show_time_fmt"] = (
                r["show_time"].strftime("%d.%m.%Y %H:%M")
                if isinstance(r["show_time"], datetime)
                else str(r["show_time"])
            )
            cfg = get_hall_config(r["hall_id"])
            r["hall_name"] = cfg["name"]
            r["price"] = float(r["price"])
        return jsonify(rows)
    finally:
        cursor.close()
        conn.close()


@app.route("/api/admin/sessions", methods=["POST"])
def admin_create_session():
    err = require_admin()
    if err:
        return err
    data = request.get_json() or {}

    movie_id = data.get("movie_id")
    hall_id = data.get("hall_id")
    show_time_str = data.get("show_time")
    fmt = data.get("format") or "2D"
    price = data.get("price")

    if not all([movie_id, hall_id, show_time_str, price is not None]):
        return jsonify({"error": "Заполните все поля сеанса"}), 400

    if hall_id not in HALL_CONFIGS:
        return jsonify({"error": "Неизвестный зал"}), 400

    try:
        show_time = datetime.strptime(show_time_str, "%Y-%m-%dT%H:%M")
    except ValueError:
        try:
            show_time = datetime.strptime(show_time_str, "%Y-%m-%d %H:%M:%S")
        except ValueError:
            return jsonify({"error": "Неверный формат даты (YYYY-MM-DDTHH:MM)"}), 400

    conn = get_db_connection()
    cursor = conn.cursor(dictionary=True)
    try:
        cursor.execute(
            "SELECT duration_min, title FROM movies WHERE id = %s", (movie_id,)
        )
        movie = cursor.fetchone()
        if not movie:
            return jsonify({"error": "Фильм не найден"}), 404

        start_dt, end_dt = session_interval(show_time, movie["duration_min"])
        conflict = find_session_conflict(cursor, hall_id, start_dt, end_dt)
        if conflict:
            conflict_start = format_show_time(conflict["show_time"])
            return jsonify(
                {
                    "error": (
                        f"Пересечение с сеансом «{conflict['title']}» "
                        f"в этом зале ({conflict_start}). "
                        f"Между сеансами нужен зазор {CLEANUP_MINUTES} мин после окончания фильма."
                    )
                }
            ), 409

        cursor.execute(
            """
            INSERT INTO sessions (movie_id, hall_id, show_time, format, price)
            VALUES (%s, %s, %s, %s, %s)
            """,
            (movie_id, hall_id, show_time, fmt, price),
        )
        conn.commit()
        return jsonify({"success": True, "id": cursor.lastrowid}), 201
    except mysql.connector.Error as e:
        conn.rollback()
        return jsonify({"error": str(e)}), 400
    finally:
        cursor.close()
        conn.close()


@app.route("/api/admin/sessions/<int:session_id>", methods=["DELETE"])
def admin_delete_session(session_id):
    err = require_admin()
    if err:
        return err
    conn = get_db_connection()
    cursor = conn.cursor()
    try:
        cursor.execute(
            "SELECT COUNT(*) FROM tickets WHERE session_id = %s", (session_id,)
        )
        if cursor.fetchone()[0] > 0:
            return jsonify(
                {"error": "Нельзя удалить сеанс с проданными билетами"}
            ), 400
        cursor.execute("DELETE FROM sessions WHERE id = %s", (session_id,))
        conn.commit()
        if cursor.rowcount == 0:
            return jsonify({"error": "Сеанс не найден"}), 404
        return jsonify({"success": True})
    finally:
        cursor.close()
        conn.close()


@app.route("/api/admin/check-slot", methods=["POST"])
def admin_check_slot():
    """Проверка слота без создания — для UI админки."""
    err = require_admin()
    if err:
        return err
    data = request.get_json() or {}
    movie_id = data.get("movie_id")
    hall_id = data.get("hall_id")
    show_time_str = data.get("show_time")

    try:
        show_time = datetime.strptime(show_time_str, "%Y-%m-%dT%H:%M")
    except ValueError:
        return jsonify({"available": False, "error": "Неверная дата"}), 400

    conn = get_db_connection()
    cursor = conn.cursor(dictionary=True)
    try:
        cursor.execute(
            "SELECT duration_min FROM movies WHERE id = %s", (movie_id,)
        )
        movie = cursor.fetchone()
        if not movie:
            return jsonify({"available": False, "error": "Фильм не найден"}), 404

        start_dt, end_dt = session_interval(show_time, movie["duration_min"])
        conflict = find_session_conflict(cursor, hall_id, start_dt, end_dt)
        if conflict:
            return jsonify(
                {
                    "available": False,
                    "conflict": {
                        "movie": conflict["title"],
                        "time": format_show_time(conflict["show_time"]),
                    },
                }
            )
        return jsonify(
            {
                "available": True,
                "ends_at": end_dt.strftime("%H:%M"),
            }
        )
    finally:
        cursor.close()
        conn.close()


if __name__ == "__main__":
    app.run(debug=True, port=5000)
