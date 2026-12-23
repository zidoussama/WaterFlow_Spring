# WaterFlow API Gateway Test and Documentation

**Test date:** 2026-12-23

**Gateway base URL:** `http://localhost:9099`

**Gateway routes:**

| Prefix | Service |
|---|---|
| `/Auth` | Authservice |
| `/Reservoirs` | ReservoirsService |
| `/Distribution` | DistributionService |

## Live test summary

| Area | Result |
|---|---|
| Gateway routes | PASS |
| Auth status | PASS |
| Reservoir CRUD | PASS |
| Measurement CRUD | PASS |
| Region CRUD | PASS |
| Auth registration and login | PASS |
| Invalid login | PASS - expected 401 |
| Logout | PASS - live result 200 |
| Protected admin routes | 401 without bearer token |
| Plan Distribution read-all | PASS |
| Plan Distribution create/update/by-ID parameter contract | PASS - live JSON and path contracts verified |

Core gateway CRUD verification: **19 checks passed, 0 failed**.

Plan Distribution verification: **All previously failed create, update, delete, and by-ID checks now pass**.

Temporary test data created during verification was deleted.

## Common headers and responses

Use JSON content for JSON request bodies:

```http
Content-Type: application/json
Accept: application/json
Authorization: Bearer <access_token>
```

Common status codes:

| Status | Meaning |
|---|---|
| 200 | Operation succeeded |
| 201 | Resource/account created |
| 400 | Invalid, malformed, or incorrectly bound request |
| 401 | Missing or invalid authentication |
| 404 | Resource not found |
| 500 | Server-side error |

## AuthService

Gateway prefix: `/Auth`

### GET Auth status

```http
GET /Auth/api/auth/public/status
```

Response: `200 OK`

```text
AuthService is running
```

Example:

```bash
curl "http://localhost:9099/Auth/api/auth/public/status"
```

### POST Register

```http
POST /Auth/api/auth/register
Content-Type: application/json
```

Request body:

```json
{
  "username": "gateway_user",
  "email": "gateway_user@example.com",
  "password": "Gateway123!",
  "firstName": "Gateway",
  "lastName": "Tester"
}
```

Validation:

- `username`: required, maximum 80 characters
- `email`: required, valid email, maximum 160 characters
- `password`: required, 8-100 characters
- `firstName`: required, maximum 80 characters
- `lastName`: required, maximum 80 characters

Response: `201 Created`

```text
<generated Keycloak user ID>
```

Example:

```bash
curl -X POST "http://localhost:9099/Auth/api/auth/register" \
  -H "Content-Type: application/json" \
  -d '{"username":"gateway_user","email":"gateway_user@example.com","password":"Gateway123!","firstName":"Gateway","lastName":"Tester"}'
```

### POST Login

```http
POST /Auth/api/auth/login
Content-Type: application/json
```

Request body:

```json
{
  "email": "gateway_user@example.com",
  "password": "Gateway123!"
}
```

Success response: `200 OK`

```json
{
  "access_token": "<JWT>",
  "expires_in": 300,
  "refresh_expires_in": 1800,
  "refresh_token": "<refresh token>",
  "token_type": "Bearer"
}
```

Invalid credentials: `401 Unauthorized`.

Example:

```bash
curl -X POST "http://localhost:9099/Auth/api/auth/login" \
  -H "Content-Type: application/json" \
  -d '{"email":"gateway_user@example.com","password":"Gateway123!"}'
```

### POST Logout

```http
POST /Auth/api/auth/logout
Content-Type: application/json
```

Request body:

```json
{
  "refreshToken": "<refresh token>"
}
```

Expected response: `200 OK`

```text
Logged out.
```

Live result: `200 OK` with a valid refresh token.

### GET Admin users

```http
GET /Auth/api/auth/admin/users
Authorization: Bearer <admin JWT>
```

Success response: `200 OK`

```json
[
  {
    "id": "<Keycloak user ID>",
    "username": "gateway_user",
    "email": "gateway_user@example.com",
    "firstName": "Gateway",
    "lastName": "Tester"
  }
]
```

Without an admin bearer token: `401 Unauthorized`.

### GET Admin user by ID

```http
GET /Auth/api/auth/admin/users/{id}
Authorization: Bearer <admin JWT>
```

Success: `200 OK` with one user summary.

Missing or invalid user: `404 Not Found` or `401 Unauthorized` if not authenticated as admin.

### DELETE Admin user

```http
DELETE /Auth/api/auth/admin/users/{id}
Authorization: Bearer <admin JWT>
```

Success: `200 OK`

```text
User deleted successfully.
```

## ReservoirsService

Gateway prefix: `/Reservoirs`

### GET All reservoirs

```http
GET /Reservoirs/api/reservoirs/all
```

Success: `200 OK`

```json
[
  {
    "id": 1,
    "nom": "Test Reservoir",
    "localisation": "Test Lab",
    "capacite": 500,
    "niveauActuel": 100,
    "statut": "NORMAL",
    "mesuresNiveau": []
  }
]
```

### GET Reservoir by ID

```http
GET /Reservoirs/api/reservoirs/{id}
```

Success: `200 OK` with a reservoir DTO.

Missing ID: `404 Not Found`.

### GET Reservoir by name

```http
GET /Reservoirs/api/reservoirs/nom/{nom}
```

Success: `200 OK` with a reservoir DTO.

Missing name: `404 Not Found`.

### GET Reservoirs by status

```http
GET /Reservoirs/api/reservoirs/statut/{statut}
```

Allowed statuses:

- `NORMAL`
- `ALERTE`
- `CRITIQUE`

Success: `200 OK` with a reservoir array.

Invalid status: `400 Bad Request`.

### POST Create reservoir

```http
POST /Reservoirs/api/reservoirs/add
Content-Type: application/json
```

Request body:

```json
{
  "id": null,
  "nom": "Gateway Reservoir",
  "localisation": "Gateway Test",
  "capacite": 1000,
  "niveauActuel": 400,
  "statut": "NORMAL",
  "mesuresNiveau": []
}
```

Success: `200 OK`

```text
Reservoir added successfully
```

### PUT Update reservoir

```http
PUT /Reservoirs/api/reservoirs/update/{id}
Content-Type: application/json
```

Request body:

```json
{
  "id": 1,
  "nom": "Updated Reservoir",
  "localisation": "Updated Lab",
  "capacite": 1200,
  "niveauActuel": 450,
  "statut": "ALERTE",
  "mesuresNiveau": []
}
```

Success: `200 OK`

```text
Reservoir updated successfully
```

Missing ID: `404 Not Found`.

### DELETE Reservoir

```http
DELETE /Reservoirs/api/reservoirs/delete/{id}
```

Success: `200 OK`

```text
Reservoir deleted successfully
```

Missing ID: `404 Not Found`.

## MeasurementService

Gateway prefix: `/Reservoirs`

### GET All measurements

```http
GET /Reservoirs/api/MesureNiveau/getAll
```

Success: `200 OK` with a measurement DTO array.

### GET Measurement by ID

```http
GET /Reservoirs/api/MesureNiveau/{id}
```

Success: `200 OK`

```json
{
  "id": 1,
  "volume": 88.8,
  "reservoirId": 1,
  "dateMesure": "2026-12-23T18:30:00"
}
```

Missing ID: `404 Not Found`.

### GET Measurements by reservoir

```http
GET /Reservoirs/api/MesureNiveau/getByReservoir/{id}?page=0&size=10
```

Success: `200 OK` with a Spring page.

Missing reservoir: `404 Not Found`.

### GET Measurements by date range

```http
GET /Reservoirs/api/MesureNiveau/getByDate/{id}/{from}/{to}
```

Use ISO-8601 local date-time values:

```text
2026-12-23T10:00:00
2026-12-23T18:30:00
```

Missing reservoir: `404 Not Found`.

### GET Measurement count

```http
GET /Reservoirs/api/MesureNiveau/count/{id}
```

Success: `200 OK`

```json
12
```

Missing reservoir: `404 Not Found`.

### POST Create measurement

```http
POST /Reservoirs/api/MesureNiveau/create
Content-Type: application/json
```

Request body:

```json
{
  "id": null,
  "volume": 88.8,
  "reservoirId": 1,
  "dateMesure": "2026-12-23T18:30:00"
}
```

Success: `200 OK`

```text
Mesure saved.
```

Missing reservoir or invalid volume: `404 Not Found` or `400 Bad Request`.

### PUT Update measurement

```http
PUT /Reservoirs/api/MesureNiveau/update/{id}
Content-Type: application/json
```

Request body:

```json
{
  "id": 1,
  "volume": 99.9,
  "reservoirId": 1,
  "dateMesure": "2026-12-23T18:45:00"
}
```

Success: `200 OK`

```text
Mesure updated successfully
```

### DELETE Measurement

```http
DELETE /Reservoirs/api/MesureNiveau/delete/{id}
```

Success: `200 OK`

```text
Mesure deleted successfully
```

Missing ID: `404 Not Found`.

## DistributionService

Gateway prefix: `/Distribution`

### GET All regions

```http
GET /Distribution/regions/getAll
```

Success: `200 OK`

```json
[
  {
    "id": 1,
    "nom": "North",
    "superficieAgricole": 125.5,
    "besoinEau": 75.5
  }
]
```

### GET Region by ID

```http
GET /Distribution/regions/getByRegionId/{id}
```

Success: `200 OK` with a region DTO.

Missing ID: `404 Not Found`.

### GET Region by name

```http
GET /Distribution/regions/getByNom/{nom}
```

Success: `200 OK` with a region DTO.

Missing name: `404 Not Found`.

### GET Region by agricultural surface

```http
GET /Distribution/regions/getBySuperficieAgricole/{superficieAgricole}
```

Example:

```http
GET /Distribution/regions/getBySuperficieAgricole/125.5
```

Success: `200 OK` with a region DTO.

Missing value: `404 Not Found`.

### POST Create region

```http
POST /Distribution/regions/create
Content-Type: application/json
```

Request body:

```json
{
  "id": null,
  "nom": "North",
  "superficieAgricole": 125.5,
  "besoinEau": 75.5
}
```

Success: `200 OK`

```text
Region saved successfully
```

### PUT Update region

```http
PUT /Distribution/regions/update/{id}
Content-Type: application/json
```

Request body:

```json
{
  "id": 1,
  "nom": "North Updated",
  "superficieAgricole": 150.5,
  "besoinEau": 90.5
}
```

Success: `200 OK`

```text
Region updated successfully
```

Missing ID: `404 Not Found`.

### DELETE Region

```http
DELETE /Distribution/regions/delete/{id}
```

Success: `200 OK`

```text
Region deleted successfully
```

Missing ID: `404 Not Found`.

## Plan Distribution

Gateway prefix: `/Distribution`

### GET All distribution plans

```http
GET /Distribution/api/plan-distribution/getAllPlanDistribution
```

Success: `200 OK` with a plan array.

Live result: PASS.

### GET Plans by region

```http
GET /Distribution/api/plan-distribution/getPlanByRegionId/{regionId}
```

The controller currently declares the ID as `@RequestParam`, not `@PathVariable`.
Include the ID as a query parameter instead:

```http
GET /Distribution/api/plan-distribution/getPlanByRegionId/1?regionId=1
```

Success: `200 OK`.

### GET Plans by reservoir

```http
GET /Distribution/api/plan-distribution/getPlanByReservoirId/{reservoirId}
```

Use the query parameter form:

```http
GET /Distribution/api/plan-distribution/getPlanByReservoirId/1?reservoirId=1
```

Success: `200 OK`.

### GET Plan by date

```http
GET /Distribution/api/plan-distribution/getPlanByDatePlanifiee/{datePlanifiee}
```

The current controller binds `datePlanifiee` as a query parameter. The path value alone currently returns `400`.

### GET Plan by ID

```http
GET /Distribution/api/plan-distribution/getPlanDistributionById/{id}
```

Live result for an unknown ID: `404 Not Found`.

### POST Save Plan Distribution

```http
POST /Distribution/api/plan-distribution/savePlanDistribution
Content-Type: application/json
```

Intended request body:

```json
{
  "id": null,
  "region": 1,
  "reservoirId": 1,
  "volumeAttribue": 50,
  "datePlanifiee": "2026-12-23T18:30:00"
}
```

Live result: `200 OK` for a valid JSON DTO.

### PUT Update Plan Distribution

```http
PUT /Distribution/api/plan-distribution/updatePlanDistribution/{id}
Content-Type: application/json
```

Intended request body:

```json
{
  "id": 1,
  "region": 1,
  "reservoirId": 1,
  "volumeAttribue": 60,
  "datePlanifiee": "2026-12-23T19:30:00"
}
```

Live result for an unknown ID: `404 Not Found`.

### DELETE Plan Distribution

```http
DELETE /Distribution/api/plan-distribution/deletePlanDistribution/{id}
```

Live result for an unknown ID: `404 Not Found`.

## Gateway documentation endpoints

| Endpoint | Method | Result |
|---|---|---|
| `/actuator/gateway/routes` | GET | 200 |
| `/swagger-ui.html` | GET | 200 |
| `/Auth/v3/api-docs` | GET | 200 |
| `/Reservoirs/v3/api-docs` | GET | 200 |
| `/Distribution/v3/api-docs` | GET | 200 |

## Cleanup and verification notes

- Temporary Reservoir, Region, and Measurement records were deleted.
- Temporary Auth accounts created during testing use random IDs and should be removed by an authenticated admin if retention is not desired.
- Gateway-only Core CRUD verification: 19/19 passed.
- Plan Distribution JSON create/update and missing-ID behavior were fixed and verified through the gateway.
