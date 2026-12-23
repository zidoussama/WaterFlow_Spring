# API Gateway Test Report

Test date: 2026-12-23

Gateway base URL: `http://localhost:9099`

## Applied fixes

| Fix | Status | Verification |
|---|---|---|
| Login accepts raw JSON | Applied | `{"email":"...","password":"..."}` is handled without a login DTO |
| Logout accepts raw JSON | Applied | `{"refreshToken":"..."}` is handled without a logout DTO |
| Login form encoding | Applied | OpenFeign uses `SpringFormEncoder` with a form map |
| Login client ID and secret | Applied | Login uses the OAuth registration client ID and secret |
| Direct-access grant | Applied | `auth-service-web` now has direct-access grants enabled |
| Missing Distribution lookup 404 | Applied | Missing get-by-ID/get-by-name now returns `404` |
| Distribution JSON create/update | Applied | JSON create and update verified with `200` |
| Distribution surface lookup | Applied | Surface lookup endpoint is mapped |
| Gateway-aware Swagger | Applied | Swagger documents use `/Auth`, `/Distribution`, and `/Reservoirs` |
| Keycloak admin realm | Applied | Admin client default changed to the `master` realm |

## AuthService

Gateway prefix: `/Auth`

| Endpoint | Method | Result | Notes |
|---|---|---|---|
| `/Auth/api/auth/public/status` | GET | PASS - 200 | Auth service is running |
| `/Auth/api/auth/login` | POST | PASS - 200 | Verified through the Gateway with `oussamazid@gmail.com` |
| `/Auth/api/auth/register` | POST | PASS - 201 | Verified through the Gateway with a temporary test user |
| `/Auth/api/auth/logout` | POST | FAIL - 401 with invalid test token | Valid refresh-token behavior still needs verification |
| `/Auth/api/auth/admin/users` | GET | FAIL - 401 without bearer token | JWT and `ROLE_admin` are required |
| `/Auth/api/auth/admin/users/{id}` | GET | FAIL - 401 without bearer token | JWT and `ROLE_admin` are required |
| `/Auth/api/auth/admin/users/{id}` | DELETE | FAIL - 401 without bearer token | JWT and `ROLE_admin` are required |

### Login

The login endpoint now uses:

```json
{
  "email": "user@example.com",
  "password": "password"
}
```

The server sends `grant_type=password` with `application/x-www-form-urlencoded`
through OpenFeign using `SpringFormEncoder`.

Verification:

- Direct: `http://localhost:9093/api/auth/login` - `200`
- Through Gateway: `http://localhost:9099/Auth/api/auth/login` - `200`
- Keycloak accepted both username and email for the test user.

The original OpenFeign call was sending no form parameters and Keycloak returned:

```text
Missing form parameter: grant_type
```

That root cause is fixed.

### Register

Registration now works through the Keycloak Admin REST API.

The application uses the master realm admin credentials through environment
variables:

- `KEYCLOAK_ADMIN`
- `KEYCLOAK_ADMIN_PASSWORD`

The temporary test registration returned `201` and the generated Keycloak user
ID. The temporary test user was deleted after verification.

## DistributionService

Gateway prefix: `/Distribution`

| Endpoint | Method | Result |
|---|---|---|
| `/Distribution/regions/getAll` | GET | PASS - 200 |
| `/Distribution/regions/getById/999999` | GET | PASS - 404 |
| `/Distribution/regions/getByRegionId/{existing-id}` | GET | PASS - 200 | Existing record returned successfully |
| `/Distribution/regions/getByNom/not-a-real-region` | GET | PASS - 404 |
| `/Distribution/regions/getBySuperficieAgricole/{value}` | GET | PASS - 200 |
| `/Distribution/regions/create` | POST | PASS - 200 with JSON |
| `/Distribution/regions/update/{id}` | PUT | PASS - 200 for valid ID |
| `/Distribution/regions/update/999999` | PUT | PASS - 404 |
| `/Distribution/regions/delete/{id}` | DELETE | PASS - 200 for valid ID |
| `/Distribution/regions/delete/999999` | DELETE | PASS - 404 |

## ReservoirsService

Gateway prefix: `/Reservoirs`

| Endpoint | Method | Result |
|---|---|---|
| `/Reservoirs/api/reservoirs/all` | GET | PASS - 200 |
| `/Reservoirs/api/reservoirs/{id}` | GET | PASS - 404 for missing ID |
| `/Reservoirs/api/reservoirs/nom/{nom}` | GET | PASS - 404 for missing name |
| `/Reservoirs/api/reservoirs/statut/{statut}` | GET | PASS - 200 |
| `/Reservoirs/api/reservoirs/add` | POST | PASS - 200 |
| `/Reservoirs/api/reservoirs/update/{id}` | PUT | PASS - 200 for valid ID |
| `/Reservoirs/api/reservoirs/update/999999` | PUT | PASS - 404 |
| `/Reservoirs/api/reservoirs/delete/{id}` | DELETE | PASS - 200 for valid ID |
| `/Reservoirs/api/reservoirs/delete/999999` | DELETE | PASS - 404 |

## MesureNiveauService

Gateway prefix: `/Reservoirs`

| Endpoint | Method | Result |
|---|---|---|
| `/Reservoirs/api/MesureNiveau/getAll` | GET | PASS - 200 |
| `/Reservoirs/api/MesureNiveau/{id}` | GET | PASS - 404 for missing ID |
| `/Reservoirs/api/MesureNiveau/count/{id}` | GET | PASS - 404 for missing reservoir |
| `/Reservoirs/api/MesureNiveau/getByReservoir/{id}` | GET | PASS - 404 for missing reservoir |
| `/Reservoirs/api/MesureNiveau/getByDate/{id}/{from}/{to}` | GET | PASS - 404 for missing reservoir |
| `/Reservoirs/api/MesureNiveau/create` | POST | PASS - 200 for valid data |
| `/Reservoirs/api/MesureNiveau/create` | POST | PASS - 400 for empty body |
| `/Reservoirs/api/MesureNiveau/update/{id}` | PUT | PASS - 200 for valid ID |
| `/Reservoirs/api/MesureNiveau/delete/{id}` | DELETE | PASS - 200 for valid ID |

## Gateway and Swagger

| Endpoint | Method | Result |
|---|---|---|
| `/swagger-ui.html` | GET | PASS - 200 |
| `/Auth/v3/api-docs` | GET | PASS - 200 |
| `/Distribution/v3/api-docs` | GET | PASS - 200 |
| `/Reservoirs/v3/api-docs` | GET | PASS - 200 |
| `/actuator/gateway/routes` | GET | PASS - 200 |

## Cleanup

The temporary registration test user was deleted. The account
`oussamazid@gmail.com` was retained.

## Cleanup

The temporary Keycloak user `apitest_fixed` was deleted after login verification.
