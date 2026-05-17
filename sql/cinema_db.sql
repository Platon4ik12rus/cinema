-- =============================================================================
-- SUPER 8 КИНО — единая установка базы данных
-- =============================================================================
-- Как выполнить:
--   1) phpMyAdmin → вкладка «SQL» → вставить весь файл → «Вперёд»
--   2) Или MySQL CLI:  mysql -u root -p < cinema_db.sql
--
-- Пароль админки сайта: cinema2026
-- Логин БД в app.py: user=root, password=root, database=cinema_db
-- =============================================================================

SET NAMES utf8mb4;
SET FOREIGN_KEY_CHECKS = 0;
SET SQL_MODE = 'NO_AUTO_VALUE_ON_ZERO';
SET time_zone = '+00:00';

CREATE DATABASE IF NOT EXISTS `cinema_db`
  DEFAULT CHARACTER SET utf8mb4
  COLLATE utf8mb4_unicode_ci;

USE `cinema_db`;

-- Удаление старых таблиц (чистая переустановка)
DROP TABLE IF EXISTS `tickets`;
DROP TABLE IF EXISTS `orders`;
DROP TABLE IF EXISTS `sessions`;
DROP TABLE IF EXISTS `movies`;
DROP TABLE IF EXISTS `halls`;

-- -----------------------------------------------------------------------------
-- Таблицы
-- -----------------------------------------------------------------------------

CREATE TABLE `halls` (
  `id` int NOT NULL AUTO_INCREMENT,
  `name` varchar(100) NOT NULL,
  `capacity` int NOT NULL,
  PRIMARY KEY (`id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE `movies` (
  `id` int NOT NULL AUTO_INCREMENT,
  `title` varchar(255) NOT NULL,
  `year` int DEFAULT NULL,
  `genre` varchar(100) DEFAULT NULL,
  `rating` decimal(3,1) DEFAULT NULL,
  `description` text,
  `poster_url` varchar(255) DEFAULT NULL,
  `duration_min` int NOT NULL DEFAULT 90,
  PRIMARY KEY (`id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE `sessions` (
  `id` int NOT NULL AUTO_INCREMENT,
  `movie_id` int NOT NULL,
  `hall_id` int NOT NULL,
  `show_time` datetime NOT NULL,
  `format` varchar(50) NOT NULL,
  `price` decimal(10,2) NOT NULL,
  `occupied` json DEFAULT NULL,
  PRIMARY KEY (`id`),
  KEY `idx_sessions_movie` (`movie_id`),
  KEY `idx_sessions_hall` (`hall_id`),
  KEY `idx_sessions_show_time` (`show_time`),
  CONSTRAINT `sessions_fk_movie` FOREIGN KEY (`movie_id`) REFERENCES `movies` (`id`) ON DELETE CASCADE,
  CONSTRAINT `sessions_fk_hall` FOREIGN KEY (`hall_id`) REFERENCES `halls` (`id`) ON DELETE RESTRICT
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE `orders` (
  `id` int NOT NULL AUTO_INCREMENT,
  `session_id` int NOT NULL,
  `user_name` varchar(100) NOT NULL,
  `user_email` varchar(150) NOT NULL,
  `total_price` decimal(10,2) NOT NULL,
  `payment_method` varchar(50) NOT NULL,
  `payment_status` varchar(30) NOT NULL DEFAULT 'paid',
  `created_at` timestamp NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  KEY `idx_orders_session` (`session_id`),
  CONSTRAINT `orders_fk_session` FOREIGN KEY (`session_id`) REFERENCES `sessions` (`id`) ON DELETE RESTRICT
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE `tickets` (
  `id` int NOT NULL AUTO_INCREMENT,
  `order_id` int NOT NULL,
  `session_id` int NOT NULL,
  `row` int NOT NULL,
  `seat` int NOT NULL,
  `price` decimal(10,2) NOT NULL,
  `ticket_code` varchar(64) DEFAULT NULL,
  PRIMARY KEY (`id`),
  UNIQUE KEY `unique_seat` (`session_id`, `row`, `seat`),
  UNIQUE KEY `unique_ticket_code` (`ticket_code`),
  KEY `idx_tickets_order` (`order_id`),
  KEY `idx_tickets_session` (`session_id`),
  CONSTRAINT `tickets_fk_order` FOREIGN KEY (`order_id`) REFERENCES `orders` (`id`) ON DELETE CASCADE,
  CONSTRAINT `tickets_fk_session` FOREIGN KEY (`session_id`) REFERENCES `sessions` (`id`) ON DELETE RESTRICT
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- -----------------------------------------------------------------------------
-- Залы (5 уникальных схем рассадки на фронтенде)
-- -----------------------------------------------------------------------------

INSERT INTO `halls` (`id`, `name`, `capacity`) VALUES
(1, 'IMAX Арена', 140),
(2, 'Неон Туннель', 68),
(3, 'Кристалл VIP', 74),
(4, 'Амфитеатр', 138),
(5, 'Волна', 96);

-- -----------------------------------------------------------------------------
-- Фильмы
-- -----------------------------------------------------------------------------

INSERT INTO `movies` (`id`, `title`, `year`, `genre`, `rating`, `description`, `poster_url`, `duration_min`) VALUES
(1, 'Чебурашка 2', 2025, 'Семейный, Комедия, Фэнтези', 7.0,
 'Прошёл год, как Чебурашка живёт у Гены. Малыш взрослеет, проявляет самостоятельность и шалости, из-за чего друзья ссорятся. Чебурашка сбегает с Соней и Гришей в горы, где их ждут опасные, но захватывающие приключения.',
 '/img/chebyrashka.webp', 90),
(2, 'Невероятные приключения Шурика', 2025, 'Комедия, Мюзикл', 6.2,
 'Шурик рассказывает прохожим историю своей любви к Нине. Через калейдоскоп отсылок к советским фильмам раскрывается его жизнь, полная юмора и приключений.',
 '/img/shyrik.webp', 90),
(3, 'Трое из Простоквашино', 1978, 'Мультфильм, Семейный, Комедия', 8.8,
 'Дядя Фёдор уезжает в деревню Простоквашино с котом Матроскиным и псом Шариком. Они заводят хозяйство и учатся дружбе.',
 '/img/prostocvashino.webp', 90),
(4, 'Буратино', 2025, 'Фэнтези, Семейный, Мюзикл', 5.8,
 'Деревянный мальчик Буратино отправляется в путешествие, чтобы доказать Папе Карло, что он настоящий сын.',
 '/img/byratino.webp', 90),
(5, 'Три богатыря и свет клином', 2025, 'Мультфильм, Приключения, Семейный', 6.5,
 'Богатыри готовятся стать отцами, но огромная туча грозит затмить свет навсегда. Им приходится вернуться к подвигам.',
 '/img/3bogat.webp', 90),
(6, 'Горничная', 2025, 'Триллер, Драма', 6.8,
 'Молодая девушка Милли устраивается горничной в роскошный дом богатой семьи. За закрытыми дверями скрываются мрачные тайны.',
 '/img/gornichnai.webp', 90);

-- -----------------------------------------------------------------------------
-- Сеансы (17–19 мая 2026 — без пересечений внутри одного зала)
-- Между сеансами в зале заложен запас 15 мин (проверяется в backend)
-- -----------------------------------------------------------------------------

INSERT INTO `sessions` (`id`, `movie_id`, `hall_id`, `show_time`, `format`, `price`) VALUES
-- === 17 мая 2026 (сегодня) ===
(1,  1, 1, '2026-05-17 10:00:00', '2D',   350.00),
(2,  5, 1, '2026-05-17 12:30:00', 'IMAX', 450.00),
(3,  2, 1, '2026-05-17 15:30:00', '3D',   420.00),
(4,  4, 1, '2026-05-17 18:30:00', 'IMAX', 480.00),
(5,  1, 1, '2026-05-17 21:30:00', 'Ночной 3D', 500.00),

(6,  3, 2, '2026-05-17 11:00:00', '2D',   320.00),
(7,  6, 2, '2026-05-17 14:00:00', '3D',   400.00),
(8,  2, 2, '2026-05-17 17:00:00', '2D',   380.00),
(9,  5, 2, '2026-05-17 20:00:00', 'IMAX', 460.00),

(10, 4, 3, '2026-05-17 10:30:00', '2D',   380.00),
(11, 1, 3, '2026-05-17 13:00:00', '3D',   520.00),
(12, 3, 3, '2026-05-17 16:00:00', '2D',   400.00),
(13, 6, 3, '2026-05-17 19:00:00', '3D',   480.00),

(14, 3, 4, '2026-05-17 11:30:00', '2D',   360.00),
(15, 5, 4, '2026-05-17 14:30:00', '2D',   390.00),
(16, 2, 4, '2026-05-17 17:30:00', '3D',   430.00),
(17, 1, 4, '2026-05-17 20:30:00', 'IMAX', 500.00),

(18, 4, 5, '2026-05-17 12:00:00', '2D',   340.00),
(19, 6, 5, '2026-05-17 15:00:00', '2D',   420.00),
(20, 3, 5, '2026-05-17 18:00:00', '2D',   360.00),
(21, 5, 5, '2026-05-17 21:00:00', 'Ночной 2D', 440.00),

-- === 18 мая 2026 (завтра) ===
(22, 2, 1, '2026-05-18 10:00:00', '2D',   350.00),
(23, 1, 1, '2026-05-18 12:30:00', '3D',   450.00),
(24, 5, 1, '2026-05-18 15:30:00', 'IMAX', 470.00),
(25, 6, 1, '2026-05-18 18:30:00', '2D',   490.00),
(26, 3, 1, '2026-05-18 21:30:00', 'Ночной 2D', 420.00),

(27, 1, 2, '2026-05-18 11:00:00', '2D',   330.00),
(28, 4, 2, '2026-05-18 14:00:00', '2D',   370.00),
(29, 2, 2, '2026-05-18 17:00:00', '3D',   410.00),
(30, 5, 2, '2026-05-18 20:00:00', 'IMAX', 480.00),

(31, 6, 3, '2026-05-18 10:30:00', '2D',   400.00),
(32, 3, 3, '2026-05-18 13:00:00', '2D',   390.00),
(33, 1, 3, '2026-05-18 16:00:00', '3D',   530.00),
(34, 4, 3, '2026-05-18 19:00:00', 'VIP 3D', 550.00),

(35, 5, 4, '2026-05-18 11:30:00', '2D',   370.00),
(36, 1, 4, '2026-05-18 14:30:00', 'IMAX', 490.00),
(37, 2, 4, '2026-05-18 17:30:00', '3D',   440.00),
(38, 6, 4, '2026-05-18 20:30:00', '2D',   460.00),

(39, 3, 5, '2026-05-18 12:00:00', '2D',   350.00),
(40, 4, 5, '2026-05-18 15:00:00', '2D',   360.00),
(41, 5, 5, '2026-05-18 18:00:00', '3D',   430.00),
(42, 2, 5, '2026-05-18 21:00:00', 'Ночной IMAX', 500.00),

-- === 19 мая 2026 (послезавтра) ===
(43, 5, 1, '2026-05-19 10:00:00', '2D',   360.00),
(44, 3, 1, '2026-05-19 12:30:00', '2D',   340.00),
(45, 1, 1, '2026-05-19 15:30:00', 'IMAX', 460.00),
(46, 4, 1, '2026-05-19 18:30:00', '3D',   480.00),
(47, 2, 1, '2026-05-19 21:30:00', 'Ночной 3D', 510.00),

(48, 6, 2, '2026-05-19 11:00:00', '2D',   390.00),
(49, 1, 2, '2026-05-19 14:00:00', '3D',   420.00),
(50, 3, 2, '2026-05-19 17:00:00', '2D',   350.00),
(51, 5, 2, '2026-05-19 20:00:00', 'IMAX', 470.00),

(52, 2, 3, '2026-05-19 10:30:00', '2D',   380.00),
(53, 4, 3, '2026-05-19 13:00:00', 'VIP 2D', 420.00),
(54, 6, 3, '2026-05-19 16:00:00', '3D',   490.00),
(55, 1, 3, '2026-05-19 19:00:00', '3D',   540.00),

(56, 1, 4, '2026-05-19 11:30:00', '2D',   370.00),
(57, 5, 4, '2026-05-19 14:30:00', '2D',   380.00),
(58, 3, 4, '2026-05-19 17:30:00', '2D',   360.00),
(59, 6, 4, '2026-05-19 20:30:00', '2D',   450.00),

(60, 4, 5, '2026-05-19 12:00:00', '2D',   350.00),
(61, 2, 5, '2026-05-19 15:00:00', '3D',   400.00),
(62, 1, 5, '2026-05-19 18:00:00', '2D',   420.00),
(63, 5, 5, '2026-05-19 21:00:00', 'Ночной 2D', 450.00);

-- Сброс автоинкремента после явных id
ALTER TABLE `halls` AUTO_INCREMENT = 6;
ALTER TABLE `movies` AUTO_INCREMENT = 7;
ALTER TABLE `sessions` AUTO_INCREMENT = 64;
ALTER TABLE `orders` AUTO_INCREMENT = 1;
ALTER TABLE `tickets` AUTO_INCREMENT = 1;

SET FOREIGN_KEY_CHECKS = 1;

-- =============================================================================
-- Готово. Запустите backend (python app.py) и frontend (npm start).
-- =============================================================================
