# Nest Hub Display for Home Assistant

[![Open in Marketplace](https://img.shields.io/badge/Open%20in-Marketplace-41BDF5?style=for-the-badge&logo=homeassistant&logoColor=white)](https://my.home-assistant.io/redirect/hacs_repository/?owner=pejannl&repository=HA-Nest-Hub-Dashboard&category=plugin) [![Import blueprint](https://img.shields.io/badge/Import-Blueprint-41BDF5?style=for-the-badge&logo=homeassistant&logoColor=white)](https://my.home-assistant.io/redirect/blueprint_import/?blueprint_url=https%3A%2F%2Fgithub.com%2Fpejannl%2FHA-Nest-Hub-Dashboard%2Fblob%2Fmain%2Fblueprints%2Fautomation%2Fnest_hub_display.yaml) [![Buy me a coffee](https://img.shields.io/badge/Buy%20me%20a-coffee-FFDD00?style=for-the-badge&logo=buymeacoffee&logoColor=black)](https://buymeacoffee.com/pejannl)

Turn a Google Nest Hub next to your TV into a TV clock and music display:

- **TV on** → a large, dim 24-hour clock with the date, on a near-black background.
- **Music playing** → album cover over a blurred copy of it, title, artist, album and source (Spotify,
  radio, …), a progress bar with elapsed and total time, shuffle / back / play-pause / next / repeat
  buttons, a mute button and a volume slider, all usable by touch on the Hub. Shuffle and repeat only
  show when the player supports them.
- **TV off and no music** → the Hub goes back to its own photo frame.

Everything runs locally through Home Assistant Cast. No Nabu Casa subscription is needed.

Based upon an idea by [Bernd Visser](https://www.facebook.com/groups/2111849735740313/user/100001576520710).

| Clock (TV on) | Music |
|---|---|
| ![Clock page](images/clock-page.jpg) | ![Music page](images/music-page.jpg) |

The package holds:

| File | What it is |
|---|---|
| `dist/nest-hub-display-card.js` | The card with the clock and music pages |
| `blueprints/automation/nest_hub_display.yaml` | The automation, as a blueprint |
| `homeassistant/dashboard.yaml` | The configuration for the dashboard |

## Requirements

- Home Assistant **2026.9 or newer** (the reverse proxy settings are in the UI from that version).
- A Google Nest Hub, added to Home Assistant through the **Google Cast** integration.
- Your TV and music player as media players in Home Assistant. For the music page, use the player that
  carries the cover art (for example the Music Assistant player of your soundbar).
- An **HTTPS address** for Home Assistant. Home Assistant Cast does not work without it. A free
  DuckDNS name with a Let's Encrypt certificate works, and no ports have to be opened (step 1).

## Installation

### 1. HTTPS for Home Assistant

Home Assistant stays on its normal local address for your tablets and phones. An NGINX proxy adds an
HTTPS address next to it. In the steps below, replace `yourname.duckdns.org` with your own DuckDNS name.

1. Install the **Duck DNS** app (Settings → Apps), enter your DuckDNS domain and token, accept the
   Let's Encrypt terms and start it. Its log ends with `Done!` once the certificate has been created.
2. Install the **NGINX Home Assistant SSL proxy** app with this configuration. All options must be
   present, or saving fails with "Missing option":

   ```yaml
   domain: yourname.duckdns.org
   hsts: max-age=31536000; includeSubDomains
   certfile: fullchain.pem
   keyfile: privkey.pem
   cloudflare: false
   use_ssl_backend: false
   client_max_body_size_megabytes: 1
   customize:
     active: false
     default: nginx_proxy_default*.conf
     servers: nginx_proxy/*.conf
   real_ip_from: []
   ```

3. Go to **Settings → System → Network → HTTP server**, turn on **Trust X-Forwarded-For** and add
   `172.30.33.0/24` under **Trusted proxies**. Save, and restart if asked.
   Since 2026.9 an `http:` block in `configuration.yaml` is ignored. Remove it if you have one.
4. Start the NGINX app.
5. In your local DNS server (router, Pi-hole, AdGuard, Technitium, …) add an **A record** that points
   `yourname.duckdns.org` to Home Assistant's local IP address, so the Hub reaches Home Assistant
   inside your own network.
6. Open `https://yourname.duckdns.org` in a browser. You should see the login page with a padlock.
7. Go to **Settings → System → Network → Home Assistant URL** and set **Internet** to
   `https://yourname.duckdns.org`. Leave **Local network** as it is.

**Test:** in **Developer tools → Actions** (YAML mode), cast one of your dashboards to the Hub:

```yaml
action: cast.show_lovelace_view
data:
  entity_id: media_player.your_nest_hub
  dashboard_path: lovelace
  view_path: home
```

The Hub shows the Home Assistant logo and then the page.

### 2. The card

**Marketplace (recommended):** click **Open in Marketplace** above and install **Nest Hub Display**.
The Marketplace registers the card as a dashboard resource by itself.

**Manual:** copy `dist/nest-hub-display-card.js` to `/config/www/nest-hub-display/` and add
`/local/nest-hub-display/nest-hub-display-card.js?v=1.0.0` as a **JavaScript module** in
**Settings → Dashboards → ⋮ → Resources**. Raise the `?v=` number whenever you replace the file, so
browsers and the Hub fetch the new copy.

Register the card as its own resource. If it is loaded through another loader file, the Hub can show a
short "Configuration error" before the page appears.

### 3. The dashboard

1. Create a dashboard titled **Nest Hub Display** with the URL `nest-hub-display`, hidden from the sidebar.
2. Open it, choose **⋮ → Edit dashboard → ⋮ → Raw configuration editor** and paste the contents of
   [`homeassistant/dashboard.yaml`](homeassistant/dashboard.yaml). Replace
   `media_player.your_music_player` (twice) with your music player.

The dashboard has four pages: **Clock**, **Music**, and the copies **Clock 2** and **Music 2**. The
automation switches between a page and its copy every 4 minutes. Within one dashboard the Hub only changes
page, without reloading, so the cast stays alive and you don't see the Home Assistant logo. Keep the page
titles and paths as they are: the blueprint uses them.

Test the pages with the action from step 1, using `dashboard_path: nest-hub-display` and
`view_path: clock` or `music`.

### 4. The automation

Click **Import blueprint** above (or import
`https://github.com/pejannl/HA-Nest-Hub-Dashboard/blob/main/blueprints/automation/nest_hub_display.yaml`
in **Settings → Automations & scenes → Blueprints**). Then create an automation from it and pick your
Nest Hub, TV and music player.

Tip: switch off the Hub's own sounds in the Google Home app, so there is no chime when a cast starts.

| Situation | What the Hub does |
|---|---|
| Music playing on the music player | Music page, with or without the TV on |
| TV on, no music | Clock page |
| TV off and no music | Cast stops, photo frame returns |
| Every 4 minutes while a page is wanted | Switches between the page and its copy (Clock ↔ Clock 2), without a reload |
| A cast you started yourself | Left alone when the TV and music are off |

Changes have to last 2 seconds before the automation acts, so a short pause between two songs does not
make the page jump.

## Card options

| Option | Values | Notes |
|---|---|---|
| `mode` | `clock` or `music` | Required |
| `entity` | media player | Required for `music` |
| `name` | text | Room name above the song, optional |

The clock and date use Home Assistant's own time zone, in 24-hour format.

## Good to know

| Symptom | Cause | Fix |
|---|---|---|
| `400: Bad Request` on the HTTPS address | Home Assistant does not trust the proxy | Trust X-Forwarded-For and `172.30.33.0/24` in the UI (step 1.3), not in YAML |
| Repair "HTTP YAML configuration is ignored after migration" | An `http:` block left in `configuration.yaml` | Remove the block and set the options in the UI |
| Cast command does nothing, Hub stays on its photo frame | Old cast session; Home Assistant still thinks it is casting | Run `media_player.turn_off` on the Hub, wait 5 seconds, cast again |
| Hub drops the page after a few minutes | The Hub ends cast sessions after a while | The blueprint switches every 4 minutes between a page and its copy |
| Short "Configuration error" before the page | The card file loaded late | Register the card as its own resource (step 2) |
| Old version of the card after an update | Browser cache on `/local/` files | Raise the `?v=` number on the resource |
| Start chime | The Hub plays it on every new cast | Switch off the Hub's sounds in the Google Home app |
| Home Assistant logo for a few seconds | Loading screen of the cast app | Only shows when a new cast starts. Switching between pages of the same dashboard doesn't show it; switching to another dashboard does |

## Support

If this is useful to you, you can [buy me a coffee](https://buymeacoffee.com/pejannl).

## License

MIT – see [LICENSE](LICENSE).
