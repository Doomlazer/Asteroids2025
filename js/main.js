0// gameplay canvas
const c = document.getElementById("myCanvas");
const ctx = c.getContext("2d");
let cLeft = c.offsetLeft + c.clientLeft;
let cTop = c.offsetTop + c.clientTop;
// hidden ship canvas 40x40
const s = document.getElementById("shipCanvas");
const sctx = s.getContext("2d");
sctx.translate(20,20);
sctx.rotate(90 * Math.PI / 180);
// hidden asteroid canvas 80x80
const a = document.getElementById("asteroidCanvas");
const actx = a.getContext("2d");
actx.translate(40,40);
// black background
ctx.fillStyle = '#000000';
ctx.fillRect(0, 0, c.width, c.height);
// enemies array
let enemies = [];
let deadEnemies = [];
let joyInputDelay = 0;
// player ship
let ship;
let lives;
let score;
let stage = 0; // stage 0 = title, stage 1 = default game, stage 2 = space map
let locationNames = ['Aelia', 'Adhara', 'Amalthea', 'Andromeda', 'Ascella', 'Astra', 'Aurora', 'Bianca',
                    'Calypso', 'Celeste', 'Chanda', 'Cordelia', 'Mithras', 'Elara', 'Halley', 'Helia',
                    'Hilal', 'Larissa', 'Leda', 'Libra', 'Lyra', 'Miranda', 'Nashira', 'Ophelia',
                    'Pandora', 'Phoebe', 'Portia', 'Titania', 'Stella', 'Luna', 'Eluria', 'Mithras',
                    'Calar 25', 'Laffer-3', 'Bonds5', 'Rosella', 'Graham', 'Fenrus', 'Wilkans', 'Alpha-Bains-6',
                    'Vohaul', 'Mosely', 'Nakimura 4', 'Shema', 'Shameen', 'Erana', 'Kalalau','Cassima', 'Delaney',
                    'Zara', 'SPR-3', 'Anansi', 'Beatrice', 'LIAM', 'Knelix', 'Paco', 'AVO-323', 'Alioth', 
                    'Altair', 'Astrophel', 'Cielo', 'Draco', 'Finlay', 'Hesperos', 'Janus', 'Oberon', 'Qamar', 
                    'Rasalas', 'Rigel-9', 'Sabik', 'Samson', 'Adhara', 'Alcyone', 'Amalthea', 'Belinda','Cassiopeia',
                    'Charon', 'Cordelia','Cybele','Galatea','Indu','Larissa', 'Thalassa', 'Zaniah'];
let constellationNames = ['AQUARIUS', 'ARIES', 'CANCER', 'CAPRICORNUS', 'GEMINI', 'LEO', 'LIBRA', 
                        'PISCES', 'SAGITTARIUS', 'SCORPIUS', 'TAURUS', 'VIRGO'];
// RD: name, color
let resourceNames = ['Gold', 'Silver', 'Copper', 'Diamond', 'Platinum', 'Uranium', 'Lithium', 'Ytterbium'];
let resourceColor = ['#E8B923', '#C0C0C0', '#B87333', '#B9F2FF', '#f7d1f4', '#04f729', '#d215e7', '#48c9b0'];
// x is 1.724% y is 3.06
let constellationStarsArrays = [[2.9, 12.9, 4.5, 7.6, 6.2, 7.7, 6.4, 11.8, 6.0, 12.9, 6.9, 6.2, 8.5, 5.3, 10.0, 4.7, 9.1, 8.8, 9.4, 11.0, 11.8, 6.9, 14.7, 9.4],
                                [13.1, 9.6, 11.5, 9.7, 7, 10.6, 4.3, 9.7, 5.2, 13.6, 1.9, 11.7, 2.4, 9.6, 13.9, 11.6, 17, 12.8, 8.2, 5.9, 5.9, 4.5],
                                [7.1, 3.7, 8.8, 7.3, 8.9, 10.6, 6.3, 13.5, 13.4, 13.2, 11.6, 8.9],
                                [15.5, 5.8, 13.2, 7.5, 10.2, 13.2, 7.9, 13.9, 5.2, 12.2, 4.7, 9.5, 2.3, 8.2, 1.9, 4.2, 4.8, 6.4, 9.1, 7.6, 9.2, 10.5], // cap
                                [11.3, 12.9, 9.4, 10.9, 13.8, 12.3, 6, 11.8, 4, 9.8, 1.3, 6.8, 2.8, 11.1, 5.9, 7.7, 6.7, 5.6, 3.2, 5.1, 7.5, 3.5, 8.6, 8.3, 12.1, 10, 12.2, 7.7, 13.6, 6.5, 15.3, 4.4], // gemini
                                [2.9, 9.4, 5.4, 6.2, 5.4, 9.3, 4.7, 11, 3.9, 13.9, 7.4, 12.3, 9.6, 10, 10.4, 12.1, 13.9, 13.2, 9, 7.2, 9.2, 5.9, 11.4, 4.4, 14.1, 4.1, 13.8, 8, 12.2, 7.3], // leo
                                [5.1, 3.1, 2, 5.9, 4.2, 9.4, 7.9, 7.8, 6.7, 5.9, 12.7, 4.8, 12.1, 8.5, 9.7, 13.1, 5.9, 11.2, 5.2, 12.4, 3.9, 13.4, 14.5, 3.], // Libra
                                [13.1, 13.4, 16.8, 13.8, 14.3, 12.3, 11.3, 12.9, 10, 10.2, 7, 12.9, 4.7, 11.7, 2, 13.6, 3.3, 8.9, 4.6, 6.8, 8.8, 6.6, 5.9, 4.4, 7.5, 3.7, 8.5, 2.8], // pisces
                                [3.7, 13.1, 8.3, 13, 1.4, 13.7, 5.8, 12.8, 2.6, 10.9, 2.5, 8.9, 1.9, 6.9, 2.9, 6.2, 3.7, 4.6, 7.1, 8.3, 7.3, 10.4, 9.6, 9.6, 8.1, 7.5, 7.6, 5.9, 10.2, 6.5, 7.2, 4.7, 6.7, 3, 5, 3.6, 12.5, 7.6, 15.2, 4.8, 14.4, 8.9, 15.7, 10.5, 16.9, 9.3, 12.8, 12, 14.7, 13.5], // sag
                                [11, 3.1, 10.1, 5.8, 13, 5.8, 11.7, 8.2, 11.5, 10.3, 11.9, 12.6, 7.5, 6.2, 6.5, 7.7, 7.8, 9.7, 6.4, 11.1, 8.5, 11.4, 8.5, 13.6, 6.1, 13.6, 3.8, 13, 2, 13.8, 2.6, 11.4, 2.1, 8.2, 4.5, 8.4], // scorp
                                [11.1, 5.6, 2.5, 3, 6.3, 4.7, 7.4, 7.8, 10.2, 8.4, 8.9, 10.6, 6.9, 10.8, 3.7, 9.1, 1.3, 7.4, 10.3, 12.3, 8.3, 12.7, 10.2, 13.9, 12.8, 10.3, 14.7, 12.3, 16.5, 13.3], // taurus
                                [2.4, 6.6, 5.6, 6.5, 7, 8.3, 9.6, 6.8, 12.7, 5.6, 14.7, 8.6, 14.9, 12.6, 11.9, 12.8, 9.8, 13.5, 7.9, 13.2, 5.8, 13, 3.3, 12.4, 3.2, 10.3, 8.5, 3.3]]; // virgo
let resources = [];
let deadResources = [];
let bullets = [];
let bulletColorsEnabled = false;
let bulletColors = ['#9B9BFF', '$009BFF', '#00FF00','#9BFF00', '$FF00FF',
                    '$FF0000', '#FF9B00', '#9B00FF', '#00FF9B'];
let deadBullets = [];
let colorCycle = 0;
// enemy respawn timer
respawnTimer = 0;
jumpTimer = 0;
// arrow keys
let left = false;
let right = false;
let up = false;
let down = false;
let spaceBar = false;
// asteroids
let asteroids = [];
let deadAsteroids = [];
// damageNumbers
let damageNumbers = [];
let deadNumbers = [];
// step init
let start;
// debris
let debrisArray = [];
let deadDebris = [];
// debug
let showHitbox = true;
// map
let mapLocations = [[],[],[],[],[],[],[],[],[],[],[],[]];
let curMapLoc = 0; // sector where the player currently is
let curMapSel = 0; // location player has selected to move to
let mapReminder = false;
// warp is travel between locations, not constilations - confusing
let warping = false;
let warper = null;
// star field
let constellation = 0;
let starField = [];
let deadStarField = [];
let starFieldDelay = 20;
let starFieldMax = 100;
let audioEnabled = true;
let backgroudMusic = null;
let bgmTimer = 0;
let karma = 3;
let msgTimer = 0;
let msgTimerMsg;
let sfx = ["fire", "saucerBig", "bangLarge", "bangMedium", "bangSmall", "beat1", "beat2", "extraShip", "hiscore"];
let possibleUpgrades = ["FUEL TANK", "MAX SHIP SPEED", "SHIP ACCELERATION", "MAX BULLETS", "BULLET RATE",
                        "MAX STORAGE", "COLLECTION DISTANCE", "SHIP DECELERATION", "BULLET DAMAGE", "BULLET DISTANCE", "SHIELD", "LZR UPGRADE"];
let debug = false;
let defaultLineWidth = 1.5;
let configButtonNames = ["UP/ACCELERATE", "DOWN", "LEFT", "RIGHT", "ACCEPT", "M/BACK", "SELL ALL", "BUY MAX"];
let configInc = -1;
let currentConfigButton = configButtonNames[configInc];
let currentConfig = [];
let configPrevStage = 0;
let missions = [];
let voices;
let titleI = -25;
let help = [
    'Controls:', 
    '\"Up Arrow\" = accelerate',
    '\"Left / Right\" = rotate',
    '\"SpaceBar / Enter\" = fire / accept',
    '\"m\" = map / back / exit',
    '\"x\" = dump all cargo',
    '\"r / t\" = adjust ship rotation speed',
    '\"w / e\" = cycle available local missions',
    '(COMMA / PERIOD) = sell / buy all',
    '\"< / >\" = sell / buy half',
    '\"a\" = next random song',
    '\"s\" (lowercase) = toggle mute sound',
    '\"S\" (uppercase) = toggle mute sfx and speech, keep bgm',
    '\"q\" = toggle backgrounds',
    '\"y / u\" = Dec / Inc MAP directional priority angle',
    '\"[ / ]\" = change default line width',
    '\"f\" = toggle fullscreen',
    '\"g\" = toggle screenshake'
];




// ********************
// animation & movement
// ********************

function step(timeStamp) {
    if (start === undefined) {
        doResize();
        score = 0;
        lives = 3 + getRandomInt(6);
        start = timeStamp;
        ship = new Ship();
        // random inital upgrades
        for (let i = 0; i < ship.upgrades.length; i++) {
            if (getRandomInt(3) == 1) {
                let l = getRandomInt(5);
                let j = 0;
                while (j < l) {
                    // skip sheild
                    if (
                        possibleUpgrades[i] == "SHIELD" ||
                        possibleUpgrades[i] == "LZR UPGRADE"
                    ) {
                        continue;
                    }
                    ship.upgrades[i] ++;
                    doUpgrade(i, ship.upgrades[i]);
                    j ++;
                }
            }
            //console.log(possibleUpgrades[i] + ": " + ship.upgrades[i]);
        }
        // safari needs to load voices here, Chromium does
        // it in speak() - window.speechSynthesis.onvoiceschanged 
        voices = window.speechSynthesis.getVoices();
        speak("Asteroids 2025");
        genMapLocations();
        mapLocations[constellation][0].visited = true;
        missions.push(new Mission(-1,0,-1)); // first mission in starting system
        missions.push(new Mission('lzr',getRandomInt(constellationNames.length)));
        missions.push(new Mission());
        newAstroidField();
        starField.push(new StarFieldStar());
        //enemies.push(new mobile(0,0)); // 0,0 = radom x,y along width height
        
        // set ship.shield price with (x * x * 100)+200
        ship.upgrades[10] = 3; // x

        // test talker
        ship.talker = new Talker();
    }
    const elapsed = timeStamp - start;


    // reset closest for enemy decision making
    for (let i = 0; i < enemies.length; i++) {
        enemies[i].closestDist = 99999;
    }

    // damageNumber movement
    damageNumbers.forEach(n => {
        n.y --;
        n.life --;
        if (n.life < 0) {
            deadNumbers.push(n);
        }
    });
    damageNumbers = damageNumbers.filter(n => !deadNumbers.includes(n));
    deadNumbers = [];

    if (stage == 1) {
        moveShip();
        if (respawnTimer) {
            respawnTimer --;
            if (respawnTimer == 0) {
                enemies.push(new mobile());
            }
        }
    }
    
    if (stage == 0 || stage == 1) {
        // enemy movement
        // is in function drawMobiles()

        // asteroid movement
        asteroids.forEach(roid => {
            if (roid.clockwise == 1) {
                roid.spin = (roid.spin -= roid.rotSpeed) % 360;
            } else {
                roid.spin = (roid.spin += roid.rotSpeed) % 360;
            }
            moveEntity(roid);
        });

        // move resource
        resources.forEach(r => {
            moveEntity(r);
            if (r.collectDelay > 0) {
                r.collectDelay --;
            }
            if (
                !ship.dead &&
                collision(r, ship) &&
                r.collectDelay == 0
            ) {
                if (ship.storageTotal < ship.maxStorage) {
                    deadResources.push(r);
                    if (ship.storageTotal + r.radius > ship.maxStorage) {
                        // waste part of resources that don't fit the maxStorage
                        let a = Math.round(ship.maxStorage - ship.storageTotal);
                        ship.storage[r.resource] += a;
                        ship.storageTotal += a;
                    } else {
                        ship.storage[r.resource] += Math.round(r.radius);
                        ship.storageTotal += Math.round(r.radius);
                    }
                    if (msgTimer <= 0) {
                        msgTimer = 300;
                        msgTimerMsg = `Collected ${resourceNames[r.resource]}`;
                        speak(msgTimerMsg);
                    }
                    resources = resources.filter(n => !deadResources.includes(n));
                    deadResources = [];
                }
            } else if (
                !ship.dead &&
                distance2D(r, ship) < ship.collectDistance &&
                ship.storageTotal < ship.maxStorage &&
                r.collectDelay == 0
            ) {
                let a = ship.hbOffset1+(ship.hbOffset2/2);
                r.rot = angle360(r.x, r.y, ship.x+a, ship.y+a);
                if (r.speed < r.maxSpeed) {
                    r.speed += 0.1;
                }
            }
        });

        // move debris
        debrisArray.forEach(d => {
            moveEntity(d);
            d.life --;
            if (d.life < 0) {
                deadDebris.push(d);
            }
        });
        debrisArray = debrisArray.filter(n => !deadDebris.includes(n));
        deadDebris = [];
        

        // move bullets
        bullets.forEach(b => {
            let bRad = b.angle * Math.PI / 180;
            b.x += (b.speed * Math.cos(bRad));
            b.y += (b.speed * Math.sin(bRad));
            // keep in bounds 
            if (b.x > c.width) {
                b.x = 0;
            } else if (b.x < 0) {
                b.x = c.width;
            }
            if (b.y > c.height) {
                b.y = 0;
            } else if (b.y < 0) {
                b.y = c.height;
            }
            b.life --;
            if (b.life < 0) {
                deadBullets.push(b);
                ship.comboDamage = 0;
            } else {
                // bullet collision
                if (!b.fromShip) {
                    // fired by enemy
                    if (collision(b, ship) && !ship.dead) {
                        deadBullets.push(b);
                        if (ship.shield) {
                            setAudioSource(6);
                            ship.shield = false;
                            speak("Shield depleted");
                        } else {
                            setAudioSource(4);
                            ship.shake = Math.min(50,ship.fuelTotal/4);
                            ship.dead = true;
                            ship.deadCounter = 120;
                            ship.speed = 0;
                            ship.velX = 0;
                            ship.velY = 0;
                            deadBullets.push(b);
                            speak("Ship destroyed");
                            msgTimer = 300;
                            msgTimerMsg = "Ship destroyed";
                            let x1 = ship.x + ship.hbOffset2;
                            let y1 = ship.y + ship.hbOffset2;
                            for (let i = 0; i < ship.storage.length; i++) {
                                if (ship.storage[i] > 0) {
                                    // how much or little to split up resources
                                    let d = 4;
                                    // make an even number to avoid fractions
                                    if (ship.storage[i] % d != 0) {
                                        resources.push(new Resource(i, x1, y1, ship.storage[i] % d, 100));
                                    }
                                    // conserve only part of resources in storage on death
                                    let f = getRandomInt(ship.storage[i]);
                                    let r = f - (f % 2);
                                    // break them up into smaller units
                                    for (let j = 0; j < r/d; j++) {
                                        resources.push(new Resource(i, x1, y1, r/d, 100));
                                    }
                                    ship.storage[i] = 0;
                                }
                            }
                            ship.storageTotal = 0;

                            // explosion based on current fuel amount
                            for (let i = 0; i < ship.fuelTotal; i++) {
                                debrisArray.push(new Debri(x1, y1));
                            }
                        }
                    }
                } else {
                    // fired by player 
                    enemies.forEach(e => {
                        if (collision(b, e)) {
                            deadBullets.push(b) 
                            let damage = b.damage + ship.comboDamage
                            e.health -= damage;
                            damageNumbers.push(new DamageNumber(damage, e.x+e.hbOffset1+(e.hbOffset2/2), e.y+e.hbOffset1+(e.hbOffset2/2)));
                            if (e.health <= 0) {
                                if (e.type == "mine") {
                                    deadEnemies.push(e);
                                    setAudioSource(6);
                                    ship.money += 50;
                                    ship.shake = 10;
                                } else if (e.type == 'worm') {
                                    setAudioSource(6);
                                    // remove last segement
                                    for (let i = 0; i < e.tailSpacing; i++) {
                                        e.childSegments.pop();
                                    }
                                    if (e.tailNumOfSeg > 0) {
                                        let s = e.childSegments[e.childSegments.length-1];
                                        if (e.tailNumOfSeg > 2) {
                                            bullets.push(
                                                new Bullet(e, angle(
                                                s.x,
                                                s.y,
                                                ship.x + (ship.hbOffset2/2),
                                                ship.y + (ship.hbOffset2/2)),
                                                s.x,
                                                s.y, 2, false, 25, e.type)
                                            );
                                        }
                                    
                                        e.health = getRandomInt(15);
                                        e.tailNumOfSeg --;
                                    } else {
                                        deadEnemies.push(e);
                                        ship.shake = 30;
                                        ship.money += 3000;
                                    } 
                                } else {
                                    // updated missions
                                    killEnemyShip(e);
                                    ship.shake = 10;
                                }
                                enemies = enemies.filter(e => !deadEnemies.includes(e));
                                deadEnemies = [];
                            }
                        }
                    });
                    enemies = enemies.filter(e => !deadEnemies.includes(e));
                    deadEnemies = [];
                }

                // player and enemy bullets effect asteroids
                asteroids.forEach(roid => {
                    if (b.x > roid.x + 15 && b.y > roid.y + 15 && b.x < roid.x + 65 && b.y < roid.y + 65) {
                        deadBullets.push(b);
                        let damage = b.damage + ship.comboDamage
                        roid.health -= damage;
                        // c-c-c-combo damage 
                        if (b.fromShip) {
                            ship.comboDamage += 1;
                            if (ship.comboDamage > 10) {ship.comboDamage = 10}
                            //console.log("combo: " + ship.comboDamage);
                            ship.shake = damage/4;
                            score += 5;
                        }
                        if (roid.health < 0) {
                           killRoid(roid);
                        }
                        damageNumbers.push(new DamageNumber(damage, roid.x+roid.hbOffset1+(roid.hbOffset2/2), roid.y+roid.hbOffset1+(roid.hbOffset2/2)));
                    }
                });
                asteroids = asteroids.filter(r => !deadAsteroids.includes(r));
                deadAsteroids = [];
            }
            // stage clear?
            if (asteroids.length < 1) {
                //asteroids.push(new Asteroid());
                mapReminder = true;
            }
        });
        bullets = bullets.filter(b => !deadBullets.includes(b));
        deadBullets = [];
    }

    // STARFIELD MOVEMENT
    if (stage == 7 || stage == 0) {
        starField.forEach(s => {
            moveEntity(s, false);
            if (s.speed < 7) {
                s.speed += 0.05;
            }
            if (s.radius < 3) {
                s.radius += 0.03;
            }
            if (s.x < 0 || s.x > c.width || s.y < 0 || s.y > c.height) {
                deadStarField.push(s);
            }
            starField = starField.filter(s => !deadStarField.includes(s));
            deadStarField = [];
        });
        starFieldDelay --;
        if (starFieldDelay < 1) {
            starFieldDelay = 5;
            if (starField.length < starFieldMax) {
                starField.push(new StarFieldStar());
                starField.push(new StarFieldStar());
            }
        }
    }

    gamePad();
    draw();
    previousTimeStamp = timeStamp;
    requestAnimationFrame(step);
}

function moveEntity(e, screenWrap = true) {
    if (!e) {
        return;
    }
    // move ship
    if (
        ship.flightModel == 1 && 
        e.acceleration > 0 &&
        e.type == "ship"
    ) {
        // Move ship asteroids style
        e.x += e.velX;
        e.y += e.velY;
    } else {
        // enemies must use this type of movement. Ship can use for alt flight model
        let angleRad = e.rot * Math.PI / 180;
        e.x += (e.speed * Math.cos(angleRad));
        e.y += (e.speed * Math.sin(angleRad));
    }
    // keep in bounds 
    if (screenWrap) {
        if (e.x > c.width + e.hbOffset1 + 5) {
            e.x = 0 - e.hbOffset1 - e.hbOffset2;
        } else if (e.x < 0 - e.hbOffset1 - e.hbOffset2 - 5) {
            e.x = c.width + e.hbOffset1;
        }
        if (e.y > c.height + e.hbOffset1 + 5) {
            e.y = 0 - e.hbOffset1 - e.hbOffset2;
        } else if (e.y < 0  - e.hbOffset1 - e.hbOffset2 - 5) {
            e.y = c.height + e.hbOffset1;
        }
    }
}

function killRoid(roid) {
    deadAsteroids.push(roid);
    // small little if large
    if (roid.large) {
        score += 250;
        if (roid.health > 0) {
            setAudioSource(2);
        }
        let r = getRandomInt(3) + 2;
        for (let i=0; i<r; i++) {
            asteroids.push(new Asteroid(false, roid.x, roid.y));
        }
    } else {
        // small score
        score += 100;
        setAudioSource(3);
        let c1 = roid.hbOffset1+(roid.hbOffset2/2);
        if (mapLocations[constellation][curMapLoc].type == "boss") {
            // debri instead of resources in worm fight to reduce collision checks
            for (let i = 0; i < 4; i++) {
                let deb = new Debri(roid.x+c1, roid.y+c1);
                deb.color = roid.color;
                debrisArray.push(deb);
            }
        } else {
            let r = getRandomInt(2) + 1;
            for (let i=0; i<r; i++) {
                resources.push(new Resource(
                    mapLocations[constellation][curMapLoc].resource,
                    roid.x+c1,
                    roid.y+c1
                ));
            }
        }
    }
}

function killEnemyShip(e) {
    // updated missions
    for (let i = 0; i < missions.length; i++) {
        if (
            missions[i].type == "kill" &&
            missions[i].constellation == constellation &&
            missions[i].sector == curMapLoc
        ) {
            ship.curMission = i
            speak("Mission target destroyed");
            missions[i].killNum--;
            if (missions[i].killNum <= 0) {
                setAudioSource(7);
                ship.money += missions[i].reward;
                karma ++;
                missions = missions.filter(e => e != missions[i]);
                missions.push(new Mission());
                speak(`Mission Completed. ${missions[i].reward} transfered to account`)
            }
        }
    }

    ship.money += getRandomInt(800*constellation) + 800;

    setAudioSource(4);
    let noMines = enemies.filter(e => e.type == "mine");
    if (noMines.length <= 1) {
        // set timer for new mobile
        respawnTimer = 300 + getRandomInt(600);
        if (getRandomInt(5) == 1) {
            enemies.push(new mobile());
            enemies.push(new mobile());
            enemies.push(new mobile());
        }
    }
    deadEnemies.push(e);
    let r = getRandomInt(5) + 5;
    let x1 = e.x + e.hbOffset1 + (e.hbOffset2/2);
    let y1 = e.y + e.hbOffset1 + (e.hbOffset2/2);
    for (let i = 0; i < r; i++) {
        debrisArray.push(new Debri(x1, y1, 'e1'));
    }
}

// **********************
// player input functions
// **********************

function click(x, y, button) {
    //console.log("click x: " + x + ", y: " + y)
    //sctx.rotate(20 * Math.PI / 180);
    //draw();
}

window.addEventListener("keydown", kDown);
window.addEventListener("keyup", kUp);
window.addEventListener('resize', doResize);
window.addEventListener("gamepadconnected", (e) => {
  /*console.log(
    "Gamepad connected at index %d: %s. %d buttons, %d axes.",
    e.gamepad.index,
    e.gamepad.id,
    e.gamepad.buttons.length,
    e.gamepad.axes.length,
  );*/
  configPrevStage = stage;
  stage = 8; //drawJoyConfig
});

function gamePad() {
    // arrow keys left 14- top 12 bottom - 13 right -15
    const gamepads = navigator.getGamepads();
    //for (let i = 0; i < gamepads.length; i++) {
    const gamepad = gamepads[0];
    if (gamepad) {
        //console.log(`Gamepad ${i}: ${gamepad.id}`);
        gamepad.buttons.forEach((button, index) => {
            let e;
            if (joyInputDelay > 0) {
                joyInputDelay --;
            }


            if (stage == 8) {
                // config gamepad
                if (
                    button.pressed &&
                    joyInputDelay < 1
                ) {
                    if (configInc == -1) {
                        configInc ++;
                        joyInputDelay = 500;
                    } else {
                        currentConfig[configInc] = index; 
                        configInc ++;
                        joyInputDelay = 500;
                        //console.log(configInc)
                        if (configInc > 7) {
                            stage = configPrevStage;
                        }
                    }
                    
                }
            } else {
                // normal gamepad inputs
                if (button.pressed) {
                    switch (index) {
                        case currentConfig[7]:
                            e = {key:'.'};
                            kDown(e)
                            break;
                        case currentConfig[5]:
                            e = {key:'m'};
                            kDown(e)
                            break;
                        case currentConfig[4]:
                            e = {key:' '};
                            kDown(e)
                            break;
                        case currentConfig[6]:
                            e = {key:','};
                            kDown(e)
                            break;
                        case 7:
                            e = {key:'r'};
                            kDown(e)
                            break;
                        case currentConfig[2]:
                            e = {key:'ArrowLeft'};
                            if (joyInputDelay < 1) {
                                kDown(e);
                                joyInputDelay = 150;
                            } else if (stage == 1) {
                                kDown(e);
                            }
                            break;
                        case currentConfig[3]:
                            e = {key:'ArrowRight'};
                            if (joyInputDelay < 1) {
                                kDown(e);
                                joyInputDelay = 150;
                            } else if (stage == 1) {
                                kDown(e);
                            }
                            break;
                        case currentConfig[0]:
                            e = {key:'ArrowUp'};
                            if (joyInputDelay < 1) {
                                kDown(e);
                                joyInputDelay = 150;
                            } else if (stage == 1) {
                                kDown(e);
                            }
                            break;
                        case currentConfig[1]:
                            e = {key:'ArrowDown'};
                            if (joyInputDelay < 1) {
                                kDown(e);
                                joyInputDelay = 150;
                            } else if (stage == 1) {
                                kDown(e);
                            }
                            break;
                        default:
                    }
                    //console.log(`Button ${index} pressed`);
                } else {
                    switch (index) {
                        case currentConfig[7]:
                            e = {key:'.'};
                            kUp(e)
                            break;
                        case currentConfig[5]:
                            e = {key:'m'};
                            kUp(e)
                            break;
                        case currentConfig[4]:
                            e = {key:' '};
                            kUp(e)
                            break;
                        case currentConfig[6]:
                            e = {key:','};
                            kUp(e)
                            break;
                        case 7:
                            e = {key:'r'};
                            kUp(e)
                            break;
                        case currentConfig[2]:
                            e = {key:'ArrowLeft'};
                            kUp(e)
                            break;
                        case currentConfig[3]:
                            e = {key:'ArrowRight'};
                            kUp(e)
                            break;
                        case currentConfig[0]:
                            e = {key:'ArrowUp'};
                            kUp(e)
                            break;
                        case currentConfig[1]:
                            e = {key:'ArrowDown'};
                            kUp(e)
                            break;
                        default:
                    }
                }
            }
        });
        /*I only have a 8-way anologe so this sucks 
        let dest = Math.atan2(gamepad.axes[1], gamepad.axes[0]) * (180 / Math.PI)
        sctx.resetTransform()
        sctx.translate(20,20);
        sctx.rotate(dest);
        ship.rot = dest;
        
        if (left) {
            ship.rot = (ship.rot -= 5) % 360;
            sctx.rotate(-5 * Math.PI / 180);
            if (ship.rot < 0) {
                ship.rot = 360 + ship.rot;
            }
        }

        if (right) {
            sctx.rotate(5 * Math.PI / 180);
            ship.rot = (ship.rot += 5) % 360;
        }
        //console.log(`Left Stick X: ${gamepad.axes[0]}, Y: ${gamepad.axes[1]}`);*/
    }
    //}
}

function kDown(e) {
    // game over key handling
    if (
        (
            ship.fuelTotal <= 0 ||
            lives <= 0
        )
        && stage != 0) {
        if (ship.gameOverCounter <= 0) {
            location.reload();
        }
    }
    ship.showHelp = false;

    // intro screen
    if (stage == 0) {
        // title controls
        if (e.key == 'r') {
            location.reload();
        } else if (e.key == 'm' || e.key == 'M') {
            stage = 2;
        } else {
            stage ++;
        }
        playMusic();

    // map controls
    } else if (stage == 2) {
        if (!warping) {

            // change destination if arrow key
            let t = getNearestLoc(e); 
            if (t != -1) {
                curMapSel = t;
            }

            // direction angle width adjust
            if (e.key == 'y') {
                ship.mapDirOff -= 1;``
                if (ship.mapDirOff < -45) {
                    ship.mapDirOff = -45;
                }
                ship.mapDirAdjustTimer = 300;
            }
            if (e.key == 'u') {
                ship.mapDirOff += 1;
                if (ship.mapDirOff > 45) {
                    ship.mapDirOff = 45
                }
                ship.mapDirAdjustTimer= 300;
            }
            // space to goto map destination
            if (e.key == ' ' || e.key =='Enter') {
                if (curMapLoc == curMapSel) {
                    if (mapLocations[constellation][curMapLoc].type == 'trade') {
                        stage = 3;
                    } else if (mapLocations[constellation][curMapLoc].type == 'fuel') {
                        stage = 4;
                    } else if (mapLocations[constellation][curMapLoc].type == 'upgrade') {
                        stage = 6;
                    } else if (mapLocations[constellation][curMapLoc].type == 'warp') {
                        stage = 7;
                    } else {
                        stage = 1;
                    }
                } else {
                    warping = true;
                    let o = mapLocations[constellation][curMapLoc];
                    let d = mapLocations[constellation][curMapSel];
                    warper = new Warper(o.x, o.y, d.x, d.y);
                }
            }
        } else {
            // disable controls while warping
        }
    } else if (stage == 3) {
        if (e.key == 'ArrowLeft' || e.key == 'ArrowRight' ) {
            if (mapLocations[constellation][curMapLoc].buySell == 0) {
                mapLocations[constellation][curMapLoc].buySell = 1;
            } else {
                mapLocations[constellation][curMapLoc].buySell = 0;
            }
        }
        if (e.key == 'ArrowUp') {
            mapLocations[constellation][curMapLoc].menuNum --;
            if (mapLocations[constellation][curMapLoc].menuNum < 0) {
                mapLocations[constellation][curMapLoc].menuNum = 0;
            }
        }
        if (e.key == 'ArrowDown') {
            mapLocations[constellation][curMapLoc].menuNum ++;
            if (mapLocations[constellation][curMapLoc].menuNum >= resourceNames.length-1) {
                mapLocations[constellation][curMapLoc].menuNum = resourceNames.length-1;
            }
        }

        if (e.key == '<') {
            let loc = mapLocations[constellation][curMapLoc];
            // sell 50% max
            if (ship.storage[loc.menuNum] > 0) {
                loc.buySell = 0;
                ship.money += Math.floor(loc.priceList[loc.menuNum]*0.85)*Math.floor(ship.storage[loc.menuNum]/2);
                ship.storageTotal -= Math.floor(ship.storage[loc.menuNum]/2)
                ship.storage[loc.menuNum] -= Math.floor(ship.storage[loc.menuNum]/2);
            }
        }
        if (e.key == ',') {
            let loc = mapLocations[constellation][curMapLoc];
            // sell max
            if (ship.storage[loc.menuNum] > 0) {
                loc.buySell = 0;
                ship.money += Math.floor(loc.priceList[loc.menuNum]*0.85)*ship.storage[loc.menuNum];
                ship.storageTotal -= ship.storage[loc.menuNum];
                ship.storage[loc.menuNum] -= ship.storage[loc.menuNum];
            }
        }

        // Buy 50% max
        if (e.key == '>') {
            let loc = mapLocations[constellation][curMapLoc];
            loc.buySell = 1
            let n = Math.floor((ship.maxStorage - ship.storageTotal)/2);
            if (ship.money < loc.priceList[loc.menuNum]*n) {
                n = Math.floor(ship.money/(loc.priceList[loc.menuNum]*2)); 
            }
            ship.money -= loc.priceList[loc.menuNum]*n;
            ship.storage[loc.menuNum] += n;
            ship.storageTotal += n;
        }
        // Buy max
        if (e.key == '.') {
            let loc = mapLocations[constellation][curMapLoc];
            loc.buySell = 1
            let n = ship.maxStorage - ship.storageTotal;
            if (ship.money < loc.priceList[loc.menuNum]*n) {
                n = Math.floor(ship.money/loc.priceList[loc.menuNum]); 
            }
            ship.money -= loc.priceList[loc.menuNum]*n;
            ship.storage[loc.menuNum] += n;
            ship.storageTotal += n;
        }

        if (e.key == ' ' || e.key =='Enter') {
            let loc = mapLocations[constellation][curMapLoc];
            if (loc.buySell == 0) {
                // sell
                if (ship.storage[loc.menuNum] > 0) {
                    ship.storage[loc.menuNum] --;
                    ship.storageTotal --;
                    ship.money += Math.floor(loc.priceList[loc.menuNum]*0.85);
                }
            } else {
                // buy
                if (ship.storageTotal < ship.maxStorage) {
                    if (ship.money >= loc.priceList[loc.menuNum]) {
                        ship.storage[loc.menuNum] ++;
                        ship.storageTotal ++;
                        ship.money -= loc.priceList[loc.menuNum];
                    }
                }
            }
        }
        if (e.key == 'm' || e.key == 'M') {
            stage = 2;
        }
    } else if (stage == 4) {
        // fuel depot controls
        let loc = mapLocations[constellation][curMapLoc];
        if (e.key == ' ' || e.key =='Enter') {
            for (let i = 0; i < (ship.upgrades[0]+1)*3; i++) { // speed up pumping on larger tanks
                if (ship.fuelTotal < ship.maxFuel && ship.money > loc.fuelPrice) {
                    ship.money -= loc.fuelPrice;
                    ship.fuelTotal += 1;
                    if (ship.fuelTotal > ship.maxFuel) {
                        ship.fuelTotal = ship.maxFuel
                    }
                }
            }
        }
        if (e.key == 'm' || e.key == 'M') {
            stage = 2;
        }
    } else if (stage == 6) {
        // UPGRADES
        if (e.key == 'ArrowUp') {
            mapLocations[constellation][curMapLoc].menuNum --;
            if (mapLocations[constellation][curMapLoc].menuNum < 0) {
                mapLocations[constellation][curMapLoc].menuNum = 0;
            }
        }
        if (e.key == 'ArrowDown') {
            mapLocations[constellation][curMapLoc].menuNum ++;
            if (mapLocations[constellation][curMapLoc].menuNum >= mapLocations[constellation][curMapLoc].locationUpgrades.length-1) {
                mapLocations[constellation][curMapLoc].menuNum = mapLocations[constellation][curMapLoc].locationUpgrades.length-1;
            }
        }

        if (e.key == ' ' || e.key =='Enter') {
            // buy the selected upgrade
            let mNum = mapLocations[constellation][curMapLoc].menuNum;
            let loc = mapLocations[constellation][curMapLoc];
            let curUpg = possibleUpgrades[loc.locationUpgrades[mNum]];
            let cost = getUpgdCost(curUpg, mNum);
            
            if (ship.money >= cost) {
                if (curUpg == "SHIELD" && !ship.shield) {
                    // shield available
                    ship.money -= cost;
                    ship.shield = true;
                    setAudioSource(6);
                } else if (curUpg == "SHIELD" && ship.shield) {
                    // already has a sheild
                    return;
                } else if (curUpg == "LZR UPGRADE" && !ship.lzrEquip) {
                    // must get a lzr in the wild to upgrade.
                    return;
                } else if (curUpg == "LZR UPGRADE" && ship.lzrEquip) {
                    // lzr upgrade
                    ship.money -= cost;
                    ship.lzrLvl ++;
                } else {
                    ship.money -= cost;
                    ship.upgrades[loc.locationUpgrades[mNum]] ++;
                    doUpgrade(loc.locationUpgrades[mNum], ship.upgrades[loc.locationUpgrades[mNum]]);
                }
            }
        }

        if (e.key == 'm' || e.key == 'M') {
            stage = 2;
        }
    } else if (stage == 7) {
        //console.log(warping);
        // warp to other constilation
        if (!warping) {
            if (ship.storageTotal == 0) {
                jumpTimer = 20;
            } else {
                jumpTimer = 180 + Math.floor(ship.storageTotal/2);
            }
            if (e.key == 'ArrowUp' || e.key == 'ArrowLeft') {
                mapLocations[constellation][curMapLoc].menuNum --;
                if (mapLocations[constellation][curMapLoc].menuNum < 0) {
                    mapLocations[constellation][curMapLoc].menuNum = 0;
                }
            }
            if (e.key == 'ArrowDown' || e.key == 'ArrowRight') {
                mapLocations[constellation][curMapLoc].menuNum ++;
                if (mapLocations[constellation][curMapLoc].menuNum >= mapLocations[constellation][curMapLoc].warpDestinations.length-1) {
                    mapLocations[constellation][curMapLoc].menuNum = mapLocations[constellation][curMapLoc].warpDestinations.length-1;
                }
            }
            //console.log(mapLocations[constellation][curMapLoc].menuNum)
            if (e.key == ' ' || e.key =='Enter') {
                constellation = mapLocations[constellation][curMapLoc].warpDestinations[mapLocations[constellation][curMapLoc].menuNum];
                warping = true;
            }
            if (e.key == 'm' || e.key == 'M') {
                stage = 2;
            }
        } else {
            // do nothing, count down timer in drawWarp
        }
    } else {
        // STAGE 1 asteroid field
        if (!ship.dead) {
            // default controls 
            if (e.key == ' ' || e.key =='Enter') {
                spaceBar = true;
                // bullet firing feels unresponsive, this tried to address that
                /*if (bullets.length < ship.maxBullets && ship.bulletTimer < 1) {
                    setAudioSource(0);
                    ship.bulletTimer = ship.bulletRate;
                    bullets.push(new Bullet(ship, ship.rot, ship.x + 20, ship.y + 20));
                }*/
            }
            if (e.key == 'ArrowLeft') {left = true;}
            if (e.key == 'ArrowRight') {right = true;}
            if (e.key == 'ArrowUp') {up = true;}
            if (e.key == 'ArrowDown') {down = true;}
            // go to map
            if (e.key == 'm' || e.key == 'M') {stage = 2; mapReminder = false;}
            // change flight model
            if (e.key == 'f') {
                ship.flightModel == 0 ? ship.flightModel = 1 : ship.flightModel = 0;
            }

            // dump all resources
            if (e.key == 'x') {
                for (let i = 0; i < ship.storage.length; i++) {
                    if (ship.storage[i] > 0) {
                        console.log(`processing ${ship.storage[i]} of ${resourceNames[i]}`);
                        // how much or little to split up resources
                        let d = 4;
                        // make an even number to avoid fractions
                        if (ship.storage[i] % d != 0) {
                            console.log(`dumped REMAINDER ${ship.storage[i] % d} of ${resourceNames[i]}`);
                            resources.push(new Resource(i, ship.x + ship.hbOffset2, ship.y  + ship.hbOffset2, ship.storage[i] % d, 100));
                        }
                        let r = ship.storage[i] - (ship.storage[i] % d);
                        // break them up into smaller units
                        console.log("r/d",r/d,"r",r,"d",d)
                        for (let j = 0; j < r/d; j++) {
                            console.log(`dumped ${r/d} of ${resourceNames[i]}`);
                            resources.push(new Resource(i, ship.x + ship.hbOffset2, ship.y  + ship.hbOffset2, r/(r/d), 100));
                        }
                        ship.storage[i] = 0;
                    }
                }
                ship.storageTotal = 0;
            }
        }
    }

    // ship rotation speed
    if (e.key == 'r') {
        ship.rotSpeed -= 0.25;
        speak(`Rotation Speed is now ${ship.rotSpeed}`, false, 5);
        msgTimer = 300;
        msgTimerMsg = `Rotation Speed is now ${ship.rotSpeed}`;
    }
    if (e.key == 't') {
        ship.rotSpeed += 0.25;
        speak(`Rotation Speed is now ${ship.rotSpeed}`, false, 5);
        msgTimer = 300;
        msgTimerMsg = `Rotation Speed is now ${ship.rotSpeed}`;
    }

    // defaultLineWidth
    if (e.key == '[') {
        defaultLineWidth --;
        if (defaultLineWidth < 1) {
            defaultLineWidth = 1;
        }
    }
    if (e.key == ']') {
        defaultLineWidth ++;
        if (defaultLineWidth > 5) {
            defaultLineWidth = 5;
        }
    }

    if (e.key == 'q') {
        if (ship.drawBackgrounds) {
            ship.drawBackgrounds = false;
        } else {
            ship.drawBackgrounds = true;
        }
    }
    if (e.key == 'w') {
        if (ship.curMission > 0) {
            ship.curMission --;
            msgTimer = 600;
            msgTimerMsg = `Mission ${ship.curMission+1} of ${missions.length}`;
        }
    }
    if (e.key == 'e') {
        if (ship.curMission < missions.length - 1) {
            ship.curMission ++;
            msgTimer = 600;
            msgTimerMsg = `Mission ${ship.curMission+1} of ${missions.length}`;
        }
    }
    if (e.key == "/" || e.key == "?") {
        ship.showHelp = true;
    }
    if (e.key == '+') {
        if (debug) {
            debug = false;
        } else {
            debug = true;
        }
        console.log("debug: " + debug);
    }
    if (e.key == 'f') {
        if (!document.fullscreenElement) {
            document.documentElement.requestFullscreen();
        } else {
            document.exitFullscreen();
        }
    }
    if (e.key == 'g') {
        if (ship.shakeOn) {
            ship.shakeOn = false;
            ship.shake = 1;
            speak("Screen shake is off",false)
            msgTimer = 300;
            msgTimerMsg = "Screen shake is off";
        } else {
            ship.shakeOn = true;
            ship.shake = 20;
            speak("Screen shake is on", false)
            msgTimer = 300;
            msgTimerMsg = "Screen shake is on";
        }
    }
    // toggle sfx
    if (e.key == 's') {
        if (audioEnabled) {
            audioEnabled = false
            backgroudMusic.pause();
            backgrounMusic = null;
        } else {
            audioEnabled = true;
            backgroudMusic.pause();
            backgrounMusic = null;
            playMusic();
        }
    }
    if (e.key == 'S') {
        if (audioEnabled) {
            audioEnabled = false
        } else {
            audioEnabled = true;
        }
    }
    // toggle background music
    if (e.key == 'A') {
        backgroudMusic.pause();
        backgrounMusic = null;
    }
    // change random background music
    if (e.key == 'a') {
        backgroudMusic.pause();
        backgrounMusic = null;
        playMusic();
    }
    if (debug) {
        if (stage == 2) {
            if (e.key == 'a') {
                mapLocations[constellation][curMapSel].x -= 1;
            }
            if (e.key == 'd') {
                mapLocations[constellation][curMapSel].x += 1;
            }
            if (e.key == 'w') {
                mapLocations[constellation][curMapSel].y -= 1;
            }
            if (e.key == 's') {
                mapLocations[constellation][curMapSel].y += 1;
            }
            if (e.key == 'e') {
                let str = "[";
                mapLocations[constellation].forEach(l => {
                    str += l.x + ", " + l.y + ", ";
                });
                //console.log(str);
            }
        }

        if (e.key == '1') {
            lives ++;
        }
        if (e.key == '2') {
            asteroids.forEach(roid => {
                roid.health = -1;
                if (roid.health < 0) {
                    deadAsteroids.push(roid);
                    // small little if large
                    if (roid.large) {
                        score += 250;
                        let r = getRandomInt(2) + 2;
                        for (let i=0; i<r; i++) {
                            asteroids.push(new Asteroid(false, roid.x, roid.y));
                        }
                    } else {
                        // small score
                        score += 100;
                        let r = getRandomInt(2) + 1;
                        for (let i=0; i<r; i++) {
                            resources.push(new Resource(mapLocations[constellation][curMapLoc].resource,
                                roid.x+roid.hbOffset1+(roid.hbOffset2/2), roid.y+roid.hbOffset1+(roid.hbOffset2/2)));
                        }
                    }
                }
                damageNumbers.push(new DamageNumber(999999, roid.x+roid.hbOffset1+(roid.hbOffset2/2), roid.y+roid.hbOffset1+(roid.hbOffset2/2)));
                asteroids = asteroids.filter(r => !deadAsteroids.includes(r));
                deadAsteroids = [];
            });
        }
        if (e.key == '3') {
            if (showHitbox) {
                showHitbox = false;
            } else {
                showHitbox = true;
            }
        }
        if (e.key == '4') {
            ship.maxFuel += 100;
            ship.fuelTotal = ship.maxFuel;
        }
        if (e.key == '7') {
            ship.bulletRate -= 10;
        }
        if (e.key == '8') {
            ship.baseDamage += 2;
            ship.lzrEquip = true;
            ship.lzrLvl += 1;
        }
        if (e.key == '9') {
            ship.money += 1000;
        }
    }
}

function kUp(e) {
    if (e.key == ' ' || e.key =='Enter') {spaceBar = false;}
    if (e.key == 'ArrowLeft') {left = false;}
	if (e.key == 'ArrowRight') {right = false;}
    if (e.key == 'ArrowUp') {up = false;}
	if (e.key == 'ArrowDown') {down = false;}
    if (e.key == "/") {ship.showHelp = false;}
}

function doUpgrade(sel, lvl) {
    switch (sel) {
        case 0:
            // fuel tank
            ship.maxFuel += 50 * lvl;
            break;
        case 1:
            // max ship speed
            ship.maxSpeed += 0.25;
            break;
        case 2:
            // ship acceleration
            ship.acceleration += 0.25;
            break;
        case 3:
            // max bullets
            ship.maxBullets += 1;
            break;
        case 4:
            // bullet rate
            ship.bulletRate -= 2;
            if (ship.bulletRate < 1) {
                ship.bulletRate = 1;
            }
            break;
        case 5:
            // max storage
            ship.maxStorage += 20 * lvl;
            break;
        case 6:
            // collection distance
            ship.collectDistance += 50;
            // try faster collection
            if (ship.collectDelay > 0) {
                ship.collectDelay = 0;
            }
            break;
        case 7:
            // ship deceleration
            ship.breakSpeed += 0.02;
            break;
        case 8:
            // bullet damage
            ship.baseDamage += 2;
            break;
        case 9:
            // bullet distance
            ship.bulletLife += 20;
            break;
    }
    setAudioSource(6);
}

// *****************
// utility functions
// *****************

function moveShip() {
    // move ship
    if (!ship.dead && lives > 0) {
        // fire
        if (ship.bulletTimer > 0) {
            ship.bulletTimer --;
        }
        if (spaceBar) {
            // don't count enemy bullets agiast ship max
            let m = 0;
            for (let b in bullets) {
                if (b.fromShip) {
                    m ++;
                }
            }
            if (m < ship.maxBullets) {
                if (ship.bulletTimer < 1) {
                    setAudioSource(0);
                    ship.bulletTimer = ship.bulletRate;
                    bullets.push(new Bullet(ship, ship.rot, ship.x + 20, ship.y + 20));
                    // rainbow bullets
                    colorCycle = (colorCycle += 1) % 8;
                }
            }
        }

        // ship rotation
        if (left) {
            ship.rot = (ship.rot -= ship.rotSpeed) % 360;
            sctx.rotate(-ship.rotSpeed * Math.PI / 180);
            if (ship.rot < 0) {
                ship.rot = 360 + ship.rot;
            }
        }

        if (right) {
            ship.rot = (ship.rot += ship.rotSpeed) % 360;
            sctx.rotate(ship.rotSpeed * Math.PI / 180);
        }

        if (!ship.fuelRelatedDeath) {
            if (ship.flightModel == 0) { // car style flight
                // ship breaking
                if (down) {
                    ship.speed -= ship.breakSpeed;
                    if (ship.speed < 0) {
                        ship.speed = 0;
                    }   
                }
                // ship speed up
                if (up && ship.fuelTotal > 0) {
                    if (ship.speed < ship.maxSpeed) {
                        ship.speed += ship.acceleration;
                    }
                    ship.fuelCon = ship.storageTotal/800;
                    ship.fuelTotal -= ship.fuelCon;
                    ship.fuelStat += ship.fuelCon;
                    if (ship.fuelTotal < 0) {
                        ship.fuelTotal = 0;
                    }
                } else {
                    if (ship.speed > 0) {
                        ship.speed -= 0.01;
                    } else {
                        ship.speed = 0;
                    }
                }
            } else {
                // classic asteroids flight
                // thrust
                if (up && ship.fuelTotal > 0) {

                    const angle = ship.rot * Math.PI / 180;

                    ship.velX += Math.cos(angle) * ship.acceleration;
                    ship.velY += Math.sin(angle) * ship.acceleration;

                    // Optional speed cap
                    const speed = Math.hypot(ship.velX, ship.velY);
                    if (speed > ship.maxSpeed) {
                        ship.velX = (ship.velX / speed) * ship.maxSpeed;
                        ship.velY = (ship.velY / speed) * ship.maxSpeed;
                    }

                    ship.fuelCon = ship.storageTotal/800;
                    ship.fuelTotal -= ship.fuelCon;
                    ship.fuelStat += ship.fuelCon;
                    if (ship.fuelTotal <= 0) {
                        ship.fuelTotal = 0;
                    }
                }
                // reverse thrust (not in original Asteroids)
                if (down) {
                    const angle = ship.rot * Math.PI / 180;

                    ship.velX -= Math.cos(angle) * ship.breakSpeed * 0.5;
                    ship.velY -= Math.sin(angle) * ship.breakSpeed * 0.5;
                }

            }
        }
        moveEntity(ship);

        asteroids.forEach(roid => {
            // ship & asteroid collision
            if (collision(ship, roid)) {
                //console.log(!roid.large && ship.shield)
                if (!roid.large && ship.shield) {
                    // survive collision with small roids at expense of shield
                    ship.shield = false;
                    ship.shake = 9;
                    roid.health = 0;
                    killRoid(roid);
                }  else {
                    setAudioSource(3);
                    ship.shake = Math.min(50,ship.fuelTotal/4);
                    ship.dead = true;
                    ship.deadCounter = 120;
                    ship.speed = 0;
                    ship.velX = 0;
                    ship.velY = 0;
                    speak("Ship destroyed");
                    msgTimer = 300;
                    msgTimerMsg = "Ship destroyed";
                    let r = ship.fuelTotal;
                    let x1 = ship.x + ship.hbOffset1 + (ship.hbOffset2/2);
                    let y1 = ship.y + ship.hbOffset1 + (ship.hbOffset2/2);
                    for (let i = 0; i < ship.storage.length; i++) {
                        if (ship.storage[i] > 0) {
                            // consere only part of resources in storage on death
                            let r = getRandomInt(ship.storage[i]);
                            // any break them up
                            for (let j = 0; j < Math.ceil(r/4); j++) {
                                resources.push(new Resource(i, x1, y1, 2+getRandomInt(3)));
                            }
                            ship.storage[i] = 0;
                        }
                    }
                    ship.storageTotal = 0;
                    for (let i = 0; i < r; i++) {
                        debrisArray.push(new Debri(x1, y1, 'ship'));
                    }
                }
                
            }
            // enemy & asteroid collision
            enemies.forEach(e => {
                if (e.type == 'worm') {
                    let c1 = roid.hbOffset1+(roid.hbOffset2/2);
                    let c2 = e.hbOffset1+(e.hbOffset2/2);
                    let d = distance2D({x:e.x+c2, y:e.y+c2},{x:roid.x+c1, y:roid.y+c1});
                    if (d < e.closestDist && d < e.senseDist) {
                        e.closestDist = d;
                        //console.log("distance",d)
                        e.chasing = true;
                        if (e.speed < e.maxSpeed) {
                            e.speed += e.acceleration;
                        }
                        e.rot = angle360(e.x+c2, e.y+c2, roid.x+c1, roid.y+c1);
                        e.spin += 240/d;
                    } else if (!e.chasing) {
                        if (e.speed > e.normalSpeed) {
                            e.speed -= e.acceleration;
                            if (e.speed < e.normalSpeed) {
                                e.speed = e.normalSpeed;
                            }
                        } else if (e.speed < e.normalSpeed) {
                            e.speed += e.acceleration;
                            if (e.speed > e.normalSpeed) {
                                e.speed = e.normalSpeed;
                            }
                        }
                    }
                }
                if (collision(roid,e)) {
                    e.spin += 240/distance2D(e, roid);
                    if (e.type == 'worm') {
                        // suck into maw
                        let c1 = roid.hbOffset1+(roid.hbOffset2/2);
                        let c2 = e.hbOffset1+(e.hbOffset2/2);
                        roid.rot = angle360(roid.x+c1, roid.y+c1, e.x+c2, e.y+c2);
                        let d = distance2D({x:e.x+c2, y:e.y+c2},{x:roid.x+c1, y:roid.y+c1});
                        if (
                            roid.x+c1 > e.x+c2-4 &&
                            roid.x+c1 < e.x+c2+4 &&
                            roid.y+c1 > e.y+c2-4 &&
                            roid.y+c1 < e.y+c2+4
                        ) {
                            e.chasing = false;
                            let dr;
                            if (roid.large) {
                                dr = 6;
                                e.tailNumOfSeg += 3;
                            } else {
                                dr = 3;
                                e.tailNumOfSeg += 1;
                            }
                            // poop mines when eating roids
                            if (e.childSegments.length > 0 && enemies.length < 10) {
                                e.excrete.push(0);
                                //let s = e.childSegments[e.childSegments.length-1];
                                //let m = new mobile(s.x-40,s.y-40,"mine");
                                //m.color = '#ff9d00';
                                //enemies.push(m);
                                ship.shake = 5;
                            }
                            for (let i = 0; i < dr; i++) {
                                let deb = new Debri(roid.x+c1, roid.y+c1, "none");
                                deb.color = roid.color;
                                debrisArray.push(deb);
                            }
                            deadAsteroids.push(roid);
                            asteroids = asteroids.filter(r => !deadAsteroids.includes(r));
                            deadAsteroids = [];
                            
                            setAudioSource(4);
                            let r = getRandomInt(2)
                            for (let i=0; i<r; i++) {
                                // keep adding asteriods
                                asteroids.push(new Asteroid());
                            }
                        }
                    } else {
                        setAudioSource(4);
                        if (enemies.length <= 1) {
                            // set timer for new mobile
                            //ship.money += 50;
                            respawnTimer = 50 + getRandomInt(200);
                        }
                        if (e.type == "mine") {
                            roid.health = 0;
                            killRoid(roid);
                        }
                        deadEnemies.push(e);
                        let r = getRandomInt(5) + 5;
                        let x1 = e.x + e.hbOffset1 + (e.hbOffset2/2);
                        let y1 = e.y + e.hbOffset1 + (e.hbOffset2/2);
                        for (let i = 0; i < r; i++) {
                            debrisArray.push(new Debri(x1, y1, 'e1'));
                        }
                        enemies = enemies.filter(e => !deadEnemies.includes(e));
                        deadEnemies = [];
                    }
                }
                asteroids = asteroids.filter(r => !deadAsteroids.includes(r));
                deadAsteroids = [];
            });

            // collide with other asteroids
            if (roid.coolDown > 0) {
                roid.coolDown --;
            }
            asteroids.forEach(roid2 => {
                if (
                    roid !== roid2 &&
                    collision(roid, roid2) &&
                    roid.coolDown == 0
                ) {
                    if (roid.large && roid2.large) {
                        killRoid(roid);
                        killRoid(roid2);
                        ship.shake = 10;
                        roid.health = 0;
                        roid2.health = 0;
                    } else {
                        if (!roid.large) {
                            killRoid(roid);
                            ship.shake = 2;
                            roid.health = 0;
                        }
                        if (!roid2.large) {
                            killRoid(roid2);
                            ship.shake = 2;
                            roid2.health = 0;
                        }
                    }
                    
                }
            });
            asteroids = asteroids.filter(r => !deadAsteroids.includes(r));
            deadAsteroids = [];
        });
    }
}

function changePrices(loc) {
    if (loc.type == 'fuel') {
        loc.fuelPrice += getRandomInt(2) - 1;
        if (loc.fuelPrice < 1) {
            loc.fuelPrice = 1;
        }
    } else {
        for (let i = 0; i < loc.priceList.length; i++) {
            let r = getRandomInt(10);
            if (r == 1) {
                loc.priceList[i] = loc.priceList[i] + getRandomInt(20) - 10;
            }
        }
    }
}

function collision(e, t) {
    // only calculate if close enough to hit
    if (distance2D(e, t) <= e.hbOffset2 + (t.hbOffset2 * 2)+e.hbOffset1+t.hbOffset1) {
        let p = [e.x + e.hbOffset1, e.y + e.hbOffset1, 
                e.x + e.hbOffset1, e.y + e.hbOffset1 + e.hbOffset2,
                e.x + e.hbOffset1 + e.hbOffset2, e.y + e.hbOffset1,
                e.x + e.hbOffset1 + e.hbOffset2, e.y + e.hbOffset1 + e.hbOffset2];
        for (let i = 0; i < 8; i+=2) {
            if (p[i] > t.x + t.hbOffset1 && 
                p[i+1] > t.y + t.hbOffset1 &&
                p[i] < t.x + t.hbOffset1 + t.hbOffset2 &&
                p[i+1] < t.y + t.hbOffset1 + t.hbOffset2) {
                    return true;
            }
        }
    }
}

function genMapLocations() {
    for (j = 0; j < mapLocations.length; j++ ) {
        let c = 0;
        for (let i = 0; i < constellationStarsArrays[j].length/2; i++) {
            t = 'sector';
            if (i == 2) {
                t = 'upgrade';
            } else if (i == 4) {
                t = 'warp';
            } else if (i == 5) {
                t = 'trade';
            } else if (i == 7) {
                t = 'fuel';
            } else if (i == 9) {
                // constellations switch
                switch (j) {
                    case 0:
                        t = 'boss';
                        break;
                    default:
                        t = 'sector';
                }
            }
            mapLocations[j].push(new MapLocation(t,i*2, j, c));
            c++;
        }
    }
}

function newBossArea() {
    asteroids = [];
    enemies = [];
    bullets = [];
    ship.velX = 0;
    ship.velY = 0;
    ship.newLocDelay = 120;

    for (let i=0; i<8; i++) {
        asteroids.push(new Asteroid(false, getRandomInt(getWidth()),getRandomInt(getHeight()), false));
    }
    // add more bosses in other constellations
    if (true){//constellation == 0) {
        enemies.push(new mobile(getWidth()/4, getHeight()/2, "worm"))
        enemies.push(new mobile((getWidth()/4)*3, getHeight()/2, "worm"))
    }

}

function newAstroidField() {
    if (
        mapLocations[constellation][curMapLoc].type == "boss" &&
        !mapLocations[constellation][curMapLoc].bossKilled
    ) {
        newBossArea();
        return;
    }
    asteroids = [];
    enemies = [];
    bullets = [];
    ship.velX = 0;
    ship.velY = 0;
    ship.newLocDelay = 120;
    //resources = []; // needed? 

    //enemies.push(new mobile(300, 300, "worm"))
    //enemies.push(new mobile(1600, 1600, "worm"))
    let r;
    if (mapLocations[constellation][curMapLoc].isHostile) {
        let e = new mobile();
        enemies.push(e); // 0,0 = radom x,y along width height
        // if hostile also throw down a rand number of mines
        let t = (getRandomInt(3)+1)*((constellation/6)+1);
        for (let i = 0; i < t; i++) {
            let e = new mobile(0,0,"mine");
            enemies.push(e)
        }
        r = getRandomInt(7) + 1;
    } else {
        r = getRandomInt(15) + 1;
    }
    for (let i=0; i<r; i++) {
        asteroids.push(new Asteroid(true,0,0,false));
    }
}

function angle360(cx, cy, ex, ey) {
    var theta = angle(cx, cy, ex, ey); // range (-180, 180]
    if (theta < 0) theta = 360 + theta; // range [0, 360)
    return theta;
}

function angle(cx, cy, ex, ey) {
    var dy = ey - cy;
    var dx = ex - cx;
    var theta = Math.atan2(dy, dx); // range (-PI, PI]

    /*let ugh = 0;
    if (16 - getRandomInt(12) > 15) {
        ugh = getRandomInt(6);
    }*/
    //theta *= (180 + ugh) / Math.PI; // rads to degs, range (-180, 180]
    theta *= 180 / Math.PI; // rads to degs, range (-180, 180]
    return theta;
}

function getRandomInt(max) {
    return Math.floor(Math.random() * max);
}

function shuffle(array) {
    let t,r,l;
    l = array.length-1;
    while (l) {
        r = Math.floor(Math.random() * l)
        t = array[r]
        array[r] = array[l];
        array[l] = t;
        l--;
    }
}

function distance2D(e1, e2) {
    let x1 = e1.x;
    let y1 = e1.y;
    let x2 = e2.x;
    let y2 = e2.y;
    return Math.hypot(x2 - x1, y2 - y1);
}

function distanceWarper(e) {
    let x1 = e.x;
    let y1 = e.y;
    let x2 = e.tx;
    let y2 = e.ty;
    return Math.hypot(x2 - x1, y2 - y1);
}

function getWidth() {
    // multi-browser support
    if (self.innerWidth) {
      return self.innerWidth;
    }
    if (document.documentElement && document.documentElement.clientWidth) {
      return document.documentElement.clientWidth;
    }
    if (document.body) {
      return document.body.clientWidth;
    }
  }

  function getHeight() {
    if (self.innerHeight) {
      return self.innerHeight;
    }
    if (document.documentElement && document.documentElement.clientHeight) {
      return document.documentElement.clientHeight;
    }
    if (document.body) {
      return document.body.clientHeight;
    }
  }

  function doResize() {
    c.width = getWidth() - 50;
    c.height = getHeight() - 30;
  }

  function scaleFont(s, f) {
    return (c.width * s) + "px " + f;                     
  }

  async function setAudioSource(sfxId) {
    if (!audioEnabled || stage == 0) {
        return;
    }
    url = "./sounds/" + sfx[sfxId] + ".mp3";
    const audio = new Audio();
    audio.crossOrigin = "anonymous";
    audio.src = url;
    //audio.load();
    audio.play();
}

function playMusic() {
    const urls = [
        "https://archive.org/download/modo-radio/MUSIC%20GEMS%20%28Collection%201%29%20%5Belectro%2C%20techno%2C%20acid%2C%20idm%5D.mp3",
    "https://archive.org/download/modo-radio/MUSIC%20GEMS%20%28Collection%202%29%20%5BDrone%2C%20Breaks%2C%20dark%20ambient%2C%20noise%2C%20glitch%5D.mp3",
    "https://archive.org/download/modo-radio/MUSIC%20GEMS%20%28Collection%203%29%20%5Belectro%2C%20idm%2C%20breakbeat%2C%20acid%5D.mp3",
    "https://archive.org/download/modo-radio/MUSIC%20GEMS%20%28Collection%204%29%20%5BDark%20Music%2C%20glitch%2C%20Drone%2C%20space%20noises%2C%20ambient%5D.mp3",
    "https://archive.org/download/modo-radio/MUSIC%20GEMS%20%28Collection%205%29%5BHypnotic%20Deep%20Ambient%20Techno%20Abstract%20Dub-step%5D.mp3",
    "https://archive.org/download/earth.ambient/01-Earth.ambient.mp3",
    "https://archive.org/download/ocean.ambient/01-Ocean.ambient.mp3",
    "https://archive.org/download/paokala-trance-mix-2008/Paokala-Trance_mix_2008.mp3",
    "https://archive.org/download/TheOrb-PlaygroundMix/PlaygroundMix.mp3",
    "https://archive.org/download/astral_projection-unmixed-vinyl-2000/A1-Axis%20V0.99.mp3",
    "https://archive.org/download/astral_projection-unmixed-vinyl-2000/A2-Dancing%20Galaxy%20%28on%20A%20Mission%20Remix%29.mp3",
    "https://archive.org/download/astral_projection-unmixed-vinyl-2000/B1-Virtual%20Booster.mp3",
    "https://archive.org/download/astral_projection-unmixed-vinyl-2000/B2-Searching%20For%20UFO%27s%20%28Bright%20Light%20Remix%29.mp3",
    "https://archive.org/download/astral_projection-unmixed-vinyl-2000/C1-Life%20On%20Mars%20%28Domestic%20Remix%29.mp3",
    "https://archive.org/download/astral_projection-unmixed-vinyl-2000/C2-Electrostatic.mp3",
    "https://archive.org/download/dj-phaze-chillout-trance-mix/DJ%20Phaze%20-%20Chillout%20Trance%20mix.mp3",
    "https://archive.org/download/EpicAmbientMixPart2/Epic%20Ambient%20Mix%20Part%202.mp3",
    "https://archive.org/download/dj-foil-summer-03/Dj%20Foil%20-%20Summer%2003.mp3",
    "https://archive.org/download/ultima-thule-735/UT_735_56k.mp3",
    "https://archive.org/download/seramind-audioscenarion-010/Seramind%20-%20Audioscenarion%20010.mp3",
    "https://archive.org/download/Substak-MonokrakDeepMix/Substak-Monokrak.mp3",
    "https://archive.org/download/acidplanet-audio-01244591/01244591.mp3",
    "https://archive.org/download/pitch-up-my-dub-selectah-2-radial-wholeness_202007/Pitch%20Up%20My%20Dub%20Selectah%202%20-%20Radial%20Wholeness.mp3",
    "https://archive.org/download/03.-einstein-on-the-beach-act-i-scene-2-trail/Glass__Einstein_On_The_Beach/02.%20Einstein%20on%20the%20Beach_%20Act%20I%2C%20Scene%201%20-%20Train.mp3",
    "https://archive.org/download/03.-einstein-on-the-beach-act-i-scene-2-trail/Glass__Einstein_On_The_Beach/03.%20Einstein%20on%20the%20Beach_%20Act%20I%2C%20Scene%202%20-%20Trail.mp3",
    "https://archive.org/download/03.-einstein-on-the-beach-act-i-scene-2-trail/Glass__Einstein_On_The_Beach/06.%20Einstein%20on%20the%20Beach_%20Act%20II%2C%20Scene%202%20-%20Night%20Train.mp3",
    "https://archive.org/download/03.-einstein-on-the-beach-act-i-scene-2-trail/Glass__Einstein_On_The_Beach/08.%20Einstein%20on%20the%20Beach_%20Act%20III%2C%20Scene%201%20-%20Trail%20_%20Prison.mp3",
    "https://archive.org/download/03.-einstein-on-the-beach-act-i-scene-2-trail/Glass__Einstein_On_The_Beach/09.%20Einstein%20on%20the%20Beach_%20Act%20III%2C%20Scene%202%20-%20Dance%202%20_Field%20with%20Spaceship_.mp3",
    "https://archive.org/download/03.-einstein-on-the-beach-act-i-scene-2-trail/Glass__Einstein_On_The_Beach/11.%20Einstein%20on%20the%20Beach_%20Act%20IV%2C%20Scene%201%20-%20Building.mp3",
    "https://archive.org/download/03.-einstein-on-the-beach-act-i-scene-2-trail/Glass__Einstein_On_The_Beach/13.%20Einstein%20on%20the%20Beach_%20Act%20IV%2C%20Scene%203%20-%20Spaceship.mp3",
    "https://archive.org/download/03.-einstein-on-the-beach-act-i-scene-2-trail/Glass__Einstein_On_The_Beach/14.%20Einstein%20on%20the%20Beach_%20Knee%20Play%205.mp3",
    "https://archive.org/download/ray-lynch-deep-breakfast/01%20-%20Celestial%20Soda%20Pop.mp3",
    "https://archive.org/download/ray-lynch-deep-breakfast/02%20-%20The%20Oh%20of%20Pleasure.mp3",
    "https://archive.org/download/ray-lynch-deep-breakfast/03%20-%20Falling%20in%20the%20Garden.mp3",
    "https://archive.org/download/ray-lynch-deep-breakfast/04%20-%20Your%20Feeling%20Shoulders.mp3",
    "https://archive.org/download/ray-lynch-deep-breakfast/04%20-%20Your%20Feeling%20Shoulders.mp3",
    "https://archive.org/download/ray-lynch-deep-breakfast/06%20-%20Kathleen%27s%20Song.mp3",
    "https://archive.org/download/ray-lynch-deep-breakfast/07%20-%20Pastorale.mp3",
    "https://archive.org/download/philip-glass-koyaanisqatsi/Koyaanisqatsi%20%28Original%20Soundtrack%29/01%20Koyaanisqatsi.mp3",
    "https://archive.org/download/philip-glass-koyaanisqatsi/Koyaanisqatsi%20%28Original%20Soundtrack%29/02%20Vessels.mp3",
    "https://archive.org/download/philip-glass-koyaanisqatsi/Koyaanisqatsi%20%28Original%20Soundtrack%29/03%20Cloudscape.mp3",
    "https://archive.org/download/philip-glass-koyaanisqatsi/Koyaanisqatsi%20%28Original%20Soundtrack%29/04%20Pruit%20Igoe.mp3",
    "https://archive.org/download/philip-glass-koyaanisqatsi/Koyaanisqatsi%20%28Original%20Soundtrack%29/05%20The%20Grid.mp3",
    "https://archive.org/download/philip-glass-koyaanisqatsi/Koyaanisqatsi%20%28Original%20Soundtrack%29/06%20Prophecies.mp3"
    //"https://archive.org/download/skream-essential-mix-17th-june-2007/Skream%20BBC%20Radio%201%20Essential%20Mix%2017th%20June%202007.mp3"
    //"https://archive.org/download/NinjaGaijinGuardiansOfSunshineJUNGLE27May2014/Ninja_Gaijin_-_Guardians_of_Sunshine_%28JUNGLE-27May2014%29.mp3",
    //"https://archive.org/download/CriteriaForFailureLiveMixAtKuznetskiyMost/Criteria%20For%20Failure%20-%20%20Live%20mix%20at%20Kuznetskiy%20Most.mp3",
    //"https://archive.org/download/dj-combo-ragga-jungle-bass-action-1/DJ%20Combo%20-%20Ragga%20Jungle%20Bass%20Action%201.mp3",
    //"https://archive.org/download/Sinapz-liquidLightMix3/LiquidLight3.mp3"
    ];
    const r = getRandomInt(urls.length);
    const audio = new Audio();
    audio.crossOrigin = "anonymous";
    audio.src = urls[r];
    audio.load();
    audio.addEventListener('ended', function() {
        backgroudMusic = null;
        playMusic();
    });
    bgmTimer = 500;
    backgroudMusic = audio;
    audio.play();
}

function speak(text, queue = true, voice = 0) {
    //console.log("speak",text)
    if (!audioEnabled) {
        return;
    }
    
    if (!queue) {
        window.speechSynthesis.cancel();
    }

    const utterance = new SpeechSynthesisUtterance(text);

    utterance.onend = function(event) {
        // Speech finished
    };

    //console.log("voices:",voices)
    if (voices?.length > 0) {

        let selectedVoice = Math.floor(Math.random() * voices.length);

        if (voice != 0) {
            selectedVoice = voice;
        }
        if (
            selectedVoice >= 0 &&
            selectedVoice < voices.length
        ) {
            utterance.voice = voices[selectedVoice];
            window.speechSynthesis.speak(utterance);
        } else {
            console.log(
                'selected voice not available'
            );
        }
    }


    // load voices for chromium broswers, safari is done during init;
    window.speechSynthesis.onvoiceschanged = () => {
        voices = window.speechSynthesis.getVoices();
    }
}

function getNearestLoc(e) {
    // 90 degree cardnal checks
    const c = mapLocations[constellation][curMapSel]; // current
    const dr = ["ArrowLeft","ArrowUp","ArrowRight","ArrowDown"];
    let ind = dr.indexOf(e.key);
    const q = [135, 225, 315, 45];
    let f = (ind == 3) ? q[0] : q[ind+1];
    let t = -1;
    let closestDistance = 9999;

    for (let i = 0; i < mapLocations[constellation].length; i++) {
        let d = mapLocations[constellation][i]; // dest
        let a = angle360(c.x, c.y, d.x, d.y);
        
        let r = false;
        if (ind == 2) {
            // requires OR
            if (
                a > q[2] - ship.mapDirOff ||
                a < q[3] + ship.mapDirOff
            ) {
                r = true;
            }
        } else if (
            a > q[ind] - ship.mapDirOff &&
            a < f + ship.mapDirOff
        ) {
            r = true;
        }

        if (r && curMapSel != i) {
            let dist = distance2D(c, d);
            if (dist != 0 && dist < closestDistance) {
                closestDistance = dist;
                t = i;
            }
        }
    }
    
    // Check 180 degrees as a backup if noting was found in 90
    if (t == -1) {
        for (let i = 0; i < mapLocations[constellation].length; i++) {
            let r = false;
            if (curMapSel != i) {
                let d = mapLocations[constellation][i]; // dest
                switch (e.key) {
                    case "ArrowLeft":
                        if (c.x > d.x) {
                            r = true;
                        }
                        break;
                    case "ArrowUp":
                        if (c.y > d.y) {
                            r = true;
                        }
                        break;
                    case "ArrowRight":
                        if (c.x < d.x) {
                            r = true;
                        }
                        break;
                    case "ArrowDown":
                        if (c.y < d.y) {
                            r = true;
                        }
                        break;
                    default:
                        r = false;
                }

                if (r) {
                    let dist = Math.abs(distance2D(c, d));
                    // to do: const 0, not working to loc 0 from loc 1
                    //console.log(d.name, i, curMapSel, dist, a)
                    if (dist < closestDistance) {
                        //console.log(d.name, i, curMapSel, dist, a)
                        closestDistance = dist;
                        t = i;
                    }
                }
            }
        }
    }
    return t;
}

function calculateNewPoint(x1, y1, angle, length) {
    const radians = angle * (Math.PI / 180);
    const x2 = x1 + length * Math.cos(radians);
    const y2 = y1 + length * Math.sin(radians);
    return { x: x2, y: y2 };
}