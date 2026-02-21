let frames = 0;
///////////////loadSprite/////////////
let sprites = {}
let assetsStillLoading = 0
let dinoRun0Image = new Image();
    dinoRun0Image.src = "./imgs/dino-run-0.png";
let dinoRun1Image = new Image();
    dinoRun1Image.src = "./imgs/dino-run-1.png";
let dinoStationaryImage = new Image();
    dinoStationaryImage.src = "./imgs/dino-stationary.png";
function loadSprite(fileName) {
    assetsStillLoading ++;
    assetsStillLoading ++;
    assetsStillLoading ++;
    assetsStillLoading ++;
 

    let spriteImage = new Image();
    spriteImage.src = "./imgs/" + fileName;


    spriteImage.addEventListener("load", function(){
        assetsStillLoading --;
    })
    dinoRun0Image.addEventListener("load", function(){
        assetsStillLoading --;
    })
    dinoRun1Image.addEventListener("load", function(){
        assetsStillLoading --;
    })
    dinoStationaryImage.addEventListener("load", function(){
        assetsStillLoading --;
    })

    return spriteImage;
}

function loadAssets(callback) {
    sprites.background = loadSprite("ground.png")
    sprites.dino = loadSprite("dino-stationary.png")
    sprites.cactus = loadSprite("cactus.png")
    sprites.dinoLose = loadSprite("dino-lose.png")
    sprites.dinoRun0 = dinoRun0Image;
    sprites.dinoRun1 = dinoRun1Image;
    sprites.dinoStayed = dinoStationaryImage;

    assetsLoadingLoop(callback);
}

function assetsLoadingLoop(callback) {
    if (assetsStillLoading) {
        requestAnimationFrame(assetsLoadingLoop.bind(this, callback))
    } else {
        callback();
    }
}
/////////////States////////////
function States() {
    this.current = 0
    this.getready = 0
    this.game = 1
    this.gameover = 2
}

let states = new States();
///////////////vectorDataBase////////////////
function Vector(sx = 0,sy = 0,w = 0,h = 0,x = 0,y = 0,dx = 0,dy = 0) {
    this.sx = sx
    this.sy = sy
    this.w = w
    this.h = h
    this.x = x
    this.y = y
    this.dx = dx
    this.dy = dy
}
///////////////clickHandller///////////////
    document.addEventListener("keydown", function(e){
        if (e.which == 32) {
            switch (states.current) {
                case states.getready:
                    states.current = states.game;
                    gameworld.dino.bounce();

                    setTimeout(function(){
                        mycanvas.cvs.style.width = "600px";
                        mycanvas.cvs.width = 600;
                        gameworld.dino.dinosizes.x = 25;
                        gameworld.draw();
                    }, 650);
                    break;
                case states.game:  
                    gameworld.dino.bounce();
                    break;
                default:
                    states.current = states.game;
                    gameworld.score.mainScore = 0;
                    gameworld.cactuses.cactusSizes = [];
                    break;
            }
        }
    });
/////////////////canvasObject///////////////////////
function Canvas() {
    this.cvs = document.getElementById("canvas")
    this.ctx = this.cvs.getContext("2d")
}
    Canvas.prototype.clear = function () {
        this.ctx.clearRect(0,0, this.cvs.clientWidth,this.cvs.clientHeight)
    }

    Canvas.prototype.drawImageFUNC = function (image,position = new Vector()) {
        this.ctx.drawImage(image,position.sx,position.sy,position.w,position.h,position.x,position.y,position.dx,position.dy)
    }

let mycanvas = new Canvas();
//////////////bgGround//////////////////////
function Ground(os) {
    this.groundsizes = new Vector(0,0,2399,24,0,mycanvas.cvs.clientHeight-25,600,18)
    this.groundsizes2 = new Vector(0,0,2399,24,600,mycanvas.cvs.clientHeight-25,600,18)
    this.os = os
}

    Ground.prototype.update = function(){
        if (states.current == states.game) {
            this.groundsizes.x -= this.os
            this.groundsizes2.x -= this.os
        }

        if (this.groundsizes.x + this.groundsizes.dx <= 0) {
            this.groundsizes.x = this.groundsizes2.x + this.groundsizes2.dx;
        }

        if (this.groundsizes2.x + this.groundsizes2.dx <= 0) {
            this.groundsizes2.x = this.groundsizes.x + this.groundsizes.dx;
        }
    }

    Ground.prototype.draw = function(){
        mycanvas.drawImageFUNC(sprites.background,this.groundsizes)
        mycanvas.drawImageFUNC(sprites.background,this.groundsizes2)
    }    
//////////////dino//////////////////////////////
function Dino() {
    this.animation = [
        dinoRun0Image,
        dinoStationaryImage,
        dinoRun1Image,
        sprites.dinoLose
    ];
    this.animationIndex = 0;
    this.speed = 0;
    this.gravity = .53;
    this.jump = 9;
    this.onGround = true;
    this.dinosizes = new Vector(0,0,88,94,2,mycanvas.cvs.clientHeight-60,44,47)
}    

    Dino.prototype.update = function(){
        let period = 4;
        this.animationIndex += frames % period == 0 ? 1 : 0;
        this.animationIndex = this.animationIndex % 3
        

        if (states.current == states.getready) {
            this.dinosizes.y = 94;
        }else if(states.current == states.game){
                this.speed += this.gravity;
                this.dinosizes.y += this.speed;

                if(this.dinosizes.y >= 94){
                    this.dinosizes.y = 94;
                    this.speed = 0; 
                    this.onGround = true;
                }
        }
        if (this.speed > this.jump) {
            this.dinosizes.y = 94;
        }
        if (this.dinosizes.y <= 0) {
            this.speed = this.gravity;
        }
        
    }

    
    Dino.prototype.draw = function(){
        if (states.current == states.gameover) {
            mycanvas.ctx.font = "30px Arial";
            mycanvas.ctx.fillText("GAME OVER", 200, 50);
            this.dinoRuns = sprites.dinoLose;
        } else if (states.current == states.getready) {
            this.dinoRuns = this.animation[1];
        } else if (this.dinosizes.y < 94) {
            this.dinoRuns = this.animation[1];
        } else {
            this.dinoRuns = this.animation[this.animationIndex];
        }
        
        mycanvas.drawImageFUNC(this.dinoRuns,this.dinosizes)
    }
    

    Dino.prototype.bounce = function bounce() {
        if (this.onGround) {
            this.speed = -this.jump;
            this.onGround = false;
        }
        
    }
///////////Cactuses section///////////////////////
    function Cactuses(os) {
        this.cactusSizes = []
        this.os = os;
        this.minGap = 40;
        this.maxGap = 150;
        this.counter = 0;
        this.getRandomPosition = Math.floor(Math.random() * (this.maxGap - this.minGap +1) +this.minGap)
    }
    Cactuses.prototype.update = function(){
        if(states.current != states.game)return;

        this.counter++;

            if (this.counter >= this.getRandomPosition) {
            let v = new Vector(0,0,34,70,600,mycanvas.cvs.clientHeight-55,20,38)
            this.cactusSizes.push(v);

            
            this.getRandomPosition = Math.floor(Math.random() * (this.maxGap - this.minGap +1) +this.minGap)
            this.counter = 0;
            }
            if (states.current == states.game) {
                for(let i = 0;i < this.cactusSizes.length;i++){
                    this.cactusSizes[i].x -= this.os;   
                }
            }
            
            for (let i = 0; i < this.cactusSizes.length; i++) {
                let cactus = this.cactusSizes[i];
                let dino = gameworld.dino.dinosizes;
            
                if (
                    dino.x < cactus.x + cactus.dx &&       
                    dino.x + dino.dx > cactus.x &&          
                    dino.y < cactus.y + cactus.dy &&        
                    dino.y + dino.dy > cactus.y          
                ) {
                    states.current = states.gameover;
                }

                if (cactus.x + cactus.dx < 0) {
                    this.cactusSizes.shift();
                    gameworld.score.mainScore += 1;
                    gameworld.score.best = Math.max(gameworld.score.mainScore ,gameworld.score.best);
                }
            }
    }

    Cactuses.prototype.draw = function() {
        for (let i = 0; i < this.cactusSizes.length;i++) {
            let c = this.cactusSizes[i]
            mycanvas.drawImageFUNC(sprites.cactus, c)
        }  

    }
///////////Score section//////////////////////////
    function Score(){
        this.best = 0;
        this.mainScore = 0;
    }
    Score.prototype.draw = function(){
        mycanvas.ctx.font = "15px Arial";
        mycanvas.ctx.fillText("HI", 470, 20);
        mycanvas.ctx.fillText(this.best, 510, 20);
        mycanvas.ctx.fillText(this.mainScore, 560, 20);
    }
/////////////////gameWorld//////////////
function GameWorld() {
    this.bgGround = new Ground(8);
    this.dino = new Dino();
    this.cactuses = new Cactuses(8);
    this.score = new Score();
}

GameWorld.prototype.update = function(){
    this.bgGround.update();
    this.dino.update();
    this.cactuses.update();
}

GameWorld.prototype.draw = function(){
    this.bgGround.draw();
    this.dino.draw();
    this.cactuses.draw();
    this.score.draw();
}

let gameworld = new GameWorld();
/////////////////requestAnimationFrame///////////////////////
function animate() {
    mycanvas.clear();
    gameworld.update();
    gameworld.draw();
    frames ++;
    requestAnimationFrame(animate);
}

loadAssets(animate);