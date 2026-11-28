-- MySQL dump 10.13  Distrib 8.4.9, for Win64 (x86_64)
--
-- Host: 127.0.0.1    Database: union_del_sur
-- ------------------------------------------------------
-- Server version	8.4.9

/*!40101 SET @OLD_CHARACTER_SET_CLIENT=@@CHARACTER_SET_CLIENT */;
/*!40101 SET @OLD_CHARACTER_SET_RESULTS=@@CHARACTER_SET_RESULTS */;
/*!40101 SET @OLD_COLLATION_CONNECTION=@@COLLATION_CONNECTION */;
/*!50503 SET NAMES utf8mb4 */;
/*!40103 SET @OLD_TIME_ZONE=@@TIME_ZONE */;
/*!40103 SET TIME_ZONE='+00:00' */;
/*!40014 SET @OLD_UNIQUE_CHECKS=@@UNIQUE_CHECKS, UNIQUE_CHECKS=0 */;
/*!40014 SET @OLD_FOREIGN_KEY_CHECKS=@@FOREIGN_KEY_CHECKS, FOREIGN_KEY_CHECKS=0 */;
/*!40101 SET @OLD_SQL_MODE=@@SQL_MODE, SQL_MODE='NO_AUTO_VALUE_ON_ZERO' */;
/*!40111 SET @OLD_SQL_NOTES=@@SQL_NOTES, SQL_NOTES=0 */;

--
-- Table structure for table `asistencias`
--

DROP TABLE IF EXISTS `asistencias`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `asistencias` (
  `id` int NOT NULL AUTO_INCREMENT,
  `jugador_id` int NOT NULL,
  `categoria_id` int NOT NULL,
  `fecha` date NOT NULL,
  `presente` tinyint(1) NOT NULL DEFAULT '0',
  `observaciones` varchar(500) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  PRIMARY KEY (`id`),
  UNIQUE KEY `uq_asistencia` (`jugador_id`,`fecha`)
) ENGINE=InnoDB AUTO_INCREMENT=192 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `asistencias`
--

LOCK TABLES `asistencias` WRITE;
/*!40000 ALTER TABLE `asistencias` DISABLE KEYS */;
INSERT INTO `asistencias` VALUES (1,1,1,'2026-11-27',1,NULL),(2,2,1,'2026-11-27',1,NULL),(3,3,1,'2026-11-27',1,NULL),(4,4,1,'2026-11-27',0,NULL),(5,5,1,'2026-11-27',1,NULL),(6,6,2,'2026-11-27',1,NULL),(7,7,2,'2026-11-27',1,NULL),(8,8,2,'2026-11-27',0,NULL),(9,9,2,'2026-11-27',1,NULL),(10,10,2,'2026-11-27',1,NULL),(11,11,3,'2026-11-27',1,NULL),(12,12,3,'2026-11-27',0,NULL),(13,13,3,'2026-11-27',1,NULL),(14,14,3,'2026-11-27',1,NULL),(15,15,3,'2026-11-27',1,NULL),(16,16,4,'2026-11-27',0,NULL),(17,17,4,'2026-11-27',1,NULL),(18,18,4,'2026-11-27',1,NULL),(19,19,4,'2026-11-27',1,NULL),(20,20,4,'2026-11-27',0,NULL),(21,21,5,'2026-11-27',1,NULL),(22,22,5,'2026-11-27',1,NULL),(23,23,5,'2026-11-27',1,NULL),(24,24,5,'2026-11-27',0,NULL),(25,25,5,'2026-11-27',1,NULL),(26,26,6,'2026-11-27',1,NULL),(27,27,6,'2026-11-27',1,NULL),(28,28,6,'2026-11-27',0,NULL),(29,29,6,'2026-11-27',1,NULL),(30,30,6,'2026-11-27',1,NULL),(32,1,1,'2026-11-25',1,NULL),(33,2,1,'2026-11-25',1,NULL),(34,3,1,'2026-11-25',0,NULL),(35,4,1,'2026-11-25',1,NULL),(36,5,1,'2026-11-25',1,NULL),(37,6,2,'2026-11-25',1,NULL),(38,7,2,'2026-11-25',0,NULL),(39,8,2,'2026-11-25',1,NULL),(40,9,2,'2026-11-25',1,NULL),(41,10,2,'2026-11-25',1,NULL),(42,11,3,'2026-11-25',0,NULL),(43,12,3,'2026-11-25',1,NULL),(44,13,3,'2026-11-25',1,NULL),(45,14,3,'2026-11-25',1,NULL),(46,15,3,'2026-11-25',0,NULL),(47,16,4,'2026-11-25',1,NULL),(48,17,4,'2026-11-25',1,NULL),(49,18,4,'2026-11-25',1,NULL),(50,19,4,'2026-11-25',0,NULL),(51,20,4,'2026-11-25',1,NULL),(52,21,5,'2026-11-25',1,NULL),(53,22,5,'2026-11-25',1,NULL),(54,23,5,'2026-11-25',0,NULL),(55,24,5,'2026-11-25',1,NULL),(56,25,5,'2026-11-25',1,NULL),(57,26,6,'2026-11-25',1,NULL),(58,27,6,'2026-11-25',0,NULL),(59,28,6,'2026-11-25',1,NULL),(60,29,6,'2026-11-25',1,NULL),(61,30,6,'2026-11-25',1,NULL),(63,1,1,'2026-11-22',1,NULL),(64,2,1,'2026-11-22',0,NULL),(65,3,1,'2026-11-22',1,NULL),(66,4,1,'2026-11-22',1,NULL),(67,5,1,'2026-11-22',1,NULL),(68,6,2,'2026-11-22',0,NULL),(69,7,2,'2026-11-22',1,NULL),(70,8,2,'2026-11-22',1,NULL),(71,9,2,'2026-11-22',1,NULL),(72,10,2,'2026-11-22',0,NULL),(73,11,3,'2026-11-22',1,NULL),(74,12,3,'2026-11-22',1,NULL),(75,13,3,'2026-11-22',1,NULL),(76,14,3,'2026-11-22',0,NULL),(77,15,3,'2026-11-22',1,NULL),(78,16,4,'2026-11-22',1,NULL),(79,17,4,'2026-11-22',1,NULL),(80,18,4,'2026-11-22',0,NULL),(81,19,4,'2026-11-22',1,NULL),(82,20,4,'2026-11-22',1,NULL),(83,21,5,'2026-11-22',1,NULL),(84,22,5,'2026-11-22',0,NULL),(85,23,5,'2026-11-22',1,NULL),(86,24,5,'2026-11-22',1,NULL),(87,25,5,'2026-11-22',1,NULL),(88,26,6,'2026-11-22',0,NULL),(89,27,6,'2026-11-22',1,NULL),(90,28,6,'2026-11-22',1,NULL),(91,29,6,'2026-11-22',1,NULL),(92,30,6,'2026-11-22',0,NULL),(94,1,1,'2026-11-20',0,NULL),(95,2,1,'2026-11-20',1,NULL),(96,3,1,'2026-11-20',1,NULL),(97,4,1,'2026-11-20',1,NULL),(98,5,1,'2026-11-20',0,NULL),(99,6,2,'2026-11-20',1,NULL),(100,7,2,'2026-11-20',1,NULL),(101,8,2,'2026-11-20',1,NULL),(102,9,2,'2026-11-20',0,NULL),(103,10,2,'2026-11-20',1,NULL),(104,11,3,'2026-11-20',1,NULL),(105,12,3,'2026-11-20',1,NULL),(106,13,3,'2026-11-20',0,NULL),(107,14,3,'2026-11-20',1,NULL),(108,15,3,'2026-11-20',1,NULL),(109,16,4,'2026-11-20',1,NULL),(110,17,4,'2026-11-20',0,NULL),(111,18,4,'2026-11-20',1,NULL),(112,19,4,'2026-11-20',1,NULL),(113,20,4,'2026-11-20',1,NULL),(114,21,5,'2026-11-20',0,NULL),(115,22,5,'2026-11-20',1,NULL),(116,23,5,'2026-11-20',1,NULL),(117,24,5,'2026-11-20',1,NULL),(118,25,5,'2026-11-20',0,NULL),(119,26,6,'2026-11-20',1,NULL),(120,27,6,'2026-11-20',1,NULL),(121,28,6,'2026-11-20',1,NULL),(122,29,6,'2026-11-20',0,NULL),(123,30,6,'2026-11-20',1,NULL),(125,1,1,'2026-11-18',1,NULL),(126,2,1,'2026-11-18',1,NULL),(127,3,1,'2026-11-18',1,NULL),(128,4,1,'2026-11-18',0,NULL),(129,5,1,'2026-11-18',1,NULL),(130,6,2,'2026-11-18',1,NULL),(131,7,2,'2026-11-18',1,NULL),(132,8,2,'2026-11-18',0,NULL),(133,9,2,'2026-11-18',1,NULL),(134,10,2,'2026-11-18',1,NULL),(135,11,3,'2026-11-18',1,NULL),(136,12,3,'2026-11-18',0,NULL),(137,13,3,'2026-11-18',1,NULL),(138,14,3,'2026-11-18',1,NULL),(139,15,3,'2026-11-18',1,NULL),(140,16,4,'2026-11-18',0,NULL),(141,17,4,'2026-11-18',1,NULL),(142,18,4,'2026-11-18',1,NULL),(143,19,4,'2026-11-18',1,NULL),(144,20,4,'2026-11-18',0,NULL),(145,21,5,'2026-11-18',1,NULL),(146,22,5,'2026-11-18',1,NULL),(147,23,5,'2026-11-18',1,NULL),(148,24,5,'2026-11-18',0,NULL),(149,25,5,'2026-11-18',1,NULL),(150,26,6,'2026-11-18',1,NULL),(151,27,6,'2026-11-18',1,NULL),(152,28,6,'2026-11-18',0,NULL),(153,29,6,'2026-11-18',1,NULL),(154,30,6,'2026-11-18',1,NULL),(156,1,1,'2026-11-15',1,NULL),(157,2,1,'2026-11-15',1,NULL),(158,3,1,'2026-11-15',0,NULL),(159,4,1,'2026-11-15',1,NULL),(160,5,1,'2026-11-15',1,NULL),(161,6,2,'2026-11-15',1,NULL),(162,7,2,'2026-11-15',0,NULL),(163,8,2,'2026-11-15',1,NULL),(164,9,2,'2026-11-15',1,NULL),(165,10,2,'2026-11-15',1,NULL),(166,11,3,'2026-11-15',0,NULL),(167,12,3,'2026-11-15',1,NULL),(168,13,3,'2026-11-15',1,NULL),(169,14,3,'2026-11-15',1,NULL),(170,15,3,'2026-11-15',0,NULL),(171,16,4,'2026-11-15',1,NULL),(172,17,4,'2026-11-15',1,NULL),(173,18,4,'2026-11-15',1,NULL),(174,19,4,'2026-11-15',0,NULL),(175,20,4,'2026-11-15',1,NULL),(176,21,5,'2026-11-15',1,NULL),(177,22,5,'2026-11-15',1,NULL),(178,23,5,'2026-11-15',0,NULL),(179,24,5,'2026-11-15',1,NULL),(180,25,5,'2026-11-15',1,NULL),(181,26,6,'2026-11-15',1,NULL),(182,27,6,'2026-11-15',0,NULL),(183,28,6,'2026-11-15',1,NULL),(184,29,6,'2026-11-15',1,NULL),(185,30,6,'2026-11-15',1,NULL),(187,5,1,'2026-11-28',1,NULL),(188,1,1,'2026-11-28',1,NULL),(189,3,1,'2026-11-28',0,NULL),(190,4,1,'2026-11-28',0,NULL),(191,2,1,'2026-11-28',0,NULL);
/*!40000 ALTER TABLE `asistencias` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `carnets_liga`
--

DROP TABLE IF EXISTS `carnets_liga`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `carnets_liga` (
  `id` int NOT NULL AUTO_INCREMENT,
  `jugador_id` int NOT NULL,
  `numero_carnet` varchar(100) COLLATE utf8mb4_unicode_ci NOT NULL,
  `temporada` varchar(20) COLLATE utf8mb4_unicode_ci NOT NULL,
  `estado` enum('activo','vencido','pendiente') COLLATE utf8mb4_unicode_ci NOT NULL DEFAULT 'pendiente',
  `fecha_emision` date DEFAULT NULL,
  `fecha_vencimiento` date DEFAULT NULL,
  `created_at` datetime NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`)
) ENGINE=InnoDB AUTO_INCREMENT=28 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `carnets_liga`
--

LOCK TABLES `carnets_liga` WRITE;
/*!40000 ALTER TABLE `carnets_liga` DISABLE KEYS */;
INSERT INTO `carnets_liga` VALUES (1,1,'LCH-00001','2026','activo','2026-05-28','2027-05-28','2026-11-28 11:33:05'),(2,2,'LCH-00002','2026','activo','2026-05-28','2027-05-28','2026-11-28 11:33:05'),(3,3,'LCH-00003','2026','activo','2026-05-28','2027-05-28','2026-11-28 11:33:05'),(4,4,'LCH-00004','2026','activo','2026-05-28','2027-05-28','2026-11-28 11:33:05'),(5,5,'LCH-00005','2026','activo','2026-05-28','2027-05-28','2026-11-28 11:33:05'),(6,6,'EN TRÁMITE','2026','pendiente',NULL,NULL,'2026-11-28 11:33:05'),(7,7,'LCH-00007','2026','vencido','2025-11-28','2026-11-18','2026-11-28 11:33:05'),(8,9,'LCH-00009','2026','activo','2026-05-28','2027-05-28','2026-11-28 11:33:05'),(9,10,'LCH-00010','2026','activo','2026-05-28','2027-05-28','2026-11-28 11:33:05'),(10,11,'LCH-00011','2026','activo','2026-05-28','2027-05-28','2026-11-28 11:33:05'),(11,12,'LCH-00012','2026','activo','2026-05-28','2027-05-28','2026-11-28 11:33:05'),(12,13,'LCH-00013','2026','activo','2026-05-28','2027-05-28','2026-11-28 11:33:05'),(13,14,'EN TRÁMITE','2026','pendiente',NULL,NULL,'2026-11-28 11:33:05'),(14,15,'LCH-00015','2026','vencido','2025-11-28','2026-11-18','2026-11-28 11:33:05'),(15,17,'LCH-00017','2026','activo','2026-05-28','2027-05-28','2026-11-28 11:33:05'),(16,18,'LCH-00018','2026','activo','2026-05-28','2027-05-28','2026-11-28 11:33:05'),(17,19,'LCH-00019','2026','activo','2026-05-28','2027-05-28','2026-11-28 11:33:05'),(18,20,'LCH-00020','2026','activo','2026-05-28','2027-05-28','2026-11-28 11:33:05'),(19,21,'LCH-00021','2026','activo','2026-05-28','2027-05-28','2026-11-28 11:33:05'),(20,22,'EN TRÁMITE','2026','pendiente',NULL,NULL,'2026-11-28 11:33:05'),(21,23,'LCH-00023','2026','vencido','2025-11-28','2026-11-18','2026-11-28 11:33:05'),(22,25,'LCH-00025','2026','activo','2026-05-28','2027-05-28','2026-11-28 11:33:05'),(23,26,'LCH-00026','2026','activo','2026-05-28','2027-05-28','2026-11-28 11:33:05'),(24,27,'LCH-00027','2026','activo','2026-05-28','2027-05-28','2026-11-28 11:33:05'),(25,28,'LCH-00028','2026','activo','2026-05-28','2027-05-28','2026-11-28 11:33:05'),(26,29,'LCH-00029','2026','activo','2026-05-28','2027-05-28','2026-11-28 11:33:05'),(27,30,'EN TRÁMITE','2026','pendiente',NULL,NULL,'2026-11-28 11:33:05');
/*!40000 ALTER TABLE `carnets_liga` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `categorias`
--

DROP TABLE IF EXISTS `categorias`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `categorias` (
  `id` int NOT NULL AUTO_INCREMENT,
  `nombre` varchar(100) COLLATE utf8mb4_unicode_ci NOT NULL,
  `anio_nacimiento_desde` int NOT NULL,
  `anio_nacimiento_hasta` int NOT NULL,
  `entrenador_id` int DEFAULT NULL,
  `activo` tinyint(1) NOT NULL DEFAULT '1',
  `created_at` datetime NOT NULL DEFAULT CURRENT_TIMESTAMP,
  `monto_cuota` decimal(10,2) NOT NULL DEFAULT '15000.00',
  PRIMARY KEY (`id`)
) ENGINE=InnoDB AUTO_INCREMENT=7 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `categorias`
--

LOCK TABLES `categorias` WRITE;
/*!40000 ALTER TABLE `categorias` DISABLE KEYS */;
INSERT INTO `categorias` VALUES (1,'Sub-8',2018,2019,2,1,'2026-11-28 11:21:52',15000.00),(2,'Sub-10',2016,2017,2,1,'2026-11-28 11:21:52',15000.00),(3,'Sub-12',2014,2015,2,1,'2026-11-28 11:21:52',15000.00),(4,'Sub-14',2012,2013,3,1,'2026-11-28 11:21:52',15000.00),(5,'Sub-16',2010,2011,3,1,'2026-11-28 11:21:52',15000.00),(6,'Sub-18',2008,2009,3,1,'2026-11-28 11:21:52',15000.00);
/*!40000 ALTER TABLE `categorias` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `cuotas`
--

DROP TABLE IF EXISTS `cuotas`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `cuotas` (
  `id` int NOT NULL AUTO_INCREMENT,
  `jugador_id` int NOT NULL,
  `periodo_mes` tinyint NOT NULL,
  `periodo_anio` smallint NOT NULL,
  `monto` decimal(10,2) NOT NULL,
  `descuento_hermanos` decimal(10,2) NOT NULL DEFAULT '0.00',
  `estado` enum('pendiente','pagada','vencida') COLLATE utf8mb4_unicode_ci NOT NULL DEFAULT 'pendiente',
  `fecha_vencimiento` date NOT NULL,
  `created_at` datetime NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  UNIQUE KEY `uq_cuota_jugador_periodo` (`jugador_id`,`periodo_mes`,`periodo_anio`)
) ENGINE=InnoDB AUTO_INCREMENT=61 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `cuotas`
--

LOCK TABLES `cuotas` WRITE;
/*!40000 ALTER TABLE `cuotas` DISABLE KEYS */;
INSERT INTO `cuotas` VALUES (1,1,10,2026,15000.00,1500.00,'pagada','2026-10-10','2026-11-28 11:33:05'),(2,2,10,2026,15000.00,0.00,'pagada','2026-10-10','2026-11-28 11:33:05'),(3,3,10,2026,15000.00,0.00,'pagada','2026-10-10','2026-11-28 11:33:05'),(4,4,10,2026,15000.00,0.00,'pagada','2026-10-10','2026-11-28 11:33:05'),(5,5,10,2026,15000.00,0.00,'vencida','2026-10-10','2026-11-28 11:33:05'),(6,6,10,2026,15000.00,0.00,'pagada','2026-10-10','2026-11-28 11:33:05'),(7,7,10,2026,15000.00,1500.00,'pagada','2026-10-10','2026-11-28 11:33:05'),(8,8,10,2026,15000.00,0.00,'pagada','2026-10-10','2026-11-28 11:33:05'),(9,9,10,2026,15000.00,0.00,'pagada','2026-10-10','2026-11-28 11:33:05'),(10,10,10,2026,15000.00,1500.00,'vencida','2026-10-10','2026-11-28 11:33:05'),(11,11,10,2026,15000.00,1500.00,'pagada','2026-10-10','2026-11-28 11:33:05'),(12,12,10,2026,15000.00,0.00,'pagada','2026-10-10','2026-11-28 11:33:05'),(13,13,10,2026,15000.00,0.00,'pagada','2026-10-10','2026-11-28 11:33:05'),(14,14,10,2026,15000.00,0.00,'pagada','2026-10-10','2026-11-28 11:33:05'),(15,15,10,2026,15000.00,1500.00,'vencida','2026-10-10','2026-11-28 11:33:05'),(16,16,10,2026,15000.00,0.00,'pagada','2026-10-10','2026-11-28 11:33:05'),(17,17,10,2026,15000.00,0.00,'pagada','2026-10-10','2026-11-28 11:33:05'),(18,18,10,2026,15000.00,0.00,'pagada','2026-10-10','2026-11-28 11:33:05'),(19,19,10,2026,15000.00,1500.00,'pagada','2026-10-10','2026-11-28 11:33:05'),(20,20,10,2026,15000.00,0.00,'vencida','2026-10-10','2026-11-28 11:33:05'),(21,21,10,2026,15000.00,0.00,'pagada','2026-10-10','2026-11-28 11:33:05'),(22,22,10,2026,15000.00,0.00,'pagada','2026-10-10','2026-11-28 11:33:05'),(23,23,10,2026,15000.00,0.00,'pagada','2026-10-10','2026-11-28 11:33:05'),(24,24,10,2026,15000.00,1500.00,'pagada','2026-10-10','2026-11-28 11:33:05'),(25,25,10,2026,15000.00,0.00,'vencida','2026-10-10','2026-11-28 11:33:05'),(26,26,10,2026,15000.00,0.00,'pagada','2026-10-10','2026-11-28 11:33:05'),(27,27,10,2026,15000.00,0.00,'pagada','2026-10-10','2026-11-28 11:33:05'),(28,28,10,2026,15000.00,0.00,'pagada','2026-10-10','2026-11-28 11:33:05'),(29,29,10,2026,15000.00,0.00,'pagada','2026-10-10','2026-11-28 11:33:05'),(30,30,10,2026,15000.00,0.00,'vencida','2026-10-10','2026-11-28 11:33:05'),(31,1,11,2026,15000.00,1500.00,'vencida','2026-11-10','2026-11-28 11:33:05'),(32,2,11,2026,15000.00,0.00,'vencida','2026-11-10','2026-11-28 11:33:05'),(33,3,11,2026,15000.00,0.00,'pagada','2026-11-10','2026-11-28 11:33:05'),(34,4,11,2026,15000.00,0.00,'vencida','2026-11-10','2026-11-28 11:33:05'),(35,5,11,2026,15000.00,0.00,'vencida','2026-11-10','2026-11-28 11:33:05'),(36,6,11,2026,15000.00,0.00,'pagada','2026-11-10','2026-11-28 11:33:05'),(37,7,11,2026,15000.00,1500.00,'vencida','2026-11-10','2026-11-28 11:33:05'),(38,8,11,2026,15000.00,0.00,'pagada','2026-11-10','2026-11-28 11:33:05'),(39,9,11,2026,15000.00,0.00,'pagada','2026-11-10','2026-11-28 11:33:05'),(40,10,11,2026,15000.00,1500.00,'vencida','2026-11-10','2026-11-28 11:33:05'),(41,11,11,2026,15000.00,1500.00,'vencida','2026-11-10','2026-11-28 11:33:05'),(42,12,11,2026,15000.00,0.00,'pagada','2026-11-10','2026-11-28 11:33:05'),(43,13,11,2026,15000.00,0.00,'vencida','2026-11-10','2026-11-28 11:33:05'),(44,14,11,2026,15000.00,0.00,'vencida','2026-11-10','2026-11-28 11:33:05'),(45,15,11,2026,15000.00,1500.00,'pagada','2026-11-10','2026-11-28 11:33:05'),(46,16,11,2026,15000.00,0.00,'vencida','2026-11-10','2026-11-28 11:33:05'),(47,17,11,2026,15000.00,0.00,'vencida','2026-11-10','2026-11-28 11:33:05'),(48,18,11,2026,15000.00,0.00,'pagada','2026-11-10','2026-11-28 11:33:05'),(49,19,11,2026,15000.00,1500.00,'vencida','2026-11-10','2026-11-28 11:33:05'),(50,20,11,2026,15000.00,0.00,'vencida','2026-11-10','2026-11-28 11:33:05'),(51,21,11,2026,15000.00,0.00,'pagada','2026-11-10','2026-11-28 11:33:05'),(52,22,11,2026,15000.00,0.00,'vencida','2026-11-10','2026-11-28 11:33:05'),(53,23,11,2026,15000.00,0.00,'vencida','2026-11-10','2026-11-28 11:33:05'),(54,24,11,2026,15000.00,1500.00,'pagada','2026-11-10','2026-11-28 11:33:05'),(55,25,11,2026,15000.00,0.00,'vencida','2026-11-10','2026-11-28 11:33:05'),(56,26,11,2026,15000.00,0.00,'vencida','2026-11-10','2026-11-28 11:33:05'),(57,27,11,2026,15000.00,0.00,'pagada','2026-11-10','2026-11-28 11:33:05'),(58,28,11,2026,15000.00,0.00,'vencida','2026-11-10','2026-11-28 11:33:05'),(59,29,11,2026,15000.00,0.00,'vencida','2026-11-10','2026-11-28 11:33:05'),(60,30,11,2026,15000.00,0.00,'pagada','2026-11-10','2026-11-28 11:33:05');
/*!40000 ALTER TABLE `cuotas` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `goleadores`
--

DROP TABLE IF EXISTS `goleadores`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `goleadores` (
  `id` int NOT NULL AUTO_INCREMENT,
  `partido_id` int NOT NULL,
  `jugador_id` int NOT NULL,
  `cantidad` int NOT NULL DEFAULT '1',
  PRIMARY KEY (`id`)
) ENGINE=InnoDB AUTO_INCREMENT=19 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `goleadores`
--

LOCK TABLES `goleadores` WRITE;
/*!40000 ALTER TABLE `goleadores` DISABLE KEYS */;
INSERT INTO `goleadores` VALUES (1,1,1,1),(2,1,2,1),(3,5,6,2),(4,5,7,1),(5,6,6,1),(6,9,11,1),(7,9,12,1),(8,10,11,1),(9,10,12,1),(10,13,16,2),(11,13,17,1),(12,17,21,1),(13,17,22,1),(14,18,21,1),(15,21,26,2),(16,21,27,1),(17,22,26,1),(18,22,27,1);
/*!40000 ALTER TABLE `goleadores` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `grupos_familiares`
--

DROP TABLE IF EXISTS `grupos_familiares`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `grupos_familiares` (
  `id` int NOT NULL AUTO_INCREMENT,
  `nombre_contacto` varchar(200) COLLATE utf8mb4_unicode_ci NOT NULL,
  `telefono` varchar(50) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `email` varchar(200) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `activo` tinyint(1) NOT NULL DEFAULT '1',
  `created_at` datetime NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`)
) ENGINE=InnoDB AUTO_INCREMENT=6 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `grupos_familiares`
--

LOCK TABLES `grupos_familiares` WRITE;
/*!40000 ALTER TABLE `grupos_familiares` DISABLE KEYS */;
INSERT INTO `grupos_familiares` VALUES (1,'Juan Pérez','3624000001','juan@mail.com',1,'2026-11-28 11:33:05'),(2,'Laura González','3624000002','laura@mail.com',1,'2026-11-28 11:33:05'),(3,'Carolina Herrera','3624000003','carolina@mail.com',1,'2026-11-28 11:33:05'),(4,'Marcela López','3624000004','marcela@mail.com',1,'2026-11-28 11:33:05'),(5,'Romina Ríos','3624000005','romina@mail.com',1,'2026-11-28 11:33:05');
/*!40000 ALTER TABLE `grupos_familiares` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `jugadores`
--

DROP TABLE IF EXISTS `jugadores`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `jugadores` (
  `id` int NOT NULL AUTO_INCREMENT,
  `nombre` varchar(100) COLLATE utf8mb4_unicode_ci NOT NULL,
  `apellido` varchar(100) COLLATE utf8mb4_unicode_ci NOT NULL,
  `dni` varchar(20) COLLATE utf8mb4_unicode_ci NOT NULL,
  `fecha_nacimiento` date NOT NULL,
  `categoria_id` int NOT NULL,
  `grupo_familiar_id` int DEFAULT NULL,
  `activo` tinyint(1) NOT NULL DEFAULT '1',
  `fecha_alta` datetime NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  UNIQUE KEY `dni` (`dni`)
) ENGINE=InnoDB AUTO_INCREMENT=91 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `jugadores`
--

LOCK TABLES `jugadores` WRITE;
/*!40000 ALTER TABLE `jugadores` DISABLE KEYS */;
INSERT INTO `jugadores` VALUES (1,'Tomás','González','45000001','2018-03-15',1,2,1,'2026-11-28 11:21:52'),(2,'Mateo','Rodríguez','45000002','2019-07-08',1,NULL,1,'2026-11-28 11:21:52'),(3,'Santiago','López','45000003','2018-11-22',1,4,1,'2026-11-28 11:21:52'),(4,'Facundo','Martínez','45000004','2019-02-05',1,NULL,1,'2026-11-28 11:21:52'),(5,'Nicolás','García','45000005','2018-09-17',1,NULL,1,'2026-11-28 11:21:52'),(6,'Luca','Fernández','45000006','2016-04-10',2,NULL,1,'2026-11-28 11:21:52'),(7,'Benjamín','Pérez','45000007','2017-08-03',2,1,1,'2026-11-28 11:21:52'),(8,'Agustín','Díaz','45000008','2016-01-28',2,NULL,1,'2026-11-28 11:21:52'),(9,'Thiago','Sánchez','45000009','2017-06-14',2,NULL,1,'2026-11-28 11:21:52'),(10,'Franco','Romero','45000010','2016-10-20',2,2,1,'2026-11-28 11:21:52'),(11,'Julián','Torres','45000011','2014-05-06',3,1,1,'2026-11-28 11:21:52'),(12,'Ezequiel','Acosta','45000012','2015-12-19',3,NULL,1,'2026-11-28 11:21:52'),(13,'Rodrigo','Ríos','45000013','2014-03-01',3,5,1,'2026-11-28 11:21:52'),(14,'Leandro','Medina','45000014','2015-07-25',3,NULL,1,'2026-11-28 11:21:52'),(15,'Matías','Herrera','45000015','2014-09-11',3,3,1,'2026-11-28 11:21:52'),(16,'Alexis','Castro','45000016','2012-04-30',4,NULL,1,'2026-11-28 11:21:52'),(17,'Emanuel','Vargas','45000017','2013-02-07',4,NULL,1,'2026-11-28 11:21:52'),(18,'Iván','Flores','45000018','2012-08-16',4,NULL,1,'2026-11-28 11:21:52'),(19,'Gastón','Morales','45000019','2013-06-23',4,3,1,'2026-11-28 11:21:52'),(20,'Diego','Ortiz','45000020','2012-11-09',4,NULL,1,'2026-11-28 11:21:52'),(21,'Alan','Núñez','45000021','2010-01-13',5,NULL,1,'2026-11-28 11:21:52'),(22,'Braian','Vega','45000022','2011-05-27',5,NULL,1,'2026-11-28 11:21:52'),(23,'Cristian','Ramos','45000023','2010-09-04',5,NULL,1,'2026-11-28 11:21:52'),(24,'Darío','Suárez','45000024','2011-03-18',5,3,1,'2026-11-28 11:21:52'),(25,'Esteban','Silva','45000025','2010-07-02',5,NULL,1,'2026-11-28 11:21:52'),(26,'Fabián','Rojas','45000026','2008-02-21',6,NULL,1,'2026-11-28 11:21:52'),(27,'Germán','Navarro','45000027','2009-06-08',6,NULL,1,'2026-11-28 11:21:52'),(28,'Hernán','Reyes','45000028','2008-10-14',6,NULL,1,'2026-11-28 11:21:52'),(29,'Ignacio','Guzmán','45000029','2009-04-26',6,NULL,1,'2026-11-28 11:21:52'),(30,'Jonathan','Molina','45000030','2008-08-03',6,NULL,1,'2026-11-28 11:21:52');
/*!40000 ALTER TABLE `jugadores` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `pagos`
--

DROP TABLE IF EXISTS `pagos`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `pagos` (
  `id` int NOT NULL AUTO_INCREMENT,
  `cuota_id` int NOT NULL,
  `monto_pagado` decimal(10,2) NOT NULL,
  `fecha_pago` datetime NOT NULL DEFAULT CURRENT_TIMESTAMP,
  `metodo_pago` varchar(50) COLLATE utf8mb4_unicode_ci NOT NULL DEFAULT 'Efectivo',
  `registrado_por_id` int DEFAULT NULL,
  `created_at` datetime NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`)
) ENGINE=InnoDB AUTO_INCREMENT=65 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `pagos`
--

LOCK TABLES `pagos` WRITE;
/*!40000 ALTER TABLE `pagos` DISABLE KEYS */;
INSERT INTO `pagos` VALUES (1,1,13500.00,'2026-10-07 00:00:00','Efectivo',NULL,'2026-11-28 11:33:05'),(2,2,15000.00,'2026-10-07 00:00:00','Transferencia',NULL,'2026-11-28 11:33:05'),(3,3,15000.00,'2026-10-07 00:00:00','Efectivo',NULL,'2026-11-28 11:33:05'),(4,4,15000.00,'2026-10-07 00:00:00','Transferencia',NULL,'2026-11-28 11:33:05'),(5,6,15000.00,'2026-10-07 00:00:00','Transferencia',NULL,'2026-11-28 11:33:05'),(6,7,13500.00,'2026-10-07 00:00:00','Efectivo',NULL,'2026-11-28 11:33:05'),(7,8,15000.00,'2026-10-07 00:00:00','Transferencia',NULL,'2026-11-28 11:33:05'),(8,9,15000.00,'2026-10-07 00:00:00','Efectivo',NULL,'2026-11-28 11:33:05'),(9,11,13500.00,'2026-10-07 00:00:00','Efectivo',NULL,'2026-11-28 11:33:05'),(10,12,15000.00,'2026-10-07 00:00:00','Transferencia',NULL,'2026-11-28 11:33:05'),(11,13,15000.00,'2026-10-07 00:00:00','Efectivo',NULL,'2026-11-28 11:33:05'),(12,14,15000.00,'2026-10-07 00:00:00','Transferencia',NULL,'2026-11-28 11:33:05'),(13,16,15000.00,'2026-10-07 00:00:00','Transferencia',NULL,'2026-11-28 11:33:05'),(14,17,15000.00,'2026-10-07 00:00:00','Efectivo',NULL,'2026-11-28 11:33:05'),(15,18,15000.00,'2026-10-07 00:00:00','Transferencia',NULL,'2026-11-28 11:33:05'),(16,19,13500.00,'2026-10-07 00:00:00','Efectivo',NULL,'2026-11-28 11:33:05'),(17,21,15000.00,'2026-10-07 00:00:00','Efectivo',NULL,'2026-11-28 11:33:05'),(18,22,15000.00,'2026-10-07 00:00:00','Transferencia',NULL,'2026-11-28 11:33:05'),(19,23,15000.00,'2026-10-07 00:00:00','Efectivo',NULL,'2026-11-28 11:33:05'),(20,24,13500.00,'2026-10-07 00:00:00','Transferencia',NULL,'2026-11-28 11:33:05'),(21,26,15000.00,'2026-10-07 00:00:00','Transferencia',NULL,'2026-11-28 11:33:05'),(22,27,15000.00,'2026-10-07 00:00:00','Efectivo',NULL,'2026-11-28 11:33:05'),(23,28,15000.00,'2026-10-07 00:00:00','Transferencia',NULL,'2026-11-28 11:33:05'),(24,29,15000.00,'2026-10-07 00:00:00','Efectivo',NULL,'2026-11-28 11:33:05'),(25,33,15000.00,'2026-11-07 00:00:00','Efectivo',NULL,'2026-11-28 11:33:05'),(26,36,15000.00,'2026-11-07 00:00:00','Transferencia',NULL,'2026-11-28 11:33:05'),(27,39,15000.00,'2026-11-07 00:00:00','Efectivo',NULL,'2026-11-28 11:33:05'),(28,42,15000.00,'2026-11-07 00:00:00','Transferencia',NULL,'2026-11-28 11:33:05'),(29,45,13500.00,'2026-11-07 00:00:00','Efectivo',NULL,'2026-11-28 11:33:05'),(30,48,15000.00,'2026-11-07 00:00:00','Transferencia',NULL,'2026-11-28 11:33:05'),(31,51,15000.00,'2026-11-07 00:00:00','Efectivo',NULL,'2026-11-28 11:33:05'),(32,54,13500.00,'2026-11-07 00:00:00','Transferencia',NULL,'2026-11-28 11:33:05'),(33,57,15000.00,'2026-11-07 00:00:00','Efectivo',NULL,'2026-11-28 11:33:05'),(34,60,15000.00,'2026-11-07 00:00:00','Transferencia',NULL,'2026-11-28 11:33:05'),(64,38,25000.00,'2026-11-28 11:39:37','Transferencia',1,'2026-11-28 11:39:37');
/*!40000 ALTER TABLE `pagos` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `partidos`
--

DROP TABLE IF EXISTS `partidos`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `partidos` (
  `id` int NOT NULL AUTO_INCREMENT,
  `categoria_id` int NOT NULL,
  `rival` varchar(200) COLLATE utf8mb4_unicode_ci NOT NULL,
  `fecha` date NOT NULL,
  `hora` varchar(10) COLLATE utf8mb4_unicode_ci NOT NULL,
  `lugar` enum('local','visitante') COLLATE utf8mb4_unicode_ci NOT NULL DEFAULT 'local',
  `resultado_local` int DEFAULT NULL,
  `resultado_visitante` int DEFAULT NULL,
  `estado` enum('programado','jugado','suspendido') COLLATE utf8mb4_unicode_ci NOT NULL DEFAULT 'programado',
  `created_at` datetime NOT NULL DEFAULT CURRENT_TIMESTAMP,
  `tipo` enum('liga','amistoso') COLLATE utf8mb4_unicode_ci NOT NULL DEFAULT 'liga',
  PRIMARY KEY (`id`)
) ENGINE=InnoDB AUTO_INCREMENT=25 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `partidos`
--

LOCK TABLES `partidos` WRITE;
/*!40000 ALTER TABLE `partidos` DISABLE KEYS */;
INSERT INTO `partidos` VALUES (1,1,'Sarmiento','2026-11-14','10:00','local',2,0,'jugado','2026-11-28 11:33:05','liga'),(2,1,'Chaco For Ever','2026-11-21','16:30','visitante',1,0,'jugado','2026-11-28 11:33:05','amistoso'),(3,1,'Villa Alvear','2026-12-01','10:00','local',NULL,NULL,'programado','2026-11-28 11:33:05','liga'),(4,1,'Don Orione','2026-12-12','16:30','visitante',NULL,NULL,'programado','2026-11-28 11:33:05','liga'),(5,2,'Villa Alvear','2026-11-14','10:00','local',3,1,'jugado','2026-11-28 11:33:05','liga'),(6,2,'Don Orione','2026-11-21','16:30','visitante',1,1,'jugado','2026-11-28 11:33:05','amistoso'),(7,2,'Regional','2026-12-02','10:00','local',NULL,NULL,'programado','2026-11-28 11:33:05','liga'),(8,2,'Central Norte','2026-12-13','16:30','visitante',NULL,NULL,'programado','2026-11-28 11:33:05','liga'),(9,3,'Regional','2026-11-14','10:00','local',2,2,'jugado','2026-11-28 11:33:05','liga'),(10,3,'Central Norte','2026-11-21','16:30','visitante',1,2,'jugado','2026-11-28 11:33:05','amistoso'),(11,3,'Estudiantes','2026-12-03','10:00','local',NULL,NULL,'programado','2026-11-28 11:33:05','liga'),(12,3,'Fontana','2026-12-14','16:30','visitante',NULL,NULL,'programado','2026-11-28 11:33:05','liga'),(13,4,'Estudiantes','2026-11-14','10:00','local',3,0,'jugado','2026-11-28 11:33:05','liga'),(14,4,'Fontana','2026-11-21','16:30','visitante',1,0,'jugado','2026-11-28 11:33:05','amistoso'),(15,4,'Sarmiento','2026-12-04','10:00','local',NULL,NULL,'programado','2026-11-28 11:33:05','liga'),(16,4,'Chaco For Ever','2026-12-15','16:30','visitante',NULL,NULL,'programado','2026-11-28 11:33:05','liga'),(17,5,'Sarmiento','2026-11-14','10:00','local',2,1,'jugado','2026-11-28 11:33:05','liga'),(18,5,'Chaco For Ever','2026-11-21','16:30','visitante',1,1,'jugado','2026-11-28 11:33:05','amistoso'),(19,5,'Villa Alvear','2026-12-05','10:00','local',NULL,NULL,'programado','2026-11-28 11:33:05','liga'),(20,5,'Don Orione','2026-12-16','16:30','visitante',NULL,NULL,'programado','2026-11-28 11:33:05','liga'),(21,6,'Villa Alvear','2026-11-14','10:00','local',3,2,'jugado','2026-11-28 11:33:05','liga'),(22,6,'Don Orione','2026-11-21','16:30','visitante',1,2,'jugado','2026-11-28 11:33:05','amistoso'),(23,6,'Regional','2026-12-06','10:00','local',NULL,NULL,'programado','2026-11-28 11:33:05','liga'),(24,6,'Central Norte','2026-12-17','16:30','visitante',NULL,NULL,'programado','2026-11-28 11:33:05','liga');
/*!40000 ALTER TABLE `partidos` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `recordatorios`
--

DROP TABLE IF EXISTS `recordatorios`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `recordatorios` (
  `id` int NOT NULL AUTO_INCREMENT,
  `tipo` varchar(20) COLLATE utf8mb4_unicode_ci NOT NULL,
  `jugadores` varchar(500) COLLATE utf8mb4_unicode_ci NOT NULL,
  `texto` text COLLATE utf8mb4_unicode_ci NOT NULL,
  `generado_por_ia` tinyint(1) NOT NULL DEFAULT '0',
  `usuario_id` int DEFAULT NULL,
  `created_at` datetime NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`)
) ENGINE=InnoDB AUTO_INCREMENT=2 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `recordatorios`
--

LOCK TABLES `recordatorios` WRITE;
/*!40000 ALTER TABLE `recordatorios` DISABLE KEYS */;
INSERT INTO `recordatorios` VALUES (1,'morosidad','Torres, Julián','Estimada familia:\n\nLes escribimos desde la Secretaría de Unión del Sur para recordarles que registramos cuotas mensuales pendientes de pago:\n\n- Torres, Julián (Sub-12): 1 cuota(s) impaga(s) por un total de $ 13.500\n\nLes pedimos que se acerquen a la secretaría del club o respondan este mensaje para regularizar la situación.\n\nGracias, Secretaría Unión del Sur',0,1,'2026-11-28 11:40:53');
/*!40000 ALTER TABLE `recordatorios` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `seguros`
--

DROP TABLE IF EXISTS `seguros`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `seguros` (
  `id` int NOT NULL AUTO_INCREMENT,
  `jugador_id` int NOT NULL,
  `numero_poliza` varchar(100) COLLATE utf8mb4_unicode_ci NOT NULL,
  `vigente_desde` date NOT NULL,
  `vigente_hasta` date NOT NULL,
  `estado` enum('vigente','vencido','pendiente') COLLATE utf8mb4_unicode_ci NOT NULL DEFAULT 'vigente',
  PRIMARY KEY (`id`)
) ENGINE=InnoDB AUTO_INCREMENT=28 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `seguros`
--

LOCK TABLES `seguros` WRITE;
/*!40000 ALTER TABLE `seguros` DISABLE KEYS */;
INSERT INTO `seguros` VALUES (1,1,'POL-2026-0001','2026-06-16','2027-06-16','vigente'),(2,2,'POL-2026-0002','2026-06-16','2027-06-16','vigente'),(3,3,'POL-2026-0003','2026-06-16','2027-06-16','vigente'),(4,4,'POL-2026-0004','2026-06-16','2027-06-16','vigente'),(5,5,'POL-2026-0005','2026-06-16','2027-06-16','vigente'),(6,6,'POL-2026-0006','2026-06-16','2027-06-16','vigente'),(7,7,'POL-2026-0007','2026-06-16','2027-06-16','vigente'),(8,8,'POL-2026-0008','2025-11-08','2026-11-08','vencido'),(9,9,'POL-2026-0009','2025-12-05','2026-12-05','vigente'),(10,11,'POL-2026-0011','2026-06-16','2027-06-16','vigente'),(11,12,'POL-2026-0012','2026-06-16','2027-06-16','vigente'),(12,13,'POL-2026-0013','2026-06-16','2027-06-16','vigente'),(13,14,'POL-2026-0014','2026-06-16','2027-06-16','vigente'),(14,15,'POL-2026-0015','2026-06-16','2027-06-16','vigente'),(15,16,'POL-2026-0016','2026-06-16','2027-06-16','vigente'),(16,17,'POL-2026-0017','2026-06-16','2027-06-16','vigente'),(17,18,'POL-2026-0018','2025-11-08','2026-11-08','vencido'),(18,19,'POL-2026-0019','2025-12-05','2026-12-05','vigente'),(19,21,'POL-2026-0021','2026-06-16','2027-06-16','vigente'),(20,22,'POL-2026-0022','2026-06-16','2027-06-16','vigente'),(21,23,'POL-2026-0023','2026-06-16','2027-06-16','vigente'),(22,24,'POL-2026-0024','2026-06-16','2027-06-16','vigente'),(23,25,'POL-2026-0025','2026-06-16','2027-06-16','vigente'),(24,26,'POL-2026-0026','2026-06-16','2027-06-16','vigente'),(25,27,'POL-2026-0027','2026-06-16','2027-06-16','vigente'),(26,28,'POL-2026-0028','2025-11-08','2026-11-08','vencido'),(27,29,'POL-2026-0029','2025-12-05','2026-12-05','vigente');
/*!40000 ALTER TABLE `seguros` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `usuarios`
--

DROP TABLE IF EXISTS `usuarios`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `usuarios` (
  `id` int NOT NULL AUTO_INCREMENT,
  `nombre` varchar(200) COLLATE utf8mb4_unicode_ci NOT NULL,
  `email` varchar(200) COLLATE utf8mb4_unicode_ci NOT NULL,
  `password_hash` varchar(255) COLLATE utf8mb4_unicode_ci NOT NULL,
  `rol` enum('admin','entrenador','familia') COLLATE utf8mb4_unicode_ci NOT NULL DEFAULT 'familia',
  `activo` tinyint(1) NOT NULL DEFAULT '1',
  `created_at` datetime NOT NULL DEFAULT CURRENT_TIMESTAMP,
  `grupo_familiar_id` int DEFAULT NULL,
  PRIMARY KEY (`id`),
  UNIQUE KEY `email` (`email`)
) ENGINE=InnoDB AUTO_INCREMENT=6 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `usuarios`
--

LOCK TABLES `usuarios` WRITE;
/*!40000 ALTER TABLE `usuarios` DISABLE KEYS */;
INSERT INTO `usuarios` VALUES (1,'Administrador','admin@uniondelsur.com','$2a$11$934Mg8gZ0UJAVaFM.SgzPuHjJTBA6UbdGdbmtRogtyStxINCXRYe2','admin',1,'2026-11-28 11:21:52',NULL),(2,'Lucas Entrenador','lucas@uniondelsur.com','$2a$11$w5R26zSNwgsmtgYb72a5gODXkTBHibDFF.wjWY435juXjlQhAlWo2','entrenador',1,'2026-11-28 11:33:04',NULL),(3,'Carlos Entrenador','carlos@uniondelsur.com','$2a$11$9wdoPK34oy36SDh.DVNDNOEHwNgQPJLPIlq08RS/Hy8u61sP03d/i','entrenador',1,'2026-11-28 11:33:05',NULL),(4,'Juan Familia','juan@mail.com','$2a$11$hTlebedVIJwxyJ6bQaqqnesFbY2N11BmH25RdO9ZyDXIIMa0DVQdm','familia',1,'2026-11-28 11:33:05',1),(5,'Laura Familia','laura@mail.com','$2a$11$bRJ49dwOODHVkMs7Pwgntuwf6mrmVWlBcSIkLb2bJLhvMbObqQ1GO','familia',1,'2026-11-28 11:33:05',2);
/*!40000 ALTER TABLE `usuarios` ENABLE KEYS */;
UNLOCK TABLES;
/*!40103 SET TIME_ZONE=@OLD_TIME_ZONE */;

/*!40101 SET SQL_MODE=@OLD_SQL_MODE */;
/*!40014 SET FOREIGN_KEY_CHECKS=@OLD_FOREIGN_KEY_CHECKS */;
/*!40014 SET UNIQUE_CHECKS=@OLD_UNIQUE_CHECKS */;
/*!40101 SET CHARACTER_SET_CLIENT=@OLD_CHARACTER_SET_CLIENT */;
/*!40101 SET CHARACTER_SET_RESULTS=@OLD_CHARACTER_SET_RESULTS */;
/*!40101 SET COLLATION_CONNECTION=@OLD_COLLATION_CONNECTION */;
/*!40111 SET SQL_NOTES=@OLD_SQL_NOTES */;

-- Dump completed
