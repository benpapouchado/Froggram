# Froggram

*Welcome to the pond*

Serving as an instagram clone. A Mobile app for posting/ viewing photos and videos, following friends accounts where you can view their posts as well as interact with comment and like

Currently a work in progress. (December 2026)

## Table of Contents
1. [Tech Stack](#tech-stack)
2. [Prerequisites](#prerequisites)
3. [Database Configuration](#database-configuration)


## Tech Stack

| Layer | Technology |
| --- | --- | 
| Frontend | React Native, Expo , TypeScript |
| Backend | Java 25 (OpenJDK), Spring Boot |
| Database | PostgreSQL |
| Styling |  CSS |

## Prerequisites

Before running the application, ensure you have installed:

- Java 25 (OpenJDK)
- Maven 
- Node.js and npm
- PostgreSQL

## Database Configuration

This application uses **PostgreSQL** as its database.

### 1. Install and Start PostgreSQL

Install PostgreSQL on your system and ensure that the PostgreSQL service is running.

Create or configure a PostgreSQL user named `froggram_user` with the necessary database permissions.

### 2. Create the Database

Create a database named `froggram_db`:

```sql
CREATE DATABASE froggram_db;
```

### 3. Configure Environment Variables

Configure the following environment variables in application.properties to connect the application to PostgreSQL:

| Variable | Description | Value |
| --- | --- | --- |
| `DB_URL` | PostgreSQL database connection URL | `jdbc:postgresql://localhost:5432/froggram_db` |
| `DB_USERNAME` | PostgreSQL username | `froggram_user` |
| `DB_PASSWORD` | PostgreSQL password | `your_password` |

Replace `your_password` with your actual PostgreSQL password.

**Note:** Ensure the configured PostgreSQL user has the necessary permissions to access `taskmanager_db`.


## Get Froggram up and running

Ensure PostgreSQL is running and the database connection details are configured in the backend application settings.

### Installation

**1. Start the backend**

```bash
cd backend
mvn spring-boot:run
```

**2. Start the frontend**

Open a new terminal:

```bash
cd frontend
npm install
npm run dev
```

## Usage

Once the frontend and backend servers are running, visit:

Download Expo Go app and scan the QR code to run the app.



