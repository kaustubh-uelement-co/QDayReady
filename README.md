# QDayReady magazine and Nexus Console

A magazine front end, an editorial console and a backend in one small project. Needs Node 22.13 or later. No packages to install.

## Try it on your computer

```sh
ADMIN_EMAIL=you@example.com ADMIN_PASSWORD='at least 12 characters' npm start
```

Open http://localhost:8080, choose **Join**, sign in, and the console opens. The launch edition loads itself the first time.

## Put it online

```sh
docker build -t qdayready .
docker run -d -p 8080:8080 -v qdr-data:/data \
  -e SITE_URL=https://www.qdayready.com -e TRUST_PROXY=1 \
  -e ADMIN_EMAIL=... -e ADMIN_PASSWORD=... qdayready
```

Put it behind HTTPS (a load balancer, Caddy or nginx). Run one copy only: the database is a single file. Remove `ADMIN_PASSWORD` after the first start.

| Setting | What it does |
|---|---|
| `SITE_URL` | Public address. An `https://` address also turns on secure cookies. |
| `ADMIN_EMAIL`, `ADMIN_PASSWORD`, `ADMIN_NAME` | Create the first administrator. |
| `TRUST_PROXY=1` | Read visitor addresses from the proxy, for rate limits. Only set it behind one. |
| `DATA_DIR`, `PORT` | Where data lives (default `./data`) and the port (default 8080). |

**Back up** the whole data folder. It holds `qdayready.db`, uploaded pictures and the cookie secret.

## Who can do what

- **Visitors** read, comment, subscribe, and send contact and feedback forms.
- **Members** also have an account and profile.
- **Editors** open the console. **Administrators** can also change roles.
- *Contributor* and *Author* are labels for your records and do not open the console.

The server enforces this on every request. Comments appear only after an editor publishes them. Scheduled stories go live within 20 seconds of their time.

## Good to know

- Every story has its own address, `/read/<name>`, with a title, description and text for search engines. There is also `/feed.xml` and `/sitemap.xml`.
- It does not send email. Export subscribers to your mailing tool. There is no password-reset email either: an administrator removes the member, who then joins again.
- Older newsletter PDFs still link to the current qdayready.com. Move those files before you switch the domain over.

## Files

- `server.js`: API, logins, permissions, pages
- `public/js/site.js`: the magazine. `console.js`: the console. `main.js`: every action. `art.js`: drawings and figures
- `tools/make-seed.js`: the launch articles
