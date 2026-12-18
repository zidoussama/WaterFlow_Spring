# WaterFlow Spring API Documentation

## API Information

- Base URL: `http://localhost:9096`
- Swagger UI: `http://localhost:9096/swagger-ui/index.html`
- OpenAPI JSON: `http://localhost:9096/v3/api-docs`
- OpenAPI version: `3.1.0`
- Authentication: Not configured
- Test date: `2026-12-18`
- Test environment: Local Spring Boot service

## Latest Test Result

The live API was retested with an isolated reservoir and measurement.
All operational CRUD endpoints passed.

| Area | Working endpoints |
|---|---:|
| Reservoir | 7 |
| Measurement | 8 |
| Swagger/OpenAPI | 2 |

The Swagger UI and OpenAPI document both returned HTTP `200`.

## Common HTTP Statuses

- `200 OK`: Operation completed successfully.
- `400 Bad Request`: Invalid enum or invalid date-time value.
- `404 Not Found`: Resource does not exist.

## Reservoir Endpoints

### Get reservoir by ID

```http
GET /api/reservoirs/{id}
```

Example:

```bash
curl "http://localhost:9096/api/reservoirs/1"
```

Latest test: HTTP `200` for an existing reservoir.
Missing reservoir: HTTP `404`.

### Get reservoir by name

```http
GET /api/reservoirs/nom/{nom}
```

Example:

```bash
curl "http://localhost:9096/api/reservoirs/nom/MainReservoir"
```

Latest test: HTTP `200` for an existing name.
Missing name: HTTP `404`.

### Get reservoirs by status

```http
GET /api/reservoirs/statut/{statut}
```

Allowed values:

- `NORMAL`
- `ALERTE`
- `CRITIQUE`

Example:

```bash
curl "http://localhost:9096/api/reservoirs/statut/NORMAL"
```

Latest test: HTTP `200` for a valid status.
Invalid status: HTTP `400`.

### Get all reservoirs

```http
GET /api/reservoirs/all
```

Example:

```bash
curl "http://localhost:9096/api/reservoirs/all"
```

Latest test: HTTP `200`.

### Create reservoir

```http
POST /api/reservoirs/add
Content-Type: application/json
```

Request body:

```json
{
  "nom": "Test Reservoir",
  "localisation": "Test Lab",
  "capacite": 1000,
  "niveauActuel": 250,
  "statut": "NORMAL",
  "mesuresNiveau": []
}
```

Example:

```bash
curl -X POST "http://localhost:9096/api/reservoirs/add" \
  -H "Content-Type: application/json" \
  -d '{"nom":"Test Reservoir","localisation":"Test Lab","capacite":1000,"niveauActuel":250,"statut":"NORMAL","mesuresNiveau":[]}'
```

Latest test: HTTP `200` with `Reservoir added successfully`.

### Update reservoir

```http
PUT /api/reservoirs/update/{id}
Content-Type: application/json
```

Example:

```bash
curl -X PUT "http://localhost:9096/api/reservoirs/update/1" \
  -H "Content-Type: application/json" \
  -d '{"nom":"Updated Reservoir","localisation":"Updated Lab","capacite":1200,"niveauActuel":300,"statut":"ALERTE","mesuresNiveau":[]}'
```

Latest test: HTTP `200` with `Reservoir updated successfully`.

### Delete reservoir

```http
DELETE /api/reservoirs/delete/{id}
```

Example:

```bash
curl -X DELETE "http://localhost:9096/api/reservoirs/delete/1"
```

Latest test: HTTP `200` with `Reservoir deleted successfully`.

## Water-Level Measurement Endpoints

### Get measurement by ID

```http
GET /api/MesureNiveau/{id}
```

Latest test: HTTP `200` for an existing measurement.
Missing measurement: HTTP `404`.

### Get all measurements

```http
GET /api/MesureNiveau/getAll
```

Latest test: HTTP `200`.

### Get measurements by reservoir

```http
GET /api/MesureNiveau/getByReservoir/{id}?page=0&size=10
```

Example:

```bash
curl "http://localhost:9096/api/MesureNiveau/getByReservoir/1?page=0&size=10"
```

Latest test: HTTP `200` and a paginated result.
Unknown reservoir: HTTP `404`.

### Get measurements by date

```http
GET /api/MesureNiveau/getByDate/{id}/{from}/{to}
```

`from` and `to` must use ISO-8601 local date-time format.

Example:

```bash
curl "http://localhost:9096/api/MesureNiveau/getByDate/1/2026-12-18T16:00:00/2026-12-18T18:00:00"
```

Latest test: HTTP `200`.

### Count measurements for a reservoir

```http
GET /api/MesureNiveau/count/{id}
```

Example:

```bash
curl "http://localhost:9096/api/MesureNiveau/count/1"
```

Latest test: HTTP `200` with a numeric count.
Unknown reservoir: HTTP `404`.

### Create measurement

```http
POST /api/MesureNiveau/create
Content-Type: application/json
```

Request body:

```json
{
  "id": null,
  "volume": 55.5,
  "reservoirId": 1,
  "dateMesure": "2026-12-18T17:30:00"
}
```

Example:

```bash
curl -X POST "http://localhost:9096/api/MesureNiveau/create" \
  -H "Content-Type: application/json" \
  -d '{"volume":55.5,"reservoirId":1,"dateMesure":"2026-12-18T17:30:00"}'
```

Latest test: HTTP `200` with `Mesure saved`.

### Update measurement

```http
PUT /api/MesureNiveau/update/{id}
Content-Type: application/json
```

Request body:

```json
{
  "id": 1,
  "volume": 65.5,
  "reservoirId": 1,
  "dateMesure": "2026-12-18T17:30:00"
}
```

Latest test: HTTP `200` with `updated` or `Updated`.
Missing measurement: HTTP `404`.

### Delete measurement

```http
DELETE /api/MesureNiveau/delete/{id}
```

Latest test: HTTP `200` with `Mesure deleted successfully`.
Missing measurement: HTTP `404`.

## Data Schemas

### ReservoirDto

```json
{
  "id": 1,
  "nom": "Main Reservoir",
  "localisation": "North District",
  "capacite": 1000,
  "niveauActuel": 250,
  "statut": "NORMAL",
  "mesuresNiveau": []
}
```

### MesureNiveauDto

```json
{
  "id": 1,
  "volume": 55.5,
  "reservoirId": 1,
  "dateMesure": "2026-12-18T17:30:00"
}
```

## Negative-Test Results

| Operation | HTTP status |
|---|---:|
| Missing reservoir ID | 404 |
| Missing reservoir name | 404 |
| Missing measurement ID | 404 |
| Missing measurement delete/update | 404 |
| Invalid reservoir status | 400 |
| Invalid date-time range | 400 |

## Cleanup

The latest full test created temporary reservoir and measurement records.
Both were deleted successfully after verification.
