/* Nest Hub Display Card — pages to cast to a Google Nest Hub (1024 x 600) with Home Assistant Cast.
 * https://github.com/pejannl/HA-Nest-Hub-Dashboard
 * Config:
 *   mode: clock   → large dim 24-hour clock with the date below it.
 *   mode: music   → now playing on 'entity' over a blurred, darkened copy of the cover:
 *                   cover, title, artist · album, source, progress bar with elapsed / total time,
 *                   shuffle / back / play-pause / next / repeat, mute button and volume slider.
 *                   Shuffle and repeat only show when the player supports them.
 *   entity: media player (music mode)
 *   name:   room name shown above the song (music mode, optional)
 * Time and date use Home Assistant's own time zone.
 * Cover pictures prefer entity_picture_local (served by Home Assistant itself) and are loaded
 * through hass.hassUrl(), because a cast page does not run on the Home Assistant address itself.
 */
const DDC_VERSION = '1.0.1';

const DDC_STYLES = `
:host{
  --bg:#0a0d12; --card:#12161d; --card2:#171c25; --border:#20262f;
  --text:#eef1f6; --dim:#8d97a6; --faint:#5c6572;
  --amber:#eba33d; --amber-glow:rgba(235,163,61,0.14);
  --blue:#4c8ff0; --blue-glow:rgba(76,143,240,0.14);
  display:block; font-family:-apple-system,'Helvetica Neue',Arial,sans-serif; color:var(--text);
  box-sizing:border-box; background:var(--bg);
  height:100vh; height:100dvh; overflow:hidden; position:relative;
}
*{box-sizing:border-box;}
.tapable{cursor:pointer; touch-action:manipulation; -webkit-tap-highlight-color:transparent; user-select:none; -webkit-user-select:none;}

/* clock */
.clock{height:100%; display:flex; flex-direction:column; align-items:center; justify-content:center; gap:6px;}
.c-time{font-size:min(34vw, 62vh); font-weight:300; line-height:1; color:var(--faint); font-variant-numeric:tabular-nums; letter-spacing:-.02em;}
.c-date{font-size:min(4vw, 7vh); font-weight:600; color:#3a414c; letter-spacing:.04em;}

/* music */
.bg{position:absolute; inset:-60px; background-size:cover; background-position:center; filter:blur(48px) saturate(1.3); opacity:0; transition:opacity .6s;}
.bg.on{opacity:.35;}
.shade{position:absolute; inset:0; background:linear-gradient(90deg, rgba(10,13,18,.55), rgba(10,13,18,.85));}
.music{position:relative; height:100%; display:flex; gap:22px; padding:22px;}
.np-art{flex:0 0 auto; height:100%; aspect-ratio:1/1; max-width:55%; position:relative; border-radius:16px; overflow:hidden; background:var(--card2); border:1px solid var(--border); box-shadow:0 12px 40px rgba(0,0,0,.5);}
.np-art img{position:absolute; top:0; left:0; width:100%; height:100%; object-fit:cover; display:block;}
.np-art .ph{position:absolute; inset:0; display:flex; align-items:center; justify-content:center; color:var(--faint);}
.np-art .ph ha-icon{--mdc-icon-size:96px;}
.side{flex:1 1 0; min-width:0; display:flex; flex-direction:column; gap:12px;}
.np-head{font-size:13px; font-weight:700; letter-spacing:.08em; text-transform:uppercase; color:var(--faint); display:flex; justify-content:space-between; gap:10px;}
.np-head .t{font-variant-numeric:tabular-nums; color:var(--dim);}
.np-info{flex:1 1 0; min-height:0; display:flex; flex-direction:column; justify-content:center; gap:10px;}
.np-state{align-self:flex-start; font-size:12px; font-weight:700; letter-spacing:.08em; text-transform:uppercase; padding:5px 10px; border-radius:8px; color:var(--amber); background:var(--amber-glow); border:1px solid rgba(235,163,61,.35);}
.np-state.hide{display:none;}
.np-title{font-size:30px; font-weight:700; line-height:1.2; overflow:hidden; display:-webkit-box; -webkit-line-clamp:3; -webkit-box-orient:vertical;}
.np-sub{font-size:18px; color:var(--dim); line-height:1.3; overflow:hidden; display:-webkit-box; -webkit-line-clamp:2; -webkit-box-orient:vertical; min-height:22px;}
.np-src{font-size:13px; font-weight:600; color:var(--faint); display:flex; align-items:center; gap:6px; min-height:18px;}
.np-src ha-icon{--mdc-icon-size:16px;}
.prog{flex-shrink:0; display:flex; flex-direction:column; gap:6px;}
.bar{height:6px; border-radius:3px; background:rgba(255,255,255,.08); overflow:hidden;}
.bar .fill{height:100%; width:0; background:var(--blue); border-radius:3px;}
.times{display:flex; justify-content:space-between; font-size:13px; font-weight:600; color:var(--dim); font-variant-numeric:tabular-nums;}
.prog.hide{visibility:hidden;}
.ctrls{display:flex; flex-shrink:0;}
.cbtn{flex:1 1 0; min-width:0; height:80px; margin-left:8px; border-radius:16px; background:var(--card2); border:1px solid var(--border); display:flex; align-items:center; justify-content:center; color:var(--text);}
.cbtn:first-child{margin-left:0;}
.cbtn.main{flex:1.4 1 0; background:var(--blue-glow); border-color:rgba(76,143,240,.4); color:var(--blue);}
.cbtn.small{flex:.8 1 0; color:var(--faint);}
.cbtn.small.on{color:var(--amber); border-color:rgba(235,163,61,.45); background:var(--amber-glow);}
.cbtn.hide{display:none;}
.cbtn ha-icon{--mdc-icon-size:38px;}
.cbtn.small ha-icon{--mdc-icon-size:28px;}
.cbtn:active{transform:scale(.94);}
.vol{display:flex; align-items:center; gap:10px; flex-shrink:0; min-height:64px;}
.mbtn{width:52px; height:52px; flex-shrink:0; border-radius:14px; display:flex; align-items:center; justify-content:center; color:var(--dim); background:var(--card2); border:1px solid var(--border);}
.mbtn.on{color:var(--amber); border-color:rgba(235,163,61,.45); background:var(--amber-glow);}
.mbtn ha-icon{--mdc-icon-size:26px;}
.vol input{flex:1; min-width:0; height:64px; margin:0; background:transparent; -webkit-appearance:none; appearance:none;}
.vol input::-webkit-slider-runnable-track{height:10px; border-radius:5px; background:var(--card2); border:1px solid var(--border);}
.vol input::-webkit-slider-thumb{-webkit-appearance:none; width:44px; height:44px; margin-top:-18px; border-radius:50%; background:var(--blue); border:none;}
.vol input::-moz-range-track{height:10px; border-radius:5px; background:var(--card2);}
.vol input::-moz-range-thumb{width:44px; height:44px; border-radius:50%; background:var(--blue); border:none;}
.vol .vv{font-size:15px; font-weight:700; color:var(--dim); min-width:46px; text-align:right; font-variant-numeric:tabular-nums;}
`;

// media_player supported_features bits
const MP_SHUFFLE = 32768, MP_REPEAT = 262144;

class NestHubDisplayCard extends HTMLElement {
  setConfig(config) {
    if (!config || !['clock', 'music'].includes(config.mode)) throw new Error("mode must be 'clock' or 'music'");
    if (config.mode === 'music' && !config.entity) throw new Error('entity is required for music mode');
    this.config = config;
    this._built = false;
    if (this._root) this._root.innerHTML = '';
  }

  set hass(hass) {
    this._hass = hass;
    if (!this._built) this._build();
    if (this.config.mode === 'music') this._update();
  }

  getCardSize() { return 12; }

  connectedCallback() { if (this._built && !this._timer) this._startTimer(); }
  disconnectedCallback() { clearInterval(this._timer); this._timer = null; }

  _startTimer() {
    clearInterval(this._timer);
    // music: every second for the progress bar; clock: every 10 seconds
    this._timer = setInterval(() => this._tick(), this.config.mode === 'music' ? 1000 : 10000);
    this._tick();
  }

  _el(tag, cls, text) { const e = document.createElement(tag); if (cls) e.className = cls; if (text !== undefined) e.textContent = text; return e; }
  _icon(name) { const i = document.createElement('ha-icon'); i.setAttribute('icon', name); return i; }
  _id(id) { return this._root.getElementById(id); }

  _build() {
    if (!this._root) this._root = this.attachShadow({mode: 'open'});
    const root = this._root;
    root.innerHTML = '';
    const st = document.createElement('style'); st.textContent = DDC_STYLES; root.appendChild(st);

    if (this.config.mode === 'clock') {
      const c = this._el('div', 'clock');
      c.appendChild(this._el('div', 'c-time', '--:--')).id = 'cTime';
      c.appendChild(this._el('div', 'c-date', '')).id = 'cDate';
      root.appendChild(c);
    } else {
      root.appendChild(this._el('div', 'bg')).id = 'bg';
      root.appendChild(this._el('div', 'shade'));
      const m = this._el('div', 'music');
      m.appendChild(this._el('div', 'np-art')).id = 'npArt';
      const side = this._el('div', 'side');

      const head = this._el('div', 'np-head');
      head.appendChild(this._el('span', '', 'Now playing' + (this.config.name ? ' \u00b7 ' + this.config.name : '')));
      head.appendChild(this._el('span', 't', '')).id = 'hTime';
      side.appendChild(head);

      const info = this._el('div', 'np-info');
      info.appendChild(this._el('div', 'np-state hide', 'Paused')).id = 'npState';
      info.appendChild(this._el('div', 'np-title', '--')).id = 'npTitle';
      info.appendChild(this._el('div', 'np-sub', '')).id = 'npSub';
      info.appendChild(this._el('div', 'np-src', '')).id = 'npSrc';
      side.appendChild(info);

      const prog = this._el('div', 'prog hide'); prog.id = 'prog';
      const bar = this._el('div', 'bar'); bar.appendChild(this._el('div', 'fill')).id = 'fill';
      prog.appendChild(bar);
      const times = this._el('div', 'times');
      times.appendChild(this._el('span', '', '0:00')).id = 'tPos';
      times.appendChild(this._el('span', '', '0:00')).id = 'tDur';
      prog.appendChild(times);
      side.appendChild(prog);

      const ctrls = this._el('div', 'ctrls');
      const mk = (id, icon, cls, onTap) => {
        const b = this._el('div', 'cbtn tapable' + (cls ? ' ' + cls : '')); b.id = id;
        const ic = this._icon(icon); b.appendChild(ic);
        b.addEventListener('click', onTap);
        ctrls.appendChild(b); return ic;
      };
      mk('cShuf', 'mdi:shuffle-variant', 'small', () => this._toggleShuffle());
      mk('cPrev', 'mdi:skip-previous', '', () => this._mp('media_previous_track'));
      this._playIcon = mk('cPlay', 'mdi:play', 'main', () => this._mp('media_play_pause'));
      mk('cNext', 'mdi:skip-next', '', () => this._mp('media_next_track'));
      this._repIcon = mk('cRep', 'mdi:repeat', 'small', () => this._cycleRepeat());
      side.appendChild(ctrls);

      const vol = this._el('div', 'vol');
      const mb = this._el('div', 'mbtn tapable'); mb.id = 'mute';
      this._muteIcon = this._icon('mdi:volume-high'); mb.appendChild(this._muteIcon);
      mb.addEventListener('click', () => this._toggleMute());
      vol.appendChild(mb);
      const inp = document.createElement('input');
      inp.type = 'range'; inp.min = '0'; inp.max = '100'; inp.step = '1'; inp.id = 'vol';
      vol.appendChild(inp);
      vol.appendChild(this._el('span', 'vv', '--')).id = 'volV';
      side.appendChild(vol);

      m.appendChild(side);
      root.appendChild(m);

      inp.addEventListener('input', () => { this._dragging = true; this._id('volV').textContent = inp.value + '%'; });
      inp.addEventListener('change', () => {
        this._dragging = false;
        this._call('volume_set', {volume_level: Number(inp.value) / 100});
      });
    }
    this._built = true;
    this._startTimer();
  }

  _call(service, data) { this._hass.callService('media_player', service, data || {}, {entity_id: this.config.entity}); }
  _mp(service) { this._call(service); }
  _attrs() { const so = this._hass && this._hass.states[this.config.entity]; return so ? so.attributes : {}; }
  _toggleShuffle() { this._call('shuffle_set', {shuffle: !this._attrs().shuffle}); }
  _cycleRepeat() {
    const next = {off: 'all', all: 'one', one: 'off'}[this._attrs().repeat || 'off'] || 'off';
    this._call('repeat_set', {repeat: next});
  }
  _toggleMute() { this._call('volume_mute', {is_volume_muted: !this._attrs().is_volume_muted}); }

  _url(path) {
    if (!path) return null;
    if (/^https?:\/\//.test(path)) return path;
    return (this._hass && typeof this._hass.hassUrl === 'function') ? this._hass.hassUrl(path) : path;
  }

  _source(a) {
    const id = String(a.media_content_id || '');
    const m = id.match(/^([a-z_]+)(?:--[^:]*)?:\/\//i);
    const names = {spotify: 'Spotify', tidal: 'Tidal', deezer: 'Deezer', ytmusic: 'YouTube Music', youtube: 'YouTube',
      apple_music: 'Apple Music', qobuz: 'Qobuz', soundcloud: 'SoundCloud', tunein: 'TuneIn', radiobrowser: 'Radio',
      library: 'Library', filesystem_local: 'Local files', plex: 'Plex', jellyfin: 'Jellyfin', subsonic: 'Subsonic'};
    if (m && names[m[1].toLowerCase()]) return names[m[1].toLowerCase()];
    if (a.app_name && a.app_name !== 'Music Assistant') return a.app_name;
    return '';
  }

  _fmt(sec) {
    sec = Math.max(0, Math.floor(sec || 0));
    const h = Math.floor(sec / 3600), m = Math.floor((sec % 3600) / 60), s = sec % 60;
    return (h ? h + ':' + String(m).padStart(2, '0') : m) + ':' + String(s).padStart(2, '0');
  }

  _update() {
    const r = this._root; if (!r || !this._hass) return;
    const so = this._hass.states[this.config.entity];
    const a = so ? so.attributes : {};
    const state = so ? so.state : 'unavailable';
    const playing = state === 'playing';
    const feat = Number(a.supported_features || 0);

    this._id('npTitle').textContent = (so && (a.media_title || '').trim()) || (state === 'unavailable' ? 'Unavailable' : 'Nothing playing');
    this._id('npSub').textContent = [a.media_artist, (a.media_album_name || '').trim()].filter(Boolean).join(' \u00b7 ');
    this._id('npState').classList.toggle('hide', state !== 'paused');

    const src = this._source(a);
    const srcEl = this._id('npSrc');
    if (src !== this._lastSrc) {
      this._lastSrc = src;
      srcEl.innerHTML = '';
      if (src) { srcEl.appendChild(this._icon('mdi:music-circle-outline')); srcEl.appendChild(this._el('span', '', src)); }
    }

    const pic = this._url(a.entity_picture_local || a.entity_picture || null);
    if (pic !== this._lastPic) {
      this._lastPic = pic;
      const box = this._id('npArt');
      box.innerHTML = '';
      if (pic) { const im = document.createElement('img'); im.src = pic; box.appendChild(im); }
      else { const ph = this._el('div', 'ph'); ph.appendChild(this._icon('mdi:music')); box.appendChild(ph); }
      const bg = this._id('bg');
      bg.style.backgroundImage = pic ? `url("${pic}")` : 'none';
      bg.classList.toggle('on', !!pic);
    }

    this._playIcon.setAttribute('icon', playing ? 'mdi:pause' : 'mdi:play');

    const shuf = this._id('cShuf');
    shuf.classList.toggle('hide', !(feat & MP_SHUFFLE));
    shuf.classList.toggle('on', !!a.shuffle);
    const rep = this._id('cRep');
    rep.classList.toggle('hide', !(feat & MP_REPEAT));
    rep.classList.toggle('on', !!a.repeat && a.repeat !== 'off');
    this._repIcon.setAttribute('icon', a.repeat === 'one' ? 'mdi:repeat-once' : (a.repeat === 'all' ? 'mdi:repeat' : 'mdi:repeat-off'));

    const muted = !!a.is_volume_muted;
    this._id('mute').classList.toggle('on', muted);
    this._muteIcon.setAttribute('icon', muted ? 'mdi:volume-off' : 'mdi:volume-high');
    if (!this._dragging) {
      const v = a.volume_level !== undefined ? Math.round(a.volume_level * 100) : null;
      this._id('vol').value = v === null ? 0 : v;
      this._id('volV').textContent = v === null ? '--' : v + '%';
    }

    // progress: remember the last reported position and let _tick() run the clock
    this._pos = {
      playing,
      dur: Number(a.media_duration || 0),
      pos: Number(a.media_position || 0),
      at: a.media_position_updated_at ? Date.parse(a.media_position_updated_at) : Date.now(),
    };
    this._tickProgress();
  }

  _tickProgress() {
    const p = this._pos; if (!p || !this._root) return;
    const prog = this._id('prog'); if (!prog) return;
    const show = p.dur > 0;
    prog.classList.toggle('hide', !show);
    if (!show) return;
    const pos = Math.min(p.dur, p.pos + (p.playing ? (Date.now() - p.at) / 1000 : 0));
    this._id('fill').style.width = (pos / p.dur * 100).toFixed(2) + '%';
    this._id('tPos').textContent = this._fmt(pos);
    this._id('tDur').textContent = this._fmt(p.dur);
  }

  _tick() {
    const r = this._root; if (!r) return;
    const now = new Date();
    const zone = this._hass && this._hass.config && this._hass.config.time_zone;
    const tz = zone ? {timeZone: zone} : {};
    const time = now.toLocaleTimeString('en-GB', {hour: '2-digit', minute: '2-digit', hour12: false, ...tz});
    if (this.config.mode === 'clock') {
      const ct = r.getElementById('cTime'), cd = r.getElementById('cDate');
      if (ct) ct.textContent = time;
      if (cd) cd.textContent = now.toLocaleDateString('en-GB', {weekday: 'long', day: 'numeric', month: 'long', ...tz});
    } else {
      const ht = r.getElementById('hTime');
      if (ht) ht.textContent = time;
      this._tickProgress();
    }
  }
}
if (!customElements.get('nest-hub-display-card')) {
  customElements.define('nest-hub-display-card', NestHubDisplayCard);
  window.customCards = window.customCards || [];
  window.customCards.push({type: 'nest-hub-display-card', name: 'Nest Hub Display Card', description: 'Dim 24-hour clock or now playing, for casting to a Nest Hub'});
}
console.info('nest-hub-display-card', DDC_VERSION);
