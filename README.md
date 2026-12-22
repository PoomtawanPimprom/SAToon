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
