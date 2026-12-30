# Hey Computer Duel

A 3D anime-style duel in the browser. Two rivals enter hand signs to reprogram each other, and raise the right firewall to stop it.

Play the computer at three levels, or two players on one keyboard or phone. Training teaches the signs. It needs a browser with WebGL 2.

## Run it

No build step. Serve the folder and open it:

    python3 -m http.server 8123

## Two devices

One player opens a duel and shares a five-character code or link. The browsers then connect directly (WebRTC) using [PeerJS](https://peerjs.com), whose free server introduces them. Each device can see the other's IP address. If a direct link isn't possible, PeerJS's relay may carry the match. `rtc.js` holds the connection, and PeerJS is included in `vendor/` under its MIT licence. On claude.ai the game uses the page's own live room instead.

## Tests

    node tests/rules.test.js            # every program against every firewall
    node tests/balance.js levels 60     # computer v computer
    node tests/play.js                  # full matches in a browser (needs Playwright, and the folder served on 8123)
    node tests/online.js                # two browsers over a real direct link (also needs `peer` from npm)
