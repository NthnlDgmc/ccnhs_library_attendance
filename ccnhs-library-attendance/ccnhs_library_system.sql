-- phpMyAdmin SQL Dump
-- version 5.2.1
-- https://www.phpmyadmin.net/
--
-- Host: 127.0.0.1
-- Generation Time: May 18, 2026 at 08:06 PM
-- Server version: 10.4.32-MariaDB
-- PHP Version: 8.2.12

SET SQL_MODE = "NO_AUTO_VALUE_ON_ZERO";
START TRANSACTION;
SET time_zone = "+00:00";


/*!40101 SET @OLD_CHARACTER_SET_CLIENT=@@CHARACTER_SET_CLIENT */;
/*!40101 SET @OLD_CHARACTER_SET_RESULTS=@@CHARACTER_SET_RESULTS */;
/*!40101 SET @OLD_COLLATION_CONNECTION=@@COLLATION_CONNECTION */;
/*!40101 SET NAMES utf8mb4 */;

--
-- Database: `ccnhs_library_system`
--

-- --------------------------------------------------------

--
-- Table structure for table `admin`
--

CREATE TABLE `admin` (
  `id` int(11) NOT NULL,
  `contact_number` varchar(11) NOT NULL,
  `email` varchar(100) NOT NULL,
  `password` varchar(60) NOT NULL,
  `first_name` varchar(50) NOT NULL,
  `last_name` varchar(50) NOT NULL,
  `created_at` timestamp NOT NULL DEFAULT current_timestamp()
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

--
-- Dumping data for table `admin`
--

INSERT INTO `admin` (`id`, `contact_number`, `email`, `password`, `first_name`, `last_name`, `created_at`) VALUES
(5, '09852843356', 'admin@gmail.com', '$2a$10$1PywAM8eHra3ZSs2ai5pKOnXnhfgQGzHubzqBsMD4R8V2qDMaBPsW', 'Nathaniel', 'Dagamac', '2026-05-10 17:37:56');

-- --------------------------------------------------------

--
-- Table structure for table `attendance_logs`
--

CREATE TABLE `attendance_logs` (
  `id` int(11) NOT NULL,
  `id_number` varchar(10) NOT NULL,
  `first_name` varchar(50) NOT NULL,
  `last_name` varchar(50) NOT NULL,
  `year_level` int(10) NOT NULL,
  `strand` varchar(50) NOT NULL,
  `date` date NOT NULL,
  `time_in` time NOT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

--
-- Dumping data for table `attendance_logs`
--

INSERT INTO `attendance_logs` (`id`, `id_number`, `first_name`, `last_name`, `year_level`, `strand`, `date`, `time_in`) VALUES
(17, '23-02140', 'Nathaniel', 'Dagamac', 12, 'TVL ICT', '2026-04-01', '23:50:35'),
(20, '23-02140', 'Nathaniel', 'Dagamac', 12, 'TVL ICT', '2026-04-01', '00:01:41'),
(21, '23-02140', 'Nathaniel', 'Dagamac', 12, 'TVL ICT', '2026-04-01', '00:12:36'),
(26, '23-02140', 'Nathaniel', 'Dagamac', 12, 'TVL ICT', '2026-04-06', '23:41:44'),
(27, '23-02140', 'Nathaniel', 'Dagamac', 12, 'TVL ICT', '2026-04-07', '21:23:30'),
(31, '23-02140', 'Nathaniel', 'Dagamac', 12, 'TVL ICT', '2026-04-21', '14:37:15');

-- --------------------------------------------------------

--
-- Table structure for table `daily_attendance_reports`
--

CREATE TABLE `daily_attendance_reports` (
  `id` int(11) NOT NULL,
  `id_number` varchar(10) NOT NULL,
  `first_name` varchar(50) NOT NULL,
  `last_name` varchar(50) NOT NULL,
  `year_level` int(10) NOT NULL,
  `strand` varchar(50) NOT NULL,
  `date` date NOT NULL DEFAULT current_timestamp(),
  `time_in` time NOT NULL DEFAULT current_timestamp()
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

-- --------------------------------------------------------

--
-- Table structure for table `students`
--

CREATE TABLE `students` (
  `id` int(11) NOT NULL,
  `id_number` varchar(20) NOT NULL,
  `first_name` varchar(50) NOT NULL,
  `last_name` varchar(50) NOT NULL,
  `year_level` int(20) NOT NULL,
  `strand` varchar(50) NOT NULL,
  `is_active` tinyint(1) NOT NULL,
  `password` varchar(60) NOT NULL,
  `created_at` timestamp NOT NULL DEFAULT current_timestamp()
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

--
-- Dumping data for table `students`
--

INSERT INTO `students` (`id`, `id_number`, `first_name`, `last_name`, `year_level`, `strand`, `is_active`, `password`, `created_at`) VALUES
(26, '23-02140', 'Nathaniel', 'Dagamac', 12, 'TVL ICT', 1, '$2a$10$INQ1dpHnBUBdPkITQFFAgef0qDjiNZ8k0p6VCDA2ugp8oQLL/Tmku', '2026-04-01 15:48:54'),
(31, '23-02328', 'Analyn', 'Ale', 11, 'GAS', 1, '$2a$10$svU5K1PnuVz8RvOi7lm.eOS3hHMvmzeYViqXWOKi6QVSpWXII6EBW', '2026-04-06 14:24:05'),
(32, '23-02191', 'Kier Vince', 'Bohol', 11, 'HUMSS', 1, '$2a$10$6sZx47s9RfhW7FdA1BRCAumgvhJtD23xwrRxNYA4mMCu/ApNvjCm6', '2026-04-06 14:27:09'),
(33, '23-02165', 'Carl Jester', 'Porcadilla', 11, 'ABM', 1, '$2a$10$Ges7AFOzjPYzGoAeGiYImOE4L8nveA1tQ8i4.TL/J.BG0/gjKddJS', '2026-04-06 14:28:37'),
(40, '23-01234', 'Janette', 'Baga', 12, 'ILY', 1, '$2a$10$ylY4Cx2xKvIfGp.5aYh/lOkKPnm9WvzDQOK44WpYPsMUcPMlFiLnq', '2026-05-10 16:32:51');

--
-- Indexes for dumped tables
--

--
-- Indexes for table `admin`
--
ALTER TABLE `admin`
  ADD PRIMARY KEY (`id`);

--
-- Indexes for table `attendance_logs`
--
ALTER TABLE `attendance_logs`
  ADD PRIMARY KEY (`id`);

--
-- Indexes for table `daily_attendance_reports`
--
ALTER TABLE `daily_attendance_reports`
  ADD PRIMARY KEY (`id`);

--
-- Indexes for table `students`
--
ALTER TABLE `students`
  ADD PRIMARY KEY (`id`);

--
-- AUTO_INCREMENT for dumped tables
--

--
-- AUTO_INCREMENT for table `admin`
--
ALTER TABLE `admin`
  MODIFY `id` int(11) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=6;

--
-- AUTO_INCREMENT for table `attendance_logs`
--
ALTER TABLE `attendance_logs`
  MODIFY `id` int(11) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=40;

--
-- AUTO_INCREMENT for table `daily_attendance_reports`
--
ALTER TABLE `daily_attendance_reports`
  MODIFY `id` int(11) NOT NULL AUTO_INCREMENT;

--
-- AUTO_INCREMENT for table `students`
--
ALTER TABLE `students`
  MODIFY `id` int(11) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=46;
COMMIT;

/*!40101 SET CHARACTER_SET_CLIENT=@OLD_CHARACTER_SET_CLIENT */;
/*!40101 SET CHARACTER_SET_RESULTS=@OLD_CHARACTER_SET_RESULTS */;
/*!40101 SET COLLATION_CONNECTION=@OLD_COLLATION_CONNECTION */;
