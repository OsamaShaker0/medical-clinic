# Medical Clinic API

A backend for managing a small medical clinic: patients, appointments, prescriptions and medical history. Doctors and receptionists each get their own role and permissions.

Built with **NestJS 12**, **TypeORM**, **PostgreSQL**, **Redis + BullMQ**, and tested with **Vitest**.

## Contents

- [Features](#features)
- [Tech stack](#tech-stack)
- [Getting started](#getting-started)
- [Environment variables](#environment-variables)
- [Scripts](#scripts)
- [Authentication](#authentication)
- [Roles and permissions](#roles-and-permissions)
- [API overview](#api-overview)
- [Database design](#database-design)
- [Business rules](#business-rules)
- [Email queue](#email-queue)
- [Security](#security)
- [Testing](#testing)
- [Project structure](#project-structure)
- [Known limitations](#known-limitations)

## Features

- **Two roles:** doctor and receptionist, each with their own registration, login and permissions.
- **Authentication:** email verification, JWT access tokens, rotating refresh tokens, logout, password reset.
- **Patients:** create, search, update and delete.
- **Appointments:** booking with conflict detection, rescheduling, and a status flow (pending to completed).
- **Prescriptions:** doctor-only, linked to an appointment, with a drug catalog.
- **Health records:** one per patient, with past operations and chronic disease reports.
- **Emails sent in the background** through a BullMQ queue, with automatic retries.
- **Security basics:** input validation, rate limiting, Helmet, configurable CORS.

## Tech stack

| Area | Tool |
| --- | --- |
| Framework | NestJS 12 (ESM) |
| Database | PostgreSQL with TypeORM |
| Queue | Redis with BullMQ |
| Auth | JWT, bcrypt |
| Validation | class-validator, class-transformer, Joi (env) |
| Email | Nodemailer (Gmail) |
| Tests | Vitest |
| Lint / format | oxlint, Prettier |

## Getting started

### Requirements

- Node.js 22 or newer
- Docker (for PostgreSQL and Redis), or your own installs of both
- A Gmail account with an App password, to send emails

### 1. Install

```bash
git clone https://github.com/OsamaShaker0/medical-clinic.git
cd medical-clinic
npm install
```

### 2. Start PostgreSQL and Redis

```bash
docker run -d --name clinic-postgres \
  -e POSTGRES_PASSWORD=change-me \
  -e POSTGRES_DB=medical_clinic \
  -p 5432:5432 postgres:16

docker run -d --name clinic-redis -p 6379:6379 redis:7
```

### 3. Configure

```bash
cp .env.example .env
```

Open `.env` and set at least the database password, the JWT secrets and the email settings. See [Environment variables](#environment-variables).

### 4. Run

```bash
npm run start:dev
```

The API listens on `http://localhost:3000`.

> With `DATABASE_SYNCHRONIZE=true` the tables are created automatically on the first start.

## Environment variables

The app checks these on startup and will not start if a required one is missing.

| Variable | Required | Description |
| --- | --- | --- |
| `PORT` | no | HTTP port. Default `3000`. |
| `CORS_ORIGINS` | no | Allowed frontend origins, separated by commas. Empty means CORS is off. |
| `DATABASE_HOST` | yes | PostgreSQL host. |
| `DATABASE_PORT` | yes | PostgreSQL port, usually `5432`. |
| `DATABASE_USERNAME` | yes | PostgreSQL user. |
| `DATABASE_PASSWORD` | yes | PostgreSQL password. |
| `DATABASE_NAME` | yes | Database name. |
| `DATABASE_AUTO_LOAD_ENTITIES` | yes | `true` to load entities automatically. |
| `DATABASE_SYNCHRONIZE` | yes | `true` lets TypeORM change the schema. Development only. |
| `REDIS_HOST` | no | Redis host. Default `localhost`. |
| `REDIS_PORT` | no | Redis port. Default `6379`. |
| `JWT_SECRET` | yes | Secret used to sign access tokens. |
| `REFRESH_SECRET` | yes | Required by the config check. |
| `JWT_AUDIENCE` | yes | JWT audience claim. |
| `JWT_TOKEN_ISSUER` | yes | JWT issuer claim. |
| `JWT_ACCESS_EXPIRES_IN` | yes | Access token lifetime, for example `15m`. |
| `JWT_REFRESH_EXPIRES_IN` | yes | Required by the config check. The real refresh lifetime is 7 days (`src/auth/auth.constants.ts`). |
| `EMAIL_USER` | yes* | Gmail address the emails are sent from. |
| `EMAIL_PASS` | yes* | Gmail App password. |

\* Not checked at startup, but the email worker cannot start without them.

## Scripts

| Command | What it does |
| --- | --- |
| `npm run start:dev` | Run with auto reload. |
| `npm run build` | Compile to `dist/`. |
| `npm run start:prod` | Run the compiled app. |
| `npm test` | Run unit tests. |
| `npm run test:watch` | Run tests again on every change. |
| `npm run test:cov` | Run tests with a coverage report. |
| `npm run test:e2e` | Run end-to-end tests (needs the database and Redis). |
| `npm run lint` | Check the code with oxlint. |
| `npm run format` | Format the code with Prettier. |

## Authentication

Doctors and receptionists have separate auth routes with the same flow:

1. **Register** (`POST /auth/<role>/register`). A verification code is emailed.
2. **Verify email** (`POST /auth/<role>/verify-email`) with the email and the code. Codes last **24 hours**.
3. **Login** (`POST /auth/<role>/login`) returns an `accessToken` and a `refreshToken`. Login only works after the email is verified.
4. **Call the API** with the header `Authorization: Bearer <accessToken>`.
5. **Refresh** (`POST /auth/<role>/refresh-tokens`) with the old access token and the refresh token. Refresh tokens last **7 days**, are stored hashed, and are replaced on every refresh.
6. **Logout** (`POST /auth/<role>/logout`) deletes the stored refresh token.

Where `<role>` is `doctors` or `receptionist`.

Password reset: `forget-password` emails a code that lasts **15 minutes**, then `reset-password` sets the new password. `resend-verification` sends a new verification code. These routes give the same answer whether the email exists or not, so they cannot be used to find out which emails are registered.

Passwords must contain an uppercase letter, a lowercase letter, a number and a special character.

## Roles and permissions

| Area | Doctor | Receptionist |
| --- | --- | --- |
| Patients: create, read, update | yes | yes |
| Patients: delete | yes | no |
| Appointments: create, read, reschedule | yes (own only) | yes (all) |
| Appointments: change status | `IN_PROGRESS`, `COMPLETED`, `CANCELLED` | `CONFIRMED`, `CHECKED_IN`, `CANCELLED`, `NO_SHOW` |
| Prescriptions and drugs | yes | no |
| Health records and diseases | yes | no |
| List doctors and receptionists | yes | no |

Routes marked public (register, login and the other auth routes) need no token. Everything else needs a valid token, and the role is checked on every route.

## API overview

All bodies are JSON. Unknown fields are rejected.

**Interactive docs (Swagger):** start the app and open `http://localhost:3000/docs`. To call protected routes, log in first, then press **Authorize** and paste the `accessToken`. The docs are turned off when `NODE_ENV=production`.

### Auth

`POST /auth/doctors/...` and `POST /auth/receptionist/...`

| Route | Body |
| --- | --- |
| `register` | doctor: `firstName`, `middleName`, `lastName`, `email`, `password`, `phone`, `specialization`. Receptionist: the same without `specialization`, plus `shiftTime`. |
| `login` | `email`, `password` |
| `verify-email` | `email`, `token` |
| `resend-verification` | `email` |
| `forget-password` | `email` |
| `reset-password` | `email`, `token`, `newPassword` |
| `refresh-tokens` | `accessToken`, `refreshToken` |
| `logout` | none (needs the access token) |

Doctor specializations: `CARDIOLOGY`, `DERMATOLOGY`, `PEDIATRICS`, `NEUROLOGY`, `ORTHOPEDICS`, `OPHTHALMOLOGY`, `DENTISTRY`, `GYNECOLOGY`, `UROLOGY`, `ENT`, `GENERAL_MEDICINE`, `INTERNAL_MEDICINE`.

### Patients

| Method | Route | Notes |
| --- | --- | --- |
| `POST` | `/patient` | `firstName`, `middleName`, `lastName`, `phone`, `dateOfBirth`, `address`, `gender` (`male` or `female`) |
| `GET` | `/patient` | list |
| `GET` | `/patient/:id` | |
| `PATCH` | `/patient/:id` | |
| `DELETE` | `/patient/:id` | doctor only. Returns 409 if the patient has related records. |

### Appointments

| Method | Route | Notes |
| --- | --- | --- |
| `POST` | `/appointment` | `patientId`, `doctorId`, `scheduledAt`, optional `durationMinutes`, `notes` |
| `GET` | `/appointment` | list |
| `GET` | `/appointment/:id` | |
| `PATCH` | `/appointment/:id` | change time, duration or notes |
| `PATCH` | `/appointment/:id/status` | `status` |

### Prescriptions and drugs (doctor only)

| Method | Route |
| --- | --- |
| `POST` / `GET` | `/drug` |
| `GET` / `PATCH` | `/drug/:id` |
| `POST` / `GET` | `/prescription` |
| `GET` | `/prescription/:id` |

A prescription is sent with an `appointmentId`, optional `notes`, and `items`. Each item has `drugId`, `dosage`, `frequencyPerDay`, `duration`, `quantity` and `instructions`.

### Health records and diseases (doctor only)

| Method | Route |
| --- | --- |
| `POST` | `/health-record` |
| `GET` | `/health-record/patient/:patientId` |
| `GET` / `PATCH` | `/health-record/:id` |
| `POST` | `/health-record/:id/operations` |
| `DELETE` | `/health-record/:id/operations/:operationId` |
| `POST` | `/health-record/:id/diseases` |
| `DELETE` | `/health-record/:id/diseases/:reportId` |
| `POST` / `GET` | `/disease` (chronic disease catalog) |
| `GET` / `PATCH` / `DELETE` | `/disease/:id` |

### Staff

| Method | Route | Who |
| --- | --- | --- |
| `GET` | `/doctor` | doctor |
| `GET` | `/receptionist` | doctor |

## Database design

The full diagram, with every table and column, is in [docs/erd.md](docs/erd.md).

In short: doctors and receptionists book **appointments** for **patients**. An appointment can have one **prescription** (made of items that point to the **drugs** catalog). Each patient can have one **health record** with past operations and chronic disease reports.

## Business rules

### Appointments

- The default length is **30 minutes**, the maximum is **240 minutes**.
- A doctor cannot have two overlapping appointments. Cancelled and no-show appointments do not block the time. Two appointments that only touch (one ends when the next starts) are allowed.
- A doctor can only book and see their own appointments. Receptionists can book for any verified doctor.
- Only `PENDING` and `CONFIRMED` appointments can be rescheduled, and never to a time in the past.

Status flow:

```
PENDING -> CONFIRMED -> CHECKED_IN -> IN_PROGRESS -> COMPLETED
   |           |             |
   +-----------+-------------+--> CANCELLED
               +--> NO_SHOW
```

Each role can only set the statuses listed in [Roles and permissions](#roles-and-permissions).

### Prescriptions

- Only a doctor can write one.
- The appointment must be `IN_PROGRESS`.
- Each appointment can have **one** prescription.
- The prescription and its items are saved in a single transaction.

### Health records

- One health record per patient.
- It holds past operations and chronic disease reports.

## Email queue

Emails (verification codes and password reset codes) are not sent during the request. `MailService` puts them in a BullMQ queue on Redis and returns immediately. `MailProcessor` picks them up and sends them with Nodemailer.

- Failed emails are retried up to **3 times**, with a growing delay.
- Finished jobs are removed. The last 100 failed jobs are kept for debugging.
- If Redis is down, the API returns `503` for routes that send email. The user is still created, so `resend-verification` works once Redis is back.

## Security

- **Helmet** sets secure HTTP headers.
- **Rate limiting:** 100 requests per minute per IP, and 10 per minute on `/auth/*`. The counters are kept in memory. If the app runs behind a proxy, set Express `trust proxy` so the real client IP is used.
- **CORS** is off unless `CORS_ORIGINS` is set.
- **Validation:** every body is validated, and unknown fields are rejected.
- **Passwords, verification codes, reset codes and refresh tokens** are stored hashed.
- Verification codes, reset codes and refresh tokens all expire.

## Testing

```bash
npm test
```

Unit tests use mocks, so they need no database or Redis. They cover:

- Appointment rules: conflicts, rescheduling, status flow and role permissions.
- Doctor auth: login, code expiry, refresh, logout and generic responses.
- `RoleGuard`.
- The email queue and worker.
- Database config parsing.

## Project structure

```
src/
  appointment/     booking, conflicts, status flow
  auth/            controllers, services, guards, decorators, tokens
  config/          database, jwt, email, redis config and env validation
  disease/         chronic disease catalog and patient reports
  doctor/          doctor entity and service
  health-record/   health records and past operations
  mail/            email queue (service + BullMQ worker)
  patient/         patients
  prescription/    prescriptions and drug catalog
  receptionist/    receptionist entity and service
  main.ts          app setup (helmet, CORS, rate limit, validation)
```

