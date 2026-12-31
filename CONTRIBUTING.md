# Adding and changing servers

Thank you for helping. The short way is in the [README](README.md#add-a-server). Here is everything else.

- [What we take](#what-we-take)
- [The file's name and place](#the-files-name-and-place)
- [What stands in a file](#what-stands-in-a-file)
- [A server that wants a key](#a-server-that-wants-a-key)
- [The logo](#the-logo)
- [The license](#the-license)
- [Check it yourself](#check-it-yourself)
- [What happens then](#what-happens-then)

## What we take

- An MCP server that answers at a public `https` address, with streamable HTTP or the older SSE. For a program that people install, [fill in the form](https://github.com/bytevibeio/cheezer-mcp-hub/issues/new?template=server.yml).
- One that works, and that people can use: open to everyone, or with an account or a key that anyone can get.
- One that its maker runs or names in public. Please do not add a server that you only found and that nobody has announced.
- One that says whose it is. A server that works with another company's service has your name in its own, such as "Acme by Jane", and never the company's alone.
- Each server once. Look first whether it is there: press <kbd>t</kbd> on the repository's page and type its name.

We leave out what harms or cheats people, breaks the law or a service's rules, is for adults only or is about gambling, and what is only there to advertise. The last word is ours.

## The file's name and place

`servers/<first two characters>/<id>.json`, for example `servers/no/notion.json`.

The id has small letters, digits and dashes, and up to 63 characters. Take the plain name of the service. **It never changes afterwards:** the connections of people who use the server go by it. When the address moves, change `url` and keep the file.

For a server with `"reviewed": true` we look at that especially closely, because people sign in there. Please say where its maker names the new address.

## What stands in a file

These you fill in:

| | | |
| --- | --- | --- |
| `name` | needed | What people call the service, up to 60 characters. Without "MCP server". |
| `description` | needed | One English sentence: what one can do with it. Up to 240 characters, plain words, no advertising. |
| `url` | needed | The server's address. It starts with `https://` and holds no key, no account and no tracking of yours. |
| `category` | needed | `productivity`, `communication`, `development`, `data`, `search`, `knowledge`, `design`, `media`, `marketing`, `sales`, `finance`, `crypto`, `commerce`, `business`, `security`, `science`, `travel`, `lifestyle` or `other` |
| `signIn` | needed | How one gets in, the best way first. See below. |
| `publisher` | | Who makes the server. |
| `website`, `repository` | | The service's home page and the server's code, both with `https://`. |
| `fields` | with a key | What the user enters. [See below](#a-server-that-wants-a-key). |
| `access` | | Leave it out, unless the provider lets in only apps it has approved (`"approval"`), or a company's administrator has to allow it first (`"company_admin"`). |
| `includeTools`, `excludeTools` | | Names of tools: only these are offered, or these never are. |
| `searchText` | | More words people may search for, up to 300 characters. Nobody sees them. |

`signIn` is a list of these:

| | |
| --- | --- |
| `"none"` | Anyone can use it, without an account. |
| `"oauth"` | A sign-in page of the provider opens. |
| `"key"` | The user enters a key of their own. |
| `"own_app"` | The user has to register an app at the provider first and enters its id and secret. |

For example `["oauth", "key"]`: with a sign-in, or with a key. The hub asks the server itself when somebody connects it, so a small mistake here breaks nothing.

These are set by the maintainers, please leave them as they are: `reviewed` (we looked at it), `known` (how well known the maker is, 0 to 7), `stars`, `aliases`, `program` and `tools`.

## A server that wants a key

Each thing the user has to enter is one of `fields`. Most keys go into a header:

```json
"signIn": ["key"],
"fields": [
  {
    "id": "api_key",
    "label": "Acme API key",
    "hint": "In your Acme account, under Settings, API.",
    "secret": true,
    "in": "header",
    "header": "Authorization",
    "template": "Bearer {value}"
  }
]
```

A part of the address works too. `{company}` in `url` is then replaced by what the user enters:

```json
"url": "https://{company}.acme.com/mcp",
"fields": [
  {
    "id": "company",
    "label": "Company address",
    "hint": "The first part of the address you sign in at.",
    "secret": false,
    "in": "url"
  }
]
```

| | |
| --- | --- |
| `id` | Small letters, digits and `_`, up to 40 characters. |
| `label` | What the user reads over the field, up to 60 characters. |
| `hint` | One sentence: where to find it. Up to 200 characters, may be left out. |
| `secret` | `true` for a key or a password. It is stored encrypted and never shown again. |
| `optional` | `true` if the server also works without it. |
| `in` | `"header"` or `"url"`. |
| `header`, `template` | With `"header"`: its name, and its value with `{value}` once. |

## The logo

`icons/<first two characters>/<id>.webp`, 64 by 64 pixels, WebP, at most 6 KB. If you leave it out, we add it.

## The license

What you add comes under the [license of this repository](LICENSE), like the rest of the list: others may use it for everything that is not commercial.

The MCP Hub is part of Cheezer AI, a paid service. So **you also allow Cheezer AI to use, change and publish what you add in any way, commercially too, everywhere, for good and free of charge, and to let others do so.** It stays yours, and elsewhere you may do with it what you like.

Please send only what you wrote yourself or may pass on like this. You agree to all of this when you send a pull request or a form.

## Check it yourself

With [Node.js](https://nodejs.org) 20 or newer, and nothing to install:

```sh
node scripts/check.mjs                         # all files, as the check on GitHub does
node scripts/ask.mjs servers/ac/acme.json      # says hello to the server and tells what it answers
```

VS Code knows the form of the files from `schema.json` and helps while you write.

## What happens then

Some minutes after you propose something, a check reads every file and says beside your proposal what is wrong. If it does not come, or if you have corrected something, write a comment under the proposal: that starts it. Then a maintainer looks at the server: who makes it, what its tools do, whether the text is right. We may shorten or change a text.

The check also stays red, with a note, where a maintainer has to look twice: when the name, the maker or the address of a reviewed server changes, when something is taken out, when a name is like another one's, and for every file that is no server and no logo. That is no mistake of yours, and you need not do anything.

Once your change is merged, the hub takes it over within about ten minutes. A new server first stands under "Community". We mark it as `reviewed` when we have looked at it closely.
