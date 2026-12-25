+++
authors = ["Shengtuo Hu"]
title = "HTTP/3, Illustrated"
description = "What HTTP/3 and QUIC add on top of HTTP/2, in animated figures: head-of-line blocking at the transport layer, streams in QUIC, the combined handshake, connection IDs and QPACK."
date = 2026-12-24T12:00:00-08:00
[taxonomies]
tags = ["HTTP/3", "QUIC", "Networking"]
[extra]
styles = ["css/http3.css"]
scripts = ["js/http3.js"]
+++

This post assumes you know HTTP/2: streams, frames, HPACK. It covers what HTTP/3 and QUIC add,
and the one problem behind most of it: **head-of-line (HOL) blocking**. HTTP/2 and HTTP/3 both
attack it, but at different layers. The figures are animated; each has Play and a scrubber, and
they hold still if your system asks for reduced motion.

New in HTTP/3 and QUIC, in the order this post covers them:

- [**Streams in the transport.**](#streams-and-flow-control) QUIC, not HTTP, multiplexes, so a
  lost packet blocks only its own stream.
- [**Fresh packet numbers.**](#loss-recovery-with-fresh-packet-numbers) A retransmission travels in
  a new packet with a new number.
- [**One handshake for transport and TLS 1.3**](#one-handshake-for-transport-and-tls), and
  [**0-RTT**](#0-rtt-why-and-how) for returning clients.
- [**Connection IDs.**](#connection-ids-and-migration) A connection survives a change of address.
- [**Thinner HTTP frames**](#frames-and-streams) without stream IDs or flags, and unidirectional
  streams for control data.
- [**QPACK**](#qpack-replaces-hpack), which replaces HPACK so that headers can arrive out of order.

## HTTP/2 and HTTP/3 side by side

The differences at a glance. The sections after the table explain the new rows.

| Feature | HTTP/2 | HTTP/3 |
| --- | --- | --- |
| Transport | TCP | QUIC over UDP |
| HOL blocking | In TCP: one lost packet stops every stream | Only streams with data in the lost packet wait |
| Setup before the first request | TCP, then TLS 1.3: 2 round trips | 1 round trip, or 0 for a returning client |
| Encryption | Optional in the standard, required by browsers | Always on, TLS 1.3 or later. Most transport details are hidden too |
| Flow control | HTTP's WINDOW_UPDATE frames | QUIC, per stream and per connection |
| Header compression | HPACK | QPACK |
| Cancel one request | RST_STREAM frame | QUIC's RESET_STREAM and STOP_SENDING |
| Priorities | Dependency tree, now deprecated | Simple urgency and incremental signals (RFC 9218), also usable in HTTP/2 |
| Server push | Defined, dropped by Chrome and Firefox | Defined, rarely implemented |
| Connection identity | Addresses and ports | Connection IDs, so it survives a change of network |

## Head-of-line blocking moved down a layer

HTTP/1.1 has HOL blocking at the HTTP layer: a connection returns one response at a time, so a slow
response holds up the ones behind it. HTTP/2 removed that with streams, but put them all inside
one TCP connection. TCP delivers one ordered byte stream, so one lost packet holds up every stream
until it is retransmitted. That is HOL blocking at the transport layer, and on lossy links it can
make HTTP/2 slower than HTTP/1.1 with six connections.

Each version fixed one queue and exposed the next:

<div class="h3-evo">
<div><figure class="f-figure h3-fig" id="h3-e1"><svg role="img" aria-label="HTTP/1.1: each connection carries one response at a time"></svg></figure><p><strong>HTTP/1.1</strong> · 1997</p><p>HOL blocking in HTTP. Browsers open about six connections per site to get around it.</p></div>
<div><figure class="f-figure h3-fig" id="h3-e2"><svg role="img" aria-label="HTTP/2: one connection carries interleaved responses in a single ordered line"></svg></figure><p><strong>HTTP/2</strong> · 2015</p><p>Streams fix HOL blocking in HTTP. TCP still delivers one ordered line, so one gap stops them all.</p></div>
<div><figure class="f-figure h3-fig" id="h3-e3"><svg role="img" aria-label="HTTP/3: one connection carries independent streams side by side"></svg></figure><p><strong>HTTP/3</strong> · 2022, on QUIC from 2021</p><p>Streams move into the transport. A loss delays only its own stream; all streams still share one congestion limit.</p></div>
</div>

HTTP/3 fixes it where it happens. QUIC knows about streams and orders bytes within each stream, not
across the connection. The figure races the two: lose a packet and watch which files have to
wait.

<figure class="f-figure h3-fig" id="h3-race">
<svg role="img" aria-label="Twelve packets from three files cross the network. After a loss, HTTP/2 over TCP holds every later packet. HTTP/3 over QUIC holds only later packets of the same file."></svg>
<div class="h3-ctl"><div class="f-segmented" role="radiogroup" aria-label="Packet loss"><label><input type="radio" name="h3-loss" value="none">No loss</label><label><input type="radio" name="h3-loss" value="one" checked>Lose packet 4</label><label><input type="radio" name="h3-loss" value="two">Lose 2 and 7</label></div></div>
<figcaption>Dashed squares have arrived but cannot be used yet. Simplified: each packet carries data for one file, and times are not to scale.</figcaption>
</figure>

## QUIC: what the transport does now

TCP is built into operating systems and inspected by network equipment, so changing it takes many
years. QUIC runs over UDP instead, usually inside the application, and can be updated like one.
Scrub the figure to see each job change layer: HTTP gives up streams and flow control, and QUIC
takes them over, along with encryption and reliable delivery.

<figure class="f-figure h3-fig" id="h3-layers">
<svg role="img" aria-label="Protocol layers morphing from HTTP/2 over TLS over TCP to HTTP/3 over QUIC over UDP, with each job moving to its new layer"></svg>
</figure>

### Streams and flow control

A QUIC stream ID is a number whose two lowest bits say who opened the stream and whether it is
bidirectional or unidirectional. Client-opened bidirectional streams are 0, 4, 8 and so on. Flow
control has two levels, per stream and per connection (`MAX_STREAM_DATA` and `MAX_DATA`), and each
side also limits how many streams the other may open (`MAX_STREAMS`). In HTTP/2 all of this was
HTTP's job; in HTTP/3 it is QUIC's.

### Loss recovery with fresh packet numbers

TCP retransmits lost bytes with the same sequence numbers, so when an acknowledgment arrives, the
sender cannot tell whether it acknowledges the original or the copy. QUIC never reuses a packet
number: lost data goes into a new packet with a new number. Round-trip measurements stay accurate,
and acknowledgments can list many received ranges at once.

### One handshake for transport and TLS

TCP and TLS introduce themselves one after the other. QUIC does both at once, because TLS 1.3 is
part of its handshake. The further away the server is, the more that saves.

<figure class="f-figure h3-fig" id="h3-shake">
<svg role="img" aria-label="Handshake timelines. The first request leaves after two round trips with TCP and TLS 1.3, one with QUIC, and none with QUIC 0-RTT."></svg>
<div class="h3-ctl"><label for="h3-rtt">Round trip: <b id="h3-rttv">80 ms</b></label><input type="range" id="h3-rtt" min="10" max="300" step="10" value="80"></div>
<figcaption>Thin lines are setup, thick lines are the request and response. The round-trip counts are exact; the rest of the timing is illustrative. TLS 1.2 needs one more round trip than TLS 1.3. TCP can also save time with TCP Fast Open and TLS early data, but neither is widely relied on.</figcaption>
</figure>

Encryption is not optional, and it covers more than TLS over TCP does: after the handshake, only a
few header fields stay readable, and even packet numbers are hidden. The third row, 0-RTT, has its
own section next.

### 0-RTT: why and how

**Why.** Even with QUIC, a new connection costs one round trip before the request can leave. For a
small request over a long or mobile path, that round trip can be most of the wait. A client that
has talked to the server before already shares a secret with it, so it can encrypt its request
before the handshake finishes and send it with its first packet.

**How.** It takes two visits:

1. **The first visit ends with a ticket.** After the handshake, the server sends a TLS 1.3 session
   ticket, which says whether 0-RTT is allowed. The client keeps the ticket, a secret derived from
   the connection, and the server's transport parameters, such as its flow control limits.
2. **The next visit starts with the request.** The client's first packet carries its TLS hello,
   which presents the ticket. In the same flight, it sends 0-RTT packets with the request, encrypted
   with keys derived from the stored secret. The client stays within the remembered limits.
3. **The server accepts or rejects it.** If it accepts, it reads the request at once and can send
   the response right behind its handshake reply, one round trip after the client started. If it
   rejects, for example because the ticket expired, it discards the 0-RTT packets. The handshake
   continues, and the client sends the request again. That costs the round trip that 0-RTT tried to
   save, but nothing breaks.

<figure class="f-figure h3-fig" id="h3-zero">
<svg role="img" aria-label="Three timelines. On the first visit the server also sends a ticket. On the next visit the request leaves with the hello and the response arrives after one round trip. If the server rejects 0-RTT, it drops the early request and the client sends it again, so the response arrives after two round trips."></svg>
<figcaption>The dotted green arrow is the ticket. The round-trip counts are exact; the rest of the timing is illustrative.</figcaption>
</figure>

**What it gives up.** 0-RTT data is encrypted before the server has contributed anything fresh to
the keys. That causes the first two costs; the third comes from the ticket itself.

- **Replay.** An attacker who copies the first flight can send it again, possibly to another
  server that accepts the same ticket. Servers should accept only requests that are safe to repeat,
  such as a `GET` without side effects. Single-use tickets and replay caches reduce the risk, but
  are hard to run across many servers. A proxy that forwards early data marks it with the
  `Early-Data: 1` header, and the origin can answer `425 Too Early` to make the client wait for the
  full handshake (RFC 8470).
- **No forward secrecy for the early data.** Its keys come from the ticket, so if the server's
  ticket key leaks later, recorded 0-RTT data can be decrypted. Data after the handshake uses fresh
  keys as usual.
- **Linkability.** The ticket tells the server that this is the same client as before, so browsers
  limit how long they keep tickets and where they use them.

### Connection IDs and migration

TCP identifies a connection by the addresses and ports at both ends. Switch from Wi-Fi to mobile
data and your address changes, so the connection is dead. QUIC packets carry a connection ID, so
the server recognizes you at the new address.

<figure class="f-figure h3-fig" id="h3-walk">
<svg role="img" aria-label="A phone moves from home Wi-Fi to a mobile network during a download. The HTTP/2 download stalls and reconnects. The HTTP/3 download continues."></svg>
<figcaption>Before trusting the new address, the server sends a random challenge that the phone must echo. Until then, it limits how much it sends there. The length of the stall is illustrative.</figcaption>
</figure>

The challenge and its echo are the `PATH_CHALLENGE` and `PATH_RESPONSE` frames. Until an address is
validated, a server may send it at most three times what it received from it, so it cannot be used
to flood someone else's address. Each side also hands the other spare connection IDs, and a client
switches to a new one when it moves, so an observer cannot link the old path to the new one.

## HTTP/3: a thinner HTTP on top

With streams, flow control and encryption in QUIC, HTTP/3 keeps HTTP/2's semantics and drops the
parts that QUIC now does. Two things change in the protocol itself: the frames and the header
compression.

### Frames and streams

Each request and its response get their own bidirectional QUIC stream. Unidirectional streams carry
the housekeeping: a control stream for `SETTINGS` and `GOAWAY`, and two QPACK streams. They must
stay open for as long as the connection does.

<figure class="f-figure h3-fig" id="h3-tracks">
<svg role="img" aria-label="Five streams in one HTTP/3 connection: control, QPACK encoder, QPACK decoder and two requests"></svg>
<figcaption>One direction shown. Each side opens its own control stream, plus QPACK streams if it needs them.</figcaption>
</figure>

An HTTP/2 frame must say which stream it belongs to. In HTTP/3, QUIC already knows, so the stream
ID goes. The flags go too: a request ends when its stream ends. Type and length are variable-length
integers, so most frame headers are small.

<p><strong>HTTP/2 frame header, 9 bytes</strong></p>
<div class="h3-bytes"><span style="grid-column: span 3">Length</span><span>Type</span><span class="gone">Flags</span><span class="gone" style="grid-column: span 4">Stream ID</span></div>
<p><strong>HTTP/3 frame header, often 2 to 5 bytes</strong></p>
<div class="h3-bytes"><span>Type</span><span style="grid-column: span 2">Length</span><span class="move" style="grid-column: span 6">Stream and end mark are handled by QUIC</span></div>

### QPACK replaces HPACK

HPACK keeps a table that both sides update with every header block, so blocks must be read in exact
order: on QUIC, that would bring HOL blocking back. QPACK sends table updates on its own encoder
stream, and each request says which updates it needs. Common headers still become one byte:

<div class="h3-hx"><span>:method: GET</span><i style="--w: 5rem"></i><b>D1</b><span>:scheme: https</span><i style="--w: 6rem"></i><b>D7</b><span>:path: /</span><i style="--w: 3.5rem"></i><b>C1</b><span>user-agent: Mozilla/5.0 …</span><i style="--w: 8rem"></i><b>80</b></div>

The first three come from a built-in table of 99 entries. The last points to an entry added earlier
in this connection, so a long header is sent in full only once.

<figure class="f-figure h3-fig" id="h3-qp">
<svg role="img" aria-label="A lost QPACK table update makes request B wait, while request A, which does not need it, is decoded at once"></svg>
<figcaption>Request A uses only built-in entries, so it's read at once. Request B needs the lost update and waits. The receiver sets how many streams may wait like this, and zero is allowed.</figcaption>
</figure>

So QPACK keeps a little HOL blocking, but the receiver bounds it, and an encoder that only uses
acknowledged entries avoids it.

## Deploying HTTP/3

### Finding HTTP/3

Usually the first visit uses HTTP/2. The server advertises HTTP/3 with an `Alt-Svc: h3=":443"`
header, or in a DNS HTTPS record, and the browser switches. If UDP is blocked, it falls back.

### Who implements it

QUIC lives in user space, so most large projects ship their own stack instead of waiting for the
operating system. The main open-source libraries:

| Library | Language | HTTP/3 | Main users |
| --- | --- | --- | --- |
| [QUICHE](https://github.com/google/quiche) (Google) | C++ | Yes | Chrome, Envoy |
| [quiche](https://github.com/cloudflare/quiche) (Cloudflare) | Rust | Yes | Cloudflare's network |
| [MsQuic](https://github.com/microsoft/msquic) (Microsoft) | C | Separate | Windows, .NET |
| [Neqo](https://github.com/mozilla/neqo) (Mozilla) | Rust | Yes | Firefox |
| [ngtcp2](https://github.com/ngtcp2/ngtcp2) and [nghttp3](https://github.com/ngtcp2/nghttp3) | C | Yes | curl |
| [quic-go](https://github.com/quic-go/quic-go) | Go | Yes | Caddy |
| [Quinn](https://github.com/quinn-rs/quinn) and [h3](https://github.com/hyperium/h3) | Rust | Yes | Rust services |
| [LSQUIC](https://github.com/litespeedtech/lsquic) (LiteSpeed) | C | Yes | LiteSpeed Web Server |
| [mvfst](https://github.com/facebook/mvfst) (Meta) | C++ | Separate | Meta's apps and servers |
| [quicly](https://github.com/h2o/quicly) | C | In H2O | H2O |
| [s2n-quic](https://github.com/aws/s2n-quic) (AWS) | Rust | No | AWS services |
| [aioquic](https://github.com/aiortc/aioquic) | Python | Yes | Tests and tools |

Some projects build their own instead: nginx and HAProxy have built-in QUIC stacks, Safari uses
Apple's Network framework, and OpenSSL has its own QUIC implementation too. They all test against
each other in the [QUIC Interop Runner](https://interop.seemann.io/).

### Costs

What HTTP/3 costs, and where it doesn't help:

- **Clean networks gain less.** With low latency and little loss, HTTP/2 and HTTP/3 feel much the
  same. The gains show on mobile, long-distance and lossy links.
- **More processor work.** Operating systems and network cards have had decades of TCP tuning.
  QUIC encrypts each packet separately, and often handles it outside the kernel.
- **Two versions to run.** Because some networks block UDP, sites keep HTTP/2 as the fallback.
- **Harder to observe.** Encrypted transport details protect users, but network operators see less.
  Debugging relies on logs from the endpoints, such as qlog.

## Security

TCP's hard parts were settled over decades. HTTP/3 stacks rebuild them in application code, and
each new concept above brings its own risk. The examples are publicly disclosed and fixed:

- **Before the handshake finishes**, servers parse packets from strangers. In 2026 HAProxy fixed a
  [token-length underflow](https://www.haproxy.com/blog/cves-2026-quic-denial-of-service)
  (CVE-2026-26081) that could crash it.
- **Small input, large memory.** One-byte QPACK references can expand into a lot of data, so limits
  must count the expanded size. Cloudflare's quiche fixed
  [CVE-2026-12523](https://github.com/cloudflare/quiche/security/advisories) in this area.
- **Moving between addresses.** Code that trusts a new address too early can be fooled. nginx fixed
  [CVE-2026-40460](https://nginx.org/en/security_advisories.html), an address-spoofing bug.
- **Translating to HTTP/1.1.** Many proxies speak HTTP/3 to clients and HTTP/1.1 to servers. HTTP/3
  ends a body when the stream ends; HTTP/1.1 needs a length or chunk markers. If the two sides
  disagree on where a body ends, one request can hide inside another.

## What comes next

- **Multipath QUIC** ([RFC 10069](https://www.rfc-editor.org/info/rfc10069/), November 2026) lets
  one connection use Wi-Fi and mobile data together, rather than switching.
- **QUIC datagrams** (RFC 9221) skip retransmission, which suits live audio, video and games, where
  late data is useless.
- **WebTransport** gives web pages streams and datagrams over HTTP/3, where WebSocket offers one
  ordered line. It is
  [still a draft](https://datatracker.ietf.org/doc/draft-ietf-webtrans-http3/), in its working
  group's last call as of December 2026.
- **MASQUE** carries UDP (RFC 9298) and IP (RFC 9484) traffic inside HTTP/3, for VPNs and privacy
  relays.

## Sources

Protocol facts follow [RFC 9114](https://www.rfc-editor.org/rfc/rfc9114) (HTTP/3),
[RFC 9000](https://www.rfc-editor.org/rfc/rfc9000) (QUIC),
[RFC 9001](https://www.rfc-editor.org/rfc/rfc9001) (QUIC and TLS),
[RFC 9002](https://www.rfc-editor.org/rfc/rfc9002) (QUIC loss detection),
[RFC 9204](https://www.rfc-editor.org/rfc/rfc9204) (QPACK),
[RFC 8446](https://www.rfc-editor.org/rfc/rfc8446) (TLS 1.3, including 0-RTT),
[RFC 8470](https://www.rfc-editor.org/rfc/rfc8470) (HTTP early data),
[RFC 9218](https://www.rfc-editor.org/rfc/rfc9218) (priorities) and
[RFC 9113](https://www.rfc-editor.org/rfc/rfc9113) (HTTP/2). The vulnerabilities, RFC 10069 and
the WebTransport status were checked against their sources on December 24, 2026. Animation
timings are illustrative, except the round-trip counts in the handshake figure.
