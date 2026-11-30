# CMS SSO backend contract

The current backend supports employee bearer-token authentication and CMS authorization through `GET /api/cms/me`. It does not provide a single-use SSO ticket or revoke an access token when the employee portal logs out. The frontend therefore must not describe the current token handoff as single-use SSO.

## Required endpoints

### Create a ticket

`POST /api/auth/cms-sso/tickets`

- Authentication: `Authorization: Bearer <employee-access-token>`.
- The backend must validate the token, load the current user and account status, and apply the same CMS authorization policy as `GET /api/cms/me` (including active CMS assignments for editors).
- Reject regular employees and inactive accounts with `403`; reject missing, expired, or invalid tokens with `401`.
- Create an opaque, cryptographically random ticket with at least 256 bits of entropy. Store only its hash server-side, bind it to the user and CMS audience, and expire it after at most 60 seconds.
- The ticket must be redeemable once only. Consumption must be atomic so concurrent requests cannot redeem it twice.

Successful response:

```json
{ "success": true, "data": { "ticket": "<opaque-ticket>", "expiresIn": 60 } }
```

### Redeem a ticket

`POST /api/auth/cms-sso/exchange`

Request:

```json
{ "ticket": "<opaque-ticket>", "audience": "obrive-cms" }
```

- No employee bearer token is needed on this endpoint; the ticket is the one-time credential.
- Atomically consume the ticket; reject expired, unknown, already-used, wrong-audience, or revoked tickets with `401`.
- Recheck the user's active state and CMS authorization at redemption time.
- Return a short-lived CMS-scoped session credential, not the employee access token. The credential must be accepted only by CMS APIs and validated against current CMS authorization.

Successful response:

```json
{ "success": true, "data": { "cmsSession": "<opaque-session>", "expiresIn": 900, "user": { "id": 123, "role": "editor" } } }
```

The CMS server should redeem the ticket server-to-server and set `cmsSession` only as an HttpOnly, Secure (in HTTPS), SameSite=Lax cookie. Neither ticket nor session credential may be placed in a URL, local storage, or application logs.

### Revoke CMS session on logout

`POST /api/auth/cms-sso/logout` must revoke the CMS session. Employee portal logout must also revoke active CMS sessions for that employee, or otherwise make those sessions fail validation immediately. CMS protected API requests must reject revoked/expired sessions and recheck account/CMS authorization. If cross-app revocation cannot be immediate, the backend must define and enforce a short maximum session lifetime.

## Deployment requirements

- The employee app needs `NEXT_PUBLIC_CMS_URL` set to the CMS origin (local: `http://localhost:3001`; production: the deployed CMS origin).
- The CMS server needs `BACKEND_URL` set to the backend origin (local: `http://localhost:5000`; production: the deployed backend origin).
- Production employee, CMS, and backend origins must use HTTPS. The CMS should redeem tickets server-to-server so the employee token never crosses into the CMS origin.
- Configure CORS and backend origin allowlists for the deployed origins where needed. Do not treat CORS as authentication.

## Frontend integration point

The employee button should request a ticket from the main app's server route using the existing employee session, then submit the ticket to a CMS server route. The CMS route redeems it with the backend, sets the CMS cookie, and redirects to `/dashboard`. Keep the existing direct CMS password login only if the backend developer confirms it remains a supported fallback; it must continue to call `GET /api/cms/me` before setting a CMS cookie.
