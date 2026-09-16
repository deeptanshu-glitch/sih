# OIML R 76 Master Data Architecture & Schema Specification

**Role**: Member 1 — Data Architecture & Master Data Lead  
**Module**: Manufacturers & Instruments Master Data Services  
**Database**: MongoDB (Mongoose ORM)

---

## 1. Manufacturer Schema (`manufacturers` collection)

### Definition
Stores registration, contact, and license details of NAWI equipment manufacturers.

### Fields & Constraints

| Field Name | Data Type | Required | Validation / Constraints | Description |
|---|---|---|---|---|
| `_id` | ObjectId | Auto | Unique MongoDB Identifier | Primary key |
| `name` | String | Yes | Trimmed, non-empty | Official manufacturer company name |
| `address.street` | String | No | Trimmed | Street / Building address |
| `address.city` | String | No | Trimmed | City |
| `address.state` | String | No | Trimmed | State / Province |
| `address.postalCode` | String | No | Trimmed | PIN / Postal Code |
| `address.country` | String | No | Trimmed | Country |
| `licenseNumber` | String | Yes | Unique, Trimmed | Metrological license number issued by Legal Metrology Dept |
| `contactDetails.email` | String | No | Lowercase, Email format regex | Contact email address |
| `contactDetails.phone` | String | No | Trimmed | Contact telephone number |
| `contactDetails.contactPerson` | String | No | Trimmed | Name of authorized contact representative |
| `createdAt` | Date | Auto | Timestamps option | Creation date |
| `updatedAt` | Date | Auto | Timestamps option | Last updated date |

---

## 2. Instrument Schema (`instruments` collection)

### Definition
Stores technical specifications and metrological parameters for Non-Automatic Weighing Instruments as per OIML R 76 standards.

### Fields & Constraints

| Field Name | Data Type | Required | Validation / Constraints | Description |
|---|---|---|---|---|
| `_id` | ObjectId | Auto | Unique MongoDB Identifier | Primary key |
| `manufacturerId` | ObjectId | Yes | Refers to `Manufacturer` `_id`. Must exist in DB. | Foreign key reference to manufacturer |
| `modelName` | String | Yes | Trimmed | Instrument model name / designation |
| `maxCapacity` | Number | Yes | **Constraint**: `maxCapacity > minCapacity` strictly | Maximum weighing capacity ($Max$) |
| `minCapacity` | Number | Yes | Min value: `0` | Minimum weighing capacity ($Min$) |
| `verificationScaleInterval` | Number | Yes | Strict `> 0` | Verification scale interval ($e$) |
| `scaleInterval` | Number | Yes | Strict `> 0` | Scale interval ($d$) |
| `accuracyClass` | String | Yes | **Enum**: `['I', 'II', 'III', 'IIII']` strictly | OIML R 76 Accuracy Class (Special, High, Medium, Ordinary) |
| `indicationType` | String | Yes | Trimmed | Type of indication (e.g. "Digital", "Analog", "Graduated") |
| `powerSource` | String | Yes | Trimmed | Power supply details (e.g. "230V AC Mains", "Battery", "Solar") |
| `createdAt` | Date | Auto | Timestamps option | Creation date |
| `updatedAt` | Date | Auto | Timestamps option | Last updated date |

---

## 3. REST API Endpoint Reference

### Manufacturer Endpoints (`/api/manufacturers`)

- `POST /api/manufacturers` — Create a new manufacturer.
- `GET /api/manufacturers` — List all manufacturers.
- `GET /api/manufacturers/:id` — Retrieve specific manufacturer by ID.
- `PUT /api/manufacturers/:id` — Update manufacturer details.
- `DELETE /api/manufacturers/:id` — Delete manufacturer (blocked if linked instruments exist).

### Instrument Endpoints (`/api/instruments`)

- `POST /api/instruments` — Create instrument (validates `accuracyClass`, `maxCapacity > minCapacity`, and `manufacturerId`).
- `GET /api/instruments` — List all instruments (populates manufacturer details).
- `GET /api/instruments/:id` — Retrieve specific instrument by ID.
- `PUT /api/instruments/:id` — Update instrument (re-runs validations).
- `DELETE /api/instruments/:id` — Delete instrument.

---

## 4. Error Codes & Validation Response Format

All validation failures return standard HTTP status codes (`400 Bad Request` or `404 Not Found`) with a consistent JSON body:

```json
{
  "success": false,
  "error": "Invalid accuracyClass 'V'. Allowed values are: I, II, III, IIII"
}
```
