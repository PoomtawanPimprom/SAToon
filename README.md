# sa-project

## Backend settings

Environment variables, all optional:

| Name | Purpose | Default |
| --- | --- | --- |
| `SATOON_TOKEN_SECRET` | Signs the login tokens. At least 32 random characters. | Random: everyone has to log in again after a restart |
| `SATOON_CORS_ORIGIN` | The only origin allowed to call the API. | `http://localhost:3000` |
| `SATOON_ADMINS` | Usernames, separated by commas, that may approve coin top-ups on `/Topups`. Register the account before adding it here, or someone else can take the name. | None: no top-up can be approved |
| `PORT` | Port of the API. | `8080` |

After 10 logins for one username or 100 from one address within 15 minutes, the
API answers 429. The address is that of the connection, so behind a reverse
proxy all visitors count as one: raise `loginsPerAddress` in that case.

The author gets 70% of the price of each episode sold, rounded down
(`authorPercent` in `backend/controller/paymentEp.go`). Episodes and series
that somebody bought cannot be deleted.

## Database

The backend keeps its data in `ProjectSA.db`, in the folder it is started from.
It creates the file, with the genres and coin packages, when there is none. The
file holds the data of members, so git ignores it: back it up yourself.

## Frontend settings

`REACT_APP_API_URL` is the address of the API, read when the frontend is built.
Default: `http://localhost:8080`.

## Tests

- Backend: `go test ./...` in `backend`. SQLite needs cgo, so a C compiler such
  as gcc has to be installed. The tests use a database of their own.
- Frontend: `npm test` in `frontend`.
