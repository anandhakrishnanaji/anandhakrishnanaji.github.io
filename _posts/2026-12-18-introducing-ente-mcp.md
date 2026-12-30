---
title: "ente-mcp: Let Claude Search Your Ente Photos Without Breaking E2EE"
description: "ente-mcp is a read-only MCP server that lets Claude search your Ente Photos. Photos are decrypted on your own machine."
date: 2026-12-18 12:00:00 +0530
categories: [Open Source]
tags: [go, mcp, claude, ente, self-hosted, encryption]
render_with_liquid: false
image:
  path: /assets/img/headers/2026-12-18-introducing-ente-mcp.jpg
  alt: "ente-mcp: Let Claude Search Your Ente Photos Without Breaking E2EE"
---

My new open-source project is [ente-mcp](https://github.com/anandhakrishnanaji/ente-mcp). It is a read-only [MCP](https://modelcontextprotocol.io) server for [Ente Photos](https://ente.com). It lets Claude, or any MCP client, browse your albums, search by text, date or location, look at thumbnails and download originals. It works with self-hosted Ente and, in theory, with hosted Ente too.

It is unofficial. It is not from the Ente team and isn't endorsed by them.

![ente-mcp demo](/assets/img/posts/2026-12-18-ente-mcp-demo.gif)
_Claude Code searching, viewing thumbnails and downloading a photo. The demo uses a made-up library on a fake local server, not real photos._

## Why I built it

I self-host Ente Photos on a home server. I wanted to ask Claude things like "show me photos from Goa in December 2024" or "how many photos did I take each year" and get answers from my own library.

The catch is that Ente is end-to-end encrypted. The server only stores ciphertext, so there is no API you can query for "photos near Goa". Anything that wants to read your library has to do what the Ente apps do: log in, derive your keys and decrypt on your machine. So that's what ente-mcp does.

## How it works

ente-mcp is a full Ente client written in Go. It runs locally as a stdio process started by your MCP client and opens no network port.

**Login.** `ente-mcp login` runs Ente's SRP login, with email code, TOTP and passkey support. It derives your keys from your password and saves them to a local secrets file, sealed with XSalsa20-Poly1305 under a random device key kept in your OS keyring.

**Metadata sync.** At startup it fetches the encrypted metadata of every visible file (title, date, location, caption) and decrypts it into an in-memory index. After that it only fetches changes, using Ente's `sinceTime` diff cursors, at most once a minute.

**Content on demand.** Thumbnails and originals are downloaded and decrypted only when a tool asks for that one file. Thumbnails stay in memory. Originals are written only where `ente_download_file` saves them. Nothing is cached on disk in plaintext.

Ente's servers still only ever see ciphertext. The model only sees what a tool call returns.

I didn't want to write Ente's crypto from memory, so I didn't. The crypto and API code is ported from Ente's official [CLI](https://github.com/ente-io/ente/tree/main/cli) at a pinned commit, and every ported function cites the file and line it came from. Claude Code wrote most of the Go. I made it port from the CLI instead of improvising, cite sources in comments, and test against a fake server that encrypts fixtures the way Ente clients do.

## Quick start

```console
foo@bar:~$ go install github.com/anandhakrishnanaji/ente-mcp/cmd/ente-mcp@latest
foo@bar:~$ ente-mcp login
foo@bar:~$ claude mcp add --scope user ente -- ente-mcp
```

If you self-host, point login at your museum:

```console
foo@bar:~$ ENTE_API=https://museum.example.com ente-mcp login
```

There are also release binaries for Linux, macOS and Windows on the [Releases](https://github.com/anandhakrishnanaji/ente-mcp/releases/latest) page if you don't have Go. For Claude Desktop, add it to `claude_desktop_config.json`:

```json
{
  "mcpServers": {
    "ente": {
      "command": "/full/path/to/ente-mcp",
      "env": { "ENTE_MCP_EXCLUDE_ALBUMS": "Documents" }
    }
  }
}
```

Then ask your client something like *"Use ente_status, then show me my albums."* On a big library the first sync takes a while, and the other tools wait for it to finish.

## Tools

| Tool | What it does |
|---|---|
| `ente_list_albums` | Albums you own and albums shared with you, with file counts |
| `ente_list_files` | Newest first, filter by album or date range, paginated |
| `ente_search` | Text match on file name, caption and album name, date range, and location by coordinates and radius |
| `ente_get_file_info` | Date, GPS, size, type, albums and all decrypted metadata |
| `ente_get_thumbnail` | The decrypted thumbnail as an image, so the model can see it |
| `ente_download_file` | Saves the decrypted original. It never overwrites a file. |
| `ente_stats` | Counts by year and type, how many files have a location |
| `ente_status` | Server reachability, account and sync state |

There are no write or delete tools, and there won't be a delete tool.

## Choosing what the model can see

The secrets file holds the master key of the account you log in with. That key can decrypt everything the account can see, so the account matters more than any setting.

The setup I'd recommend is a **dedicated Ente account**. Create a second account, share only the albums you want the AI to see with it from your main account, and log ente-mcp in as that account.

If you use your main account, limit what's exposed with `ENTE_MCP_ALBUMS` or `ENTE_MCP_EXCLUDE_ALBUMS`. Excluded albums are never fetched or decrypted, and Ente's hidden albums are left out unless you set `ENTE_MCP_INCLUDE_HIDDEN=1`. Keep in mind these filters limit what the model sees, not what the key can open.

A few other defaults:

- The secrets file is written with mode 600, and the server refuses to start if others can read it. A copied secrets file is useless without the device key.
- Nothing sensitive is logged. stderr gets counts and errors only, never keys, tokens, names or metadata.
- The auth token only goes to Ente's API server. It is never sent to the object store and is dropped on cross-host redirects.

> To cut off access, end the session under Settings → Security → Active sessions in any Ente app, then delete the secrets file.
{: .prompt-info }

## What it doesn't do

- **Hosted Ente is untested.** It uses the same download proxies as the official CLI and web app, so it should work, but I've only run it against my own server.
- **No place names.** Location search works on coordinates. There is no reverse geocoding, so the model has to supply the coordinates for "Goa".
- **No camera or EXIF fields.** Ente's metadata doesn't include them.
- **No face or semantic search.** People and CLIP search aren't supported yet.
- **Full re-sync on every start.** The index only lives in memory, so a large library syncs again each time the server starts.

## Try it

The code is on GitHub at [anandhakrishnanaji/ente-mcp](https://github.com/anandhakrishnanaji/ente-mcp) under AGPL-3.0, the same licence as the Ente code it's ported from. [INSTALL.md](https://github.com/anandhakrishnanaji/ente-mcp/blob/main/INSTALL.md) covers binaries, Claude Desktop, machines without a keyring and troubleshooting.

If you're on hosted Ente, I'd really like a report, whether it works or fails. Please don't paste any personal output. Issues and pull requests are welcome.
