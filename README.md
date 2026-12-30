# Hey Computer Duel

A 3D anime-style duel in the browser. Two rivals enter hand signs to reprogram each other, and raise the right firewall to stop it.

Play the computer at three levels, or two players on one keyboard or phone. Training teaches the signs. It needs a browser with WebGL 2.

## Run it

No build step. Serve the folder and open it:

    python3 -m http.server 8123

Two-device play only works where the page is hosted on claude.ai, so that button is hidden on GitHub Pages.

## Tests

    node tests/rules.test.js            # every program against every firewall
    node tests/balance.js levels 60     # computer v computer
    node tests/play.js                  # full matches in a browser (needs Playwright, and the folder served on 8123)
