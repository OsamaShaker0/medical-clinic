# Database design (ERD)

Entity relationship diagram of the PostgreSQL schema, generated from the TypeORM entities in `src/**/entities`.

GitHub draws the diagram below automatically. The same source is in a code block so you can edit it.

```mermaid
erDiagram
    doctors ||--o{ appointments : "has"
    receptionists |o--o{ appointments : "books"
    patients ||--o{ appointments : "attends"
    patients ||--o{ prescription : "receives"
    appointments |o--o| prescription : "has one"
    appointments ||--o{ medical_analysis : "has"
    prescription ||--|{ prescription_items : "contains"
    drugs ||--o{ prescription_items : "prescribed as"
    patients ||--o| health_records : "has one"
    health_records ||--o{ past_operations : "has"
    health_records ||--o{ report_chronic_disease : "has"
    chronic_disaese ||--o{ report_chronic_disease : "diagnosed as"

    doctors {
        uuid id PK
        varchar firstName
        varchar middleName
        varchar lastName
        varchar email UK
        varchar hashedPassword
        varchar phone
        enum role "doctor"
        enum specialization
        boolean isVerified
        text hashedRefreshToken
        timestamptz refreshTokenExpiresAt
        varchar hashedVerifyEmailToken
        timestamptz verifyEmailTokenExpiresAt
        varchar hashedForgetPasswordToken
        timestamptz forgetPasswordTokenExpiresAt
        timestamptz createdAt
        timestamptz updatedAt
    }

    receptionists {
        uuid id PK
        varchar firstName
        varchar middleName
        varchar lastName
        varchar email UK
        varchar hashedPassword
        varchar phone
        enum role "receptionist"
        text shiftTime
        boolean isVerified
        text hashedRefreshToken
        timestamptz refreshTokenExpiresAt
        varchar hashedVerifyEmailToken
        timestamptz verifyEmailTokenExpiresAt
        varchar hashedForgetPasswordToken
        timestamptz forgetPasswordTokenExpiresAt
        timestamptz createdAt
        timestamptz updatedAt
    }

    patients {
        uuid id PK
        varchar firstName
        varchar middleName
        varchar lastName
        varchar phone
        timestamptz dateOfBirth
        text address
        enum gender "male, female"
        timestamptz createdAt
        timestamptz updatedAt
    }

    appointments {
        uuid id PK
        uuid doctorId FK
        uuid patientId FK
        uuid receptionistId FK "null if a doctor booked it"
        uuid prescriptionId FK,UK
        timestamptz scheduledAt
        int durationMinutes "default 30"
        enum status "default PENDING"
        text notes
        timestamptz createdAt
        timestamptz updatedAt
    }

    medical_analysis {
        uuid id PK
        uuid appointmentId FK
        varchar analysisName
        timestamptz createdAt
        timestamptz updatedAt
    }

    prescription {
        uuid id PK
        uuid patientId FK
        text notes
        timestamptz createdAt
        timestamptz updatedAt
    }

    prescription_items {
        uuid id PK
        uuid prescriptionId FK "cascade delete"
        uuid drugId FK
        varchar dosage
        varchar frequencyPerDay
        varchar duration
        varchar quantity
        varchar instructions
    }

    drugs {
        uuid id PK
        varchar name UK
        text description
        timestamptz createdAt
        timestamptz updatedAt
    }

    health_records {
        uuid id PK
        uuid patientId FK,UK
        enum bloodType
        text generalNotes
        timestamptz createdAt
        timestamptz updatedAt
    }

    past_operations {
        uuid id PK
        uuid healthRecordId FK "cascade delete"
        varchar operationName
        date operationDate
        text notes
        timestamptz createdAt
        timestamptz updatedAt
    }

    chronic_disaese {
        uuid id PK
        varchar name UK
        text description
        timestamptz createdAt
        timestamptz updatedAt
    }

    report_chronic_disease {
        uuid id PK
        uuid healthRecordId FK "cascade delete"
        uuid chronicDiseaseId FK
        date diagnosticDate
        text notes
    }
```

## Notes

- Every table uses a `uuid` primary key. `createdAt` and `updatedAt` exist on all tables except `prescription_items` and `report_chronic_disease`.
- `appointments.prescriptionId` is unique, so each appointment has at most one prescription.
- `health_records.patientId` is unique, so each patient has at most one health record.
- `appointments.receptionistId` is empty when a doctor books the appointment.
- Deleting a health record also deletes its past operations and chronic disease reports. Deleting a prescription also deletes its items.
- Emails, codes and tokens: the `hashed...` columns store only hashes, never the plain value.

