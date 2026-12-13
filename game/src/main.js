import { newGame, currentLake, currentPhase, rodOf, baitOf, boatOf, startCharge, releaseCast, pressHook, updateGame, chooseLake, unlockLake, cycleBait, buyItem, sellAll, nextDay, serializeGame, deserializeGame } from './engine.js';
import { BUTTONS, BEST_KEY, SAVE_KEY, shopTabRect, shopCardRect, inRect, lakeChipRect } from './config.js';
import { LAKES, RODS, BAITS, BOATS } from './data.js';
import { drawScene } from './render.js';
import { createInput } from './input.js';
import { createAudio } from './audio.js';
import { stageShot } from './shots.js';

if (typeof document !== 'undefined') {
  document.addEventListener('DOMContentLoaded', () => {
  try {
    const canvas = document.getElementById('game');
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let game = newGame(12345);
    game.screen = 'title';

    try {
      const savedBest = localStorage.getItem(BEST_KEY);
      if (savedBest) {
        // best weight tracking if needed
      }
    } catch (e) {}

    // Parse location.search 'shot' param
    let isShotMode = false;
    try {
      const params = new URLSearchParams(window.location.search);
      const shotName = params.get('shot');
      if (shotName) {
        isShotMode = true;
        game = newGame(7);
        stageShot(shotName, game);
        drawScene(ctx, game);
        window.__shotReady = true;
        return;
      }
    } catch (e) {}

    const input = createInput(canvas);
    const audio = createAudio();

    let lastTime = performance.now();
    let prevMode = game.mode;

    function gameLoop(now) {
      try {
        const dt = Math.min(0.05, (now - lastTime) / 1000);
        lastTime = now;

        const { clicks, keys, mouse, spaceHeld } = input.poll();
        game.mouse = mouse;
        const holding = mouse.down || spaceHeld;

        // Track mode sounds
        if (game.mode === 'bite' && prevMode !== 'bite') {
          audio.bite();
        } else if (game.mode === 'caught' && prevMode !== 'caught') {
          audio.caught();
        } else if (game.mode === 'escaped' && prevMode !== 'escaped') {
          audio.snap();
        }
        prevMode = game.mode;

        // Keys handling
        for (const k of keys) {
          audio.start();
          if (game.screen === 'title') {
            if (k === ' ' || k === 'Enter') {
              game = newGame(Date.now() % 100000);
              game.screen = 'lake';
              audio.click();
            }
          } else if (game.screen === 'lake') {
            if (k === ' ') {
              if (game.mode === 'ready') {
                startCharge(game);
                audio.cast();
              } else if (game.mode === 'bite' || game.mode === 'waiting') {
                pressHook(game);
                audio.bite();
              }
            } else if (k === 'b' || k === 'B') {
              game.screen = 'shop';
              audio.click();
            } else if (k === 'l' || k === 'L') {
              game.screen = 'log';
              audio.click();
            } else if (k === 's' || k === 'S') {
              sellAll(game);
              audio.coin();
            } else if (k === 'ArrowLeft') {
              chooseLake(game, -1);
              audio.splash();
            } else if (k === 'ArrowRight') {
              chooseLake(game, +1);
              audio.splash();
            } else if (k === 'Escape') {
              game.screen = 'lake';
              audio.click();
            }
          } else if (game.screen === 'shop') {
            if (k === 'Escape' || k === 'b' || k === 'B') {
              game.screen = 'lake';
              audio.click();
            } else if (k === 's' || k === 'S') {
              sellAll(game);
              audio.coin();
            }
          } else if (game.screen === 'log') {
            if (k === 'Escape' || k === 'l' || k === 'L') {
              game.screen = 'lake';
              audio.click();
            }
          } else if (game.screen === 'summary') {
            if (k === 'n' || k === 'N' || k === ' ' || k === 'Enter') {
              nextDay(game);
              audio.click();
            }
          }
        }

        // Space held release check for charging
        const wasCharging = game.mode === 'charging';
        if (wasCharging && !spaceHeld && !mouse.down) {
          // If we were charging via space/mouse release
          releaseCast(game);
          audio.splash();
        }

        // Mouse clicks dispatch
        for (const click of clicks) {
          audio.start();
          const { x, y, up } = click;

          if (game.screen === 'title') {
            if (inRect(x, y, BUTTONS.newGame)) {
              game = newGame(Date.now() % 100000);
              game.screen = 'lake';
              audio.click();
            } else if (inRect(x, y, BUTTONS.continueGame)) {
              try {
                const saved = localStorage.getItem(SAVE_KEY);
                const loaded = deserializeGame(saved);
                if (loaded) {
                  game = loaded;
                  game.screen = 'lake';
                  audio.click();
                } else {
                  game = newGame(Date.now() % 100000);
                  game.screen = 'lake';
                  audio.click();
                }
              } catch (e) {
                game = newGame(Date.now() % 100000);
                game.screen = 'lake';
                audio.click();
              }
            }
          } else if (game.screen === 'lake') {
            // Check button clicks
            if (inRect(x, y, BUTTONS.cast)) {
              if (!up) {
                if (game.mode === 'ready') {
                  startCharge(game);
                  audio.cast();
                } else if (game.mode === 'bite') {
                  pressHook(game);
                  audio.bite();
                } else if (game.mode === 'waiting') {
                  pressHook(game);
                }
              } else {
                if (game.mode === 'charging') {
                  releaseCast(game);
                  audio.splash();
                }
              }
            } else if (inRect(x, y, BUTTONS.bait) && !up) {
              cycleBait(game);
              audio.click();
            } else if (inRect(x, y, BUTTONS.lakePrev) && !up) {
              chooseLake(game, -1);
              audio.splash();
            } else if (inRect(x, y, BUTTONS.lakeNext) && !up) {
              chooseLake(game, +1);
              audio.splash();
            } else if (inRect(x, y, BUTTONS.shop) && !up) {
              game.screen = 'shop';
              audio.click();
            } else if (inRect(x, y, BUTTONS.log) && !up) {
              game.screen = 'log';
              audio.click();
            } else if (inRect(x, y, lakeChipRect()) && !up) {
              // Click lake chip to unlock or cycle
              const lake = currentLake(game);
              unlockLake(game, (game.lakeIdx + 1) % LAKES.length);
              audio.click();
            }
          } else if (game.screen === 'shop') {
            if (inRect(x, y, BUTTONS.close) && !up) {
              game.screen = 'lake';
              audio.click();
            } else if (inRect(x, y, BUTTONS.sell) && !up) {
              sellAll(game);
              audio.coin();
            } else {
              // Check shop tabs
              for (let i = 0; i < 3; i++) {
                if (inRect(x, y, shopTabRect(i)) && !up) {
                  game.shopTab = ['rods', 'baits', 'boats'][i];
                  audio.click();
                }
              }
              // Check shop cards
              let items = RODS;
              if (game.shopTab === 'baits') items = BAITS;
              else if (game.shopTab === 'boats') items = BOATS;

              for (let i = 0; i < items.length; i++) {
                if (inRect(x, y, shopCardRect(i)) && !up) {
                  buyItem(game, game.shopTab, i);
                  audio.coin();
                }
              }
            }
          } else if (game.screen === 'log') {
            if (inRect(x, y, BUTTONS.close) && !up) {
              game.screen = 'lake';
              audio.click();
            }
          } else if (game.screen === 'summary') {
            if (inRect(x, y, BUTTONS.nextDay) && !up) {
              nextDay(game);
              audio.click();
            } else if (inRect(x, y, BUTTONS.sell) && !up) {
              sellAll(game);
              audio.coin();
            }
          }
        }

        if (game.screen === 'lake') {
          updateGame(game, dt, holding);
        } else {
          game.animT += dt;
        }

        drawScene(ctx, game);

        // Save throttled serializeGame
        try {
          const serialized = serializeGame(game);
          if (serialized) {
            localStorage.setItem(SAVE_KEY, serialized);
          }
        } catch (e) {}

      } catch (e) {}

      requestAnimationFrame(gameLoop);
    }

    requestAnimationFrame(gameLoop);

  } catch (e) {}
});
}
