CREATE DATABASE IF NOT EXISTS learn;
USE learn;

CREATE TABLE IF NOT EXISTS videos (
    video_id VARCHAR(255) PRIMARY KEY,
    title VARCHAR(255),
    description TEXT,
    content_type VARCHAR(255),
    file_path VARCHAR(255)
);

CREATE TABLE IF NOT EXISTS courses (
    id VARCHAR(255) PRIMARY KEY,
    title VARCHAR(255)
);