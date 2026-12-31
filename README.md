<p align="center">
  <img src="https://cheezer.ai/assets/brand/cheezer-mark.svg" width="88" alt="Cheezer AI">
</p>

<h1 align="center">Cheezer MCP Hub</h1>

<p align="center">
  About 17,800 MCP servers, one small file each.<br>
  <a href="https://cheezer.ai/mcp-hub/">Search all servers</a> ·
  <a href="https://cheezer.ai/app#mcp">Open the hub</a> ·
  <a href="#add-a-server">Add a server</a> ·
  <a href="#correct-or-remove-an-entry">Correct an entry</a> ·
  <a href="https://cheezer.ai/docs/mcp-hub/">Docs</a>
</p>

An [MCP](https://modelcontextprotocol.io) server gives AI agents tools for another service, such as your notes, your calendar or your shop. In the MCP Hub of [Cheezer AI](https://cheezer.ai) you choose a server, sign in, and your agents and your other apps can work with it.

**This repository is the hub's list.** The hub reads it every ten minutes: what is merged here is there a few minutes later.

## Add a server

You need no tools and no clone, only a GitHub account.

1. **[Create the file on GitHub](https://github.com/bytevibeio/cheezer-mcp-hub/new/main?filename=servers/ac/acme.json&value=%7B%0A%20%20%22name%22%3A%20%22Acme%22%2C%0A%20%20%22description%22%3A%20%22Find%20orders%2C%20answer%20customers%20and%20create%20refunds%20in%20your%20Acme%20shop.%22%2C%0A%20%20%22publisher%22%3A%20%22Acme%22%2C%0A%20%20%22website%22%3A%20%22https%3A%2F%2Facme.com%2F%22%2C%0A%20%20%22url%22%3A%20%22https%3A%2F%2Fmcp.acme.com%2Fmcp%22%2C%0A%20%20%22category%22%3A%20%22commerce%22%2C%0A%20%20%22signIn%22%3A%20%5B%22oauth%22%5D%0A%7D%0A)** and fill it in. Its name is the server's id, and its folder the first two characters of that:

   ```json
   {
     "name": "Acme",
     "description": "Find orders, answer customers and create refunds in your Acme shop.",
     "publisher": "Acme",
     "website": "https://acme.com/",
     "url": "https://mcp.acme.com/mcp",
     "category": "commerce",
     "signIn": ["oauth"]
   }
   ```

   This one is `servers/ac/acme.json`. [What each line means](CONTRIBUTING.md#what-stands-in-a-file)
2. **Propose it** as a pull request. Some minutes later a check beside it tells you what is wrong, if anything is. It does not come? A comment under your proposal starts it.
3. **We look at it.** Once it is merged, it is in the hub within minutes.
4. **Give the list a star, please.** The button is at the top of this page. The more stars it has, the more people find it, and your server with it.

Your server is a program that people install, from npm, PyPI or GitHub? [Tell us about it](https://github.com/bytevibeio/cheezer-mcp-hub/issues/new?template=server.yml). We try each one in a sandbox first and write the file ourselves.

You would rather not write a file at all? [Fill in the form](https://github.com/bytevibeio/cheezer-mcp-hub/issues/new?template=server.yml), and we do the rest.

## Correct or remove an entry

Find the file (press <kbd>t</kbd> on this page and type the name), choose the pencil, and propose your change. Or [tell us what is wrong](https://github.com/bytevibeio/cheezer-mcp-hub/issues/new?template=entry.yml).

You make one of these servers and do not want it here? Say so in an issue or write to support@cheezer.ai, and we take it out.

## What is in here

| | |
| --- | --- |
| `servers/` | One JSON file per server |
| `icons/` | Their logos, 64 by 64 pixels |
| `featured.json` | The ones the hub shows first |
| `schema.json` | The form of a file, for your editor |
| `scripts/check.mjs` | The check every change has to pass: `node scripts/check.mjs` |

Only looking for a server? [Search them all on our site](https://cheezer.ai/mcp-hub/). The well-known ones have a page each there, with the lines that add them to Claude Code, Codex, Grok Build or OpenCode.

You may use the list for something of your own that is not commercial, if you name Cheezer AI with a link to this page. For example, every server for messages and mail that needs no sign-in:

```sh
git clone --depth 1 https://github.com/bytevibeio/cheezer-mcp-hub && cd cheezer-mcp-hub
jq -r 'select(.category == "communication" and .signIn[0] == "none") | "\(.name)\t\(.url)"' servers/*/*.json
```

## Good to know

- **The makers run these servers, not we.** Their own terms, prices and privacy rules apply. `"reviewed": true` says that we looked at a server and described it in our own words. It is no guarantee: read what a tool does before you let it act for you.
- **Names and logos belong to their owners.** They are here to show which service is meant. Nobody here speaks for the makers.
- **The list is free for everything that is not commercial**, under the license [CC BY-NC 4.0](LICENSE): use it, share it and change it, and name Cheezer AI with a link to this page. For commercial use, write to support@cheezer.ai first. Looking up a server here and connecting it is free for everybody, at work too.
- **Not all of it is ours.** Most descriptions in files without `reviewed` are their makers' own. How well known a maker is (`known`) comes from the [Majestic Million](https://majestic.com/reports/majestic-million) (CC BY 3.0), and some of the search texts from the [official MCP Registry](https://registry.modelcontextprotocol.io) (CC0). The scripts are under the [MIT License](scripts/LICENSE).
- **Never put a key, a password or a personal address into a file.** This repository is public. A server that only you should see belongs in the hub under "Add a server": there it stays private.
