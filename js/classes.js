class Talker {
    constructor(size = 10) {
        this.type = "talker";
        this.x = getWidth()/2;
        this.y = getHeight()/2;
        this.bustPath = new Path2D();
        this.bustPath.moveTo(0*size, -10*size);
        this.bustPath.lineTo(10*size, 10*size);
        this.bustPath.quadraticCurveTo(150, 10, 280, 100)
    }
}


class Mission {
    constructor(t = -1,c = -1,s = -1) {
        if (t == -1) {
            if (getRandomInt(3) == 1) {
                if (getRandomInt(2) == 1) {
                    // only allow one lzr upgrade at a time
                    let t = false;
                    for (let i = 0; i < missions.length; i++) {
                        if (missions[i].type == "lzr") {
                            t = true;
                        }
                    } 
                    if (t) {
                        this.type = "life"; 
                    } else {
                        this.type = "lzr"; 
                    }
                } else { 
                    this.type = "life";
                }
            } else {
                if (getRandomInt(2) == 1) {
                    this.type = "kill"; 
                } else { 
                    this.type = "sos";
                }
            }
            
        } else {
            this.type = t;
        }
        if (c == -1) {
            this.constellation = getRandomInt(constellationNames.length);
        } else {
            this.constellation = c;
        }
        if (s == -1) {
            this.sector = getRandomInt(mapLocations[this.constellation].length);
        } else {
            this.sector = s;
        }
        //console.log(this.sector)
        if (
            this.sector == 2 ||
            this.sector == 4 ||
            this.sector == 5 ||
            this.sector == 7
        ) {
            this.sector --;
            if (this.sector == 4) {
                this.sector --;
            }
        }
        this.colorLevel = 256;
        this.x = getRandomInt((getWidth()/4)*3)+(getWidth()/8);
        this.y = getRandomInt((getHeight()/4)*3)+(getHeight()/8);
        this.need = getRandomInt(ship.storage.length);
        this.needAmount = getRandomInt(50 * (Math.floor(this.constellation/3)+1));
        this.killNum = getRandomInt(3) + 1; 

        msgTimerMsg = "";
        if (this.type == 'kill') {
            msgTimerMsg = `MISSION: The Corpo drones in ${mapLocations[this.constellation][this.sector].name} killed my brother. Avenge me ${this.killNum} of them`;
            mapLocations[this.constellation][this.sector].isHostile = true;
            this.reward = 1500 * this.killNum * (Math.floor(this.constellation/3)+1);
        } else if (this.type == 'sos') {
            msgTimerMsg = `MISSION: A Settlment in ${mapLocations[this.constellation][this.sector].name} is desperate for ${resourceNames[this.need]} requesting ${this.needAmount} ASAP`;
            this.reward = 120 * this.needAmount * (Math.floor(this.constellation/3)+1);
        } else if (this.type == 'life') {
            msgTimerMsg = `MISSION: Compatiple ship conponents detected in ${mapLocations[this.constellation][this.sector].name}. Investigation recommended.`;
            this.needAmount = Math.floor(1025*(this.constellation/3+1));
            this.reward = 120;
        } else if (this.type == 'lzr') {
            this.needAmount = 100 + getRandomInt(500);
            if (ship.lzrLvl == 1) {
                msgTimerMsg = `MISSION: Collect the L.Z.R. Optical Mining System`;
            } else if (ship.lzrLvl == 3){
                msgTimerMsg = `MISSION: Install the Offensive upgrade for the L.Z.R. Optical Mining System`;
            } else {
                msgTimerMsg = `MISSION: Upgrade the L.Z.R. Optical Mining System to level ${ship.lzrLvl+1}`;
            }
            this.reward = 254;
        }
        msgTimer = 1000;
        this.msg = msgTimerMsg;
        this.collectionDelay = 0;
    }
}

class Ship {
    constructor(x = c.width/2, y = c.height/2) {
        this.mapDirHints = true;
        this.mapDirAdjustTimer = 0;
        this.mapDirOff = 0;
        this.nearestDirs = [-1,-1,-1,-1];
        this.rot = 0;
        this.rotSpeed = 3;
        this.newLocDelay = 0;
        this.mapControlCycle = false;
        this.x = x;
        this.y = y;
        this.fuelRelatedDeath = false;
        this.fuelCon = 0;
        this.storageWarning = true;
        this.storageWarnCoolDown = 1;
        this.fuelStat = 0;
        this.lzrLvl = 1;
        this.lzrEquip = false;
        this.lzrDistance = 120;
        this.sosColor = '#ccfcd2';
        this.killColor = '#f59b9b';
        this.lifeColor = '#03bcfa';
        this.lzrColor = '#fafaa6'
        this.drawBackgrounds = true;
        this.type = "ship";
        this.shield = true; 
        this.shieldRad = 18
        this.speed = 0;
        this.gameOverCounter = 300;
        this.curMission = -1;
        this.money = getRandomInt(1024);
        if (this.money == 256) {
            this.money = getRandomInt(9999);
        }
        this.maxFuel = 50;
        this.fuelTotal = 50;
        this.maxStorage = 20;
        this.storageTotal = 0;
        this.storage = [0,0,0,0,0,0,0,0];
        this.upgrades = [0,0,0,0,0,0,0,0,0,0]; // upgrade levels
        this.collectDistance = 100;
        this.acceleration = 0.05;
        this.breakSpeed = 0.03;
        this.maxSpeed = 2;
        this.maxBullets = 3;
        this.baseDamage = 4;
        this.comboDamage = 0;
        this.bulletColor = `rgb(255,255,255)`;
        this.bulletRate = 40; // delay before next bullet
        this.bulletTimer = 0; // cool down remaining before firing next bullet
        this.bulletLife = 100;
        this.color = `rgb(255,255,255)`;
        this.path = new Path2D();
        this.path.moveTo(0, -10);
        this.path.lineTo(10, 10);
        this.path.lineTo(-10, 10);
        this.path.lineTo(0, -10);
        this.thrustPath = new Path2D();
        this.thrustPath.moveTo(0, 11);
        this.thrustPath.lineTo(5, 15);
        this.thrustPath.lineTo(0, 18);
        this.thrustPath.lineTo(-5, 16);
        this.thrustPath.lineTo(0, 11);
        this.hbOffset1 = 10;
        this.hbOffset2 = 20;
        this.dead = false;
        this.deadCounter = 0;
        // asteroids flight model
        this.flightModel = 1;
        this.velX = 0;
        this.velY = 0;
        this.drag = 0.995; // 1 = frictionless
        this.drawBG = true;
        this.shakeX = 0;
        this.shakeY = 0;
        this.shakeMax = 20;
        this.shake = 0;
        this.shakeOn = true;
        this.showHelp = false;
        this.talker;
    }
}

class mobile {
    constructor(x = 0, y = 0, type = "enemy") {
        this.type = type;
        this.rot = getRandomInt(360);
        this.spin = 0;
        this.mineRange = 200;
        this.closestDist = 99999;
        if (x == 0 && y == 0) {
            if (type == "mine" || type == "worm") {
                this.x = getRandomInt(c.width);
                this.y = getRandomInt(c.height);
            } else {
                if (getRandomInt(2) == 1) {
                    if (getRandomInt(2) == 1) {
                        this.x = -3;
                    } else {
                        this.x = c.width + 3;
                    }
                    this.y = getRandomInt(c.height);
                } else {
                    this.x = getRandomInt(c.width);
                    if (getRandomInt(2) == 1) {
                        this.y = -3;
                    } else {
                        this.y = c.height + 3;
                    }
                }
            }
        } else {
            this.x = x;
            this.y = y;
        }
        this.speed = 1;
        this.eyeOff = getRandomInt(11);
        this.eyeDir = false;
        this.eyeCounter = 0;
        this.acceleration = 0.05;
        this.breakSpeed = 0.05;
        this.timesFired = 0;
        this.int = karma*2; // higher karma increases enemy accuracy
        this.maxSpeed = 1 + getRandomInt(4);
        this.maxBullets = getRandomInt(25);
        this.baseDamage = getRandomInt(25);
        this.bulletRate = getRandomInt(400) + 1; // delay before next bullet
        this.bulletTimer = getRandomInt(this.bulletRate); // cool down remaining before firing next bullet
        this.bulletLife = 20 + getRandomInt(200); // how far bullets travel before disapearing
        this.shotJitter = 200 + getRandomInt(100) - (this.bulletLife/10);
        if (this.shotJitter < 0) {
            this.shotJitter = 0;
        }
        let str = `rgb(${(100+(this.baseDamage*4))},${(100+(this.bulletRate/4))},${(100+(this.maxBullets/4))})`;
        //console.log(str)
        if (type == "mine") {
            this.color = '#999999';
        } else {
            this.color = str;
        }
        this.lzrCool = 25;
        let f = constellation+3;
        if (this.type == "mine") {
            this.path = new Path2D();
            this.path.moveTo(0, -20);
            this.path.lineTo(7+plusMinus(f), -7+plusMinus(f));
            this.path.lineTo(20+plusMinus(f), 0+plusMinus(f));
            this.path.lineTo(7+plusMinus(f), 7+plusMinus(f));
            this.path.lineTo(0+plusMinus(f), 20+plusMinus(f));
            this.path.lineTo(-7+plusMinus(f), 7+plusMinus(f));
            this.path.lineTo(-20+plusMinus(f), 0+plusMinus(f));
            this.path.lineTo(-7+plusMinus(f), -7+plusMinus(f));
            this.path.lineTo(0, -20);
            this.hbOffset1 = 20;
            this.hbOffset2 = 40;
            this.health = getRandomInt(4)+(5*constellation);
            this.mineThresh = getRandomInt(40) + 10
        } else if (this.type == "enemy") {
            this.path = new Path2D();
            this.path.moveTo(0, 20);
            this.path.lineTo(-20+plusMinus(5), 17+plusMinus(5));
            this.path.lineTo(-20, -17);
            this.path.lineTo(-20+plusMinus(5), -20);
            this.path.lineTo(-10, -20+plusMinus(10));
            this.path.lineTo(-10, -10+plusMinus(10));
            this.path.lineTo(-5, -10+plusMinus(20));
            this.path.lineTo(5, -10+plusMinus(20));
            this.path.lineTo(10, -10+plusMinus(10));
            this.path.lineTo(10, -20+plusMinus(10));
            this.path.lineTo(20+plusMinus(5), -20);
            this.path.lineTo(20+plusMinus(5), 17+plusMinus(5));
            this.path.lineTo(0, 20);
            this.hbOffset1 = 20;
            this.hbOffset2 = 40;
            this.health = getRandomInt(9)+(5*constellation);
        } else if (this.type == "worm") {
            this.path = new Path2D();
            this.path.arc(0, 0, 30, 0, 2 * Math.PI);
            this.path.moveTo(-25, -25);
            this.path.lineTo(25, -25);
            this.path.lineTo(25, 25);
            this.path.lineTo(-25, 25);
            this.path.lineTo(-25, -25);
            this.hbOffset1 = 0;
            this.hbOffset2 = 80;
            this.health = 15; //randomized on segment damage
            this.tailSpacing = 20;
            this.tailNumOfSeg = 5;
            this.childSegments = [];
            this.maxSpeed = 1.5;
            this.normalSpeed = 1;
            this.acceleration = 0.02;
            this.chasing = false;
            this.senseDist = 200+getRandomInt(200);
            this.excrete = [];
            this.excreteDelay = 10;
        }
        
        this.dead = 0;
        //console.log("x,y: ",this.x,this.y)
    }
}

class Warper {
    constructor(x, y, tx, ty) {
        this.x = x;
        this.y = y;
        this.speed = 0.1;
        this.maxSpeed = 0.6;
        this.tx = tx;
        this.ty = ty;
        this.color = '#FF00FF';
        this.rot = angle360(x, y, tx, ty);
        this.hbOffset1 = 0;
        this.hbOffset2 = 0;
    }
}

class MapLocation {
    constructor(type, num, constNumber, sector) {
        this.x = constellationStarsArrays[constNumber][num];
        this.y = constellationStarsArrays[constNumber][num+1];
        this.sectorNum = sector;
        this.constNumber = constNumber;
        this.type = type;
        this.visited = false;
        this.color = '#FFFFFF';
        this.resources = [];
        this.fuelPrice = 0
        this.bg = []
        this.buySell = 0;
        this.menuNum = 0;
        this.priceList = [];
        this.hasPaint = (getRandomInt(10) == 1) ? true : false;
        this.paintDelay = 30;
        this.paintCost = getRandomInt(200)+100;
        this.paintX = getRandomInt(c.width/2) + c.width/4;
        this.paintY = getRandomInt(c.height/2) + c.height/4;
        this.paintColor  = `rgb(${(getRandomInt(205)+50)},${(getRandomInt(205)+50)},${(getRandomInt(205)+50)})`;
        this.locationUpgrades = [];
        this.warpDestinations = [];
        for (let i = 0; i < 8; i++) {
            this.priceList.push(getRandomInt(30)+10);
        }
        let s = getRandomInt(50) + 5;
        // random palette for each zone
        this.palette = [
            `rgb(${getRandomInt(256)},${getRandomInt(256)},${getRandomInt(256)})`,
            `rgb(${getRandomInt(256)},${getRandomInt(256)},${getRandomInt(256)})`,
            `rgb(${getRandomInt(256)},${getRandomInt(256)},${getRandomInt(256)})`,
            `rgb(${getRandomInt(256)},${getRandomInt(256)},${getRandomInt(256)})`
        ];
        for (let i = 0; i < s; i++) {
            // build location's star background
            let r = getRandomInt(30);
            if (r == 0) {
               r = getRandomInt(70) 
            } else {
                r = 2;
            }
            this.bg.push(
                [getRandomInt(100),
                getRandomInt(100),
                this.palette[getRandomInt(this.palette.length)],
                r]
            );
            this.bg.push(getRandomInt(c.height));
        }
        this.isHostile = false;
        if (type == 'sector') {
            this.name = locationNames[getRandomInt(locationNames.length-1)];
            if (getRandomInt(10) > 4) {
                this.isHostile = true;
                //console.log(this.name, " is hostile")
            }
            let r = getRandomInt(3) + 1;
            for (let i = 0; i < r; i++) {
                let j = getRandomInt(resourceNames.length-1);
                if (!this.resources.includes(j)) {
                    this.resources.push(j);
                }
            }
        } else if (type == 'trade') {
            this.name = 'TRADING POST';
        } else if (type == 'upgrade') {
            this.name = 'UPGRADE SHOP';
            let r = getRandomInt(2) + 3;
            while (this.locationUpgrades.length < r) {
                let u = getRandomInt(possibleUpgrades.length);
                this.locationUpgrades.push(u);
            }
            this.uniqueNumbers = [...new Set(this.locationUpgrades)];
            this.locationUpgrades = [];
            this.locationUpgrades = this.uniqueNumbers;
            //console.log("this.locationUpgrades: " + this.locationUpgrades);
        } else if (type == 'fuel') {
            this.name = 'FUEL DEPOT';
            this.fuelPrice = getRandomInt(6) + 1;
        } else if (type == 'warp') {
            this.name = 'CYBER JUMP STATION';
            // define available warps for each constilation
            let availWarpArray = [1,11, 0,2, 1,3, 2,4, 3,5, 4,6, 5,7, 6,8, 7,9, 8,10, 9,11, 10,0];
            this.warpDestinations.push(availWarpArray[constNumber*2]);
            this.warpDestinations.push(availWarpArray[(constNumber*2)+1]);
        } else if (type == "boss") {
            this.isHostile = true;
            this.bossKilled = false;
            this.name = "Snake Den";
            let r = getRandomInt(3) + 1;
            this.resources.push(getRandomInt(resourceNames.length-1));
        }
    }
}

class Resource {
    constructor(type = -1, x, y, rad = -1, collectDelay = 0) {
        this.x = x - 5 + getRandomInt(10);
        this.y = y - 5 + getRandomInt(10);
        this.hbOffset1 = 0;
        this.hbOffset2 = 0;
        this.collectDelay = collectDelay;
        this.speed = 0.1 //getRandomInt(100)/500;
        this.maxSpeed = 3;
        this.rot = getRandomInt(360);
        if (rad == -1) {
            this.radius = Math.floor(getRandomInt(5 * (karma/2)) + 1);
        } else {
            this.radius = rad;
        }
        if (type == -1) {
            let loc = mapLocations[constellation][curMapLoc];
            let s = getRandomInt(loc.resources.length);
            let t = loc.resources[s];
            this.resource = t;
            this.name = resourceNames[t];
            this.color = resourceColor[t];
        } else {
            this.resource = type;
            this.name = resourceNames[type];
            this.color = resourceColor[type];
        }
    }
}

class Debri {
    constructor(x, y, type = 'ship') {
        if (type == 'ship') {
           this.color = (getRandomInt(3)==1) ? '#f2fb03' : '#f70505';
        } else if (type == 'e1') {
            this.color = (getRandomInt(3)==1) ? '#d2fc03' : '#05b2f7';
        }
        this.x = x;
        this.y = y;
        this.speed = getRandomInt(4) + (getRandomInt(100)/100) + 1;
        this.rot = getRandomInt(360);
        this.life = getRandomInt(30) + 5;
        this.hbOffset1 = 0;
        this.hbOffset2 = 0;
        this.radius = getRandomInt(3) + 1;
    }
}

class StarFieldStar {
    constructor() {
        this.color = (getRandomInt(4) == 1) ? `rgb(${getRandomInt(255)},${getRandomInt(255)},${getRandomInt(255)})` : "#FFFFFF";
        this.x = c.width/2;
        this.y = c.height/2;
        this.speed = 0.01;
        this.rot = getRandomInt(360);
        this.hbOffset1 = 0;
        this.hbOffset2 = 0;
        this.radius = 0;
    }
}

class Bullet {
    constructor(e, angle, x, y, speed = 5, fromShip = true, dam = -1, type = "noneGiven") {
        this.fromShip = fromShip;
        this.angle = angle;
        this.x = x;
        this.y = y;
        this.life = e.bulletLife;

        this.damage = getRandomInt(e.baseDamage/2) + e.baseDamage;
        if (dam != -1) {
            this.damage = dam;
        }
        if (bulletColorsEnabled) {
            this.color = bulletColors[colorCycle];
            // rainbow bullets
            colorCycle = (colorCycle += 1) % 8;
        } else if (type == "worm") {
            this.color = '#ff9d00';
        } else {
            if (fromShip) {
                this.color = ship.bulletColor; 
            } else {
                this.color = '#FFFFFF';
            }
        }
        this.speed = speed;
        this.hbOffset1 = -this.damage/3;
        this.hbOffset2 = this.damage/1.5;
    }
}

class DamageNumber {
    constructor(num, x, y) {
        this.num = num;
        this.x = x;
        this.y = y;
        this.life = 20;
        this.color = "#FFFFFF";
    }
}

function plusMinus(a) {
    let r = getRandomInt(a);
    r = r -(a/2);
    return r;
}

class Asteroid {
    constructor(large = true, x, y, sides = true) {
        this.rot = getRandomInt(360);
        if (large) {
            // large 
            this.coolDown = 0;
            if (sides) {
                if (getRandomInt(2) == 1) {
                    // start along x axis
                    this.x = getRandomInt(c.width);
                    if (getRandomInt(2) == 1) {
                        this.y = 0-40;
                    } else {
                        this.y = c.height+40;
                    }
                } else {
                    // y axis
                    this.y = getRandomInt(c.height);
                    if (getRandomInt(2) == 1) {
                        this.x = -40;
                    } else {
                        this.x = c.width+40;
                    }
                }
            } else {
                this.x = getRandomInt(c.width);
                this.y = getRandomInt(c.height);
            }
            /*/ old
            this.path = new Path2D();
            this.path.moveTo(0, -30);
            this.path.lineTo(20, -20);
            this.path.lineTo(30, 0);
            this.path.lineTo(22, 10);
            this.path.lineTo(18, 25);
            this.path.lineTo(5, 33);
            this.path.lineTo(-15, 25);
            this.path.lineTo(-25, 15);
            this.path.lineTo(-20, 5);
            this.path.lineTo(-30, -5)
            this.path.lineTo(-22, -20)
            this.path.lineTo(0, -30);
            */
           this.path = new Path2D();
            this.path.moveTo(0, -30);
            this.path.lineTo(20+plusMinus(10), -20+plusMinus(10));
            this.path.lineTo(30+plusMinus(10), 0+plusMinus(10));
            this.path.lineTo(22+plusMinus(10), 10+plusMinus(10));
            this.path.lineTo(18+plusMinus(10), 25+plusMinus(10));
            this.path.lineTo(5+plusMinus(10), 33+plusMinus(10));
            this.path.lineTo(-15+plusMinus(10), 25+plusMinus(10));
            this.path.lineTo(-25+plusMinus(10), 15+plusMinus(10));
            this.path.lineTo(-20+plusMinus(10), 5+plusMinus(10));
            this.path.lineTo(-30+plusMinus(10), -5+plusMinus(10))
            this.path.lineTo(-22+plusMinus(10), -20+plusMinus(10))
            this.path.lineTo(0, -30);

            this.hbOffset1 = 15;
            this.hbOffset2 = 50;
            this.health = getRandomInt(10)+(10* constellation);
            this.large = true;
        } else {
            // small
            this.coolDown = 120;
            this.x = x;
            this.y = y;
            this.path = new Path2D();
            this.path.moveTo(0, -15);
            this.path.lineTo(10+plusMinus(8), -10+plusMinus(8));
            this.path.lineTo(15+plusMinus(8), 0+plusMinus(8));
            this.path.lineTo(10+plusMinus(8), 10+plusMinus(8));
            this.path.lineTo(0+plusMinus(8), 15+plusMinus(8));
            this.path.lineTo(-10+plusMinus(8), 10+plusMinus(8));
            this.path.lineTo(-15+plusMinus(8), 0+plusMinus(8));
            this.path.lineTo(-10+plusMinus(8), -10+plusMinus(8));
            this.path.lineTo(0, -15);
            this.hbOffset1 = 25;
            this.hbOffset2 = 30;
            this.health = getRandomInt(5)+(5*constellation);
            this.large = false;
        }
        this.large = large;
        this.spin = getRandomInt(100)/100;
        this.speed = getRandomInt(4)+0.2;
        this.rotSpeed = this.speed+(getRandomInt(100)/100);
        this.color = '#FFFFFF';
        this.clockwise = getRandomInt(2);
        this.lzrCool = 25;
    }
}
