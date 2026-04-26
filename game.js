
const config = {
    type: Phaser.AUTO,
    width: 400,
    height: 600,
    backgroundColor: '#1b0a3b',

    

    physics: {
        default: 'arcade',
        arcade: { debug: false }
    },

    scene: { 
        preload: preload,
        create: create,
        update: update }

};

const game = new Phaser.Game(config);
let magnet;
let gears;
let nextGearTime = 0;
let grabbedItem = null;

let score = 0;
let scoreText;

let lives = 5;
let liveText;
let winStrick = 0;
let isCorrect = false;

function preload(){



//magnet




//image
this.load.image('key', 'background.png')
this.load.image('BinP', 'PlasticBin.png')
this.load.image('BinM', 'MetalBin.png')
this.load.image('Water_bottal', 'Water.png')
this.load.image('Metal', 'Metal.png')
this.load.image('belt', 'belt.png')
this.load.image('arm', 'arm.png')
}
function create(){
    //image
    this.add.image(200, 300, 'key');
    //Group
    gears = this.physics.add.group();
    let conveyorBelt = this.add.image(200, 335, 'belt');
    conveyorBelt.setDisplaySize(800, 180);
    magnet = this.physics.add.image(200, 100, 'arm');
    magnet.setDisplaySize(30, 30); 
    magnet.body.setSize(20, 20);
    this.physics.add.overlap(magnet, gears, collectGear, null, this);

    function collectGear(magnet, gear){
        
    }
    //Bins
    plasticBin = this.physics.add.staticImage(50, 530, 'BinP');
    plasticBin.setDisplaySize(150, 130);



    metalBin = this.physics.add.staticImage(350, 530, 'BinM');
    metalBin.setDisplaySize(150, 130);
    this.physics.world.setBounds(-80, 0, 900, 600);

    this.physics.world.on('worldbounds', (body) => {
    let item = body.gameObject;
    if (item && item.x < 10){
        if (score > 0){
            score -= 5;
            if (score < 0 ) score = 0;
        }

        scoreText.setText('score: ' + score);
        item.destroy();
            
        }
        
    })

    this.input.on('pointerdown', function(pointer){
        let targets = this.physics.overlapRect(pointer.x, pointer.y, 10, 10);

        gears.getChildren().forEach(item => {
            if (item.getBounds().contains(pointer.x, pointer.y)){
                grabbedItem = item;
            }
            
        });


    }, this);


    //pointer up
    this.input.on('pointerup', function(){

    
        if (grabbedItem){
            let isoverPlastic = 
            Phaser.Geom.Intersects.RectangleToRectangle(grabbedItem.getBounds(), plasticBin.getBounds());

            let isovermetal = 
            Phaser.Geom.Intersects.RectangleToRectangle(grabbedItem.getBounds(), metalBin.getBounds());
            

                if (isoverPlastic){
                    
                    if (grabbedItem.itemType === 'plastic'){
                        grabbedItem.destroy();
                        grabbedItem = null;
                        
                        updateScore(10);
                            
                        
                        
                        isCorrect = true;
                    }

                    else{
                        grabbedItem.setVelocityX(0);
                        grabbedItem.setVelocityY(200);
                        grabbedItem.disableInteractive();
                        grabbedItem.setAngularVelocity(100);
                        //grabbedItem.destroy();
                        grabbedItem = null;
                        updateScore(-5);
                        lives--;
                        if (lives <= 0){
                            lives = 0;
                            liveText.setText('Lives: ' + lives);
                            GameOver(this);
                        }
                        liveText.setText('Lives: ' + lives);
                        
                        isCorrect = false;
                        
                    }
                   }
                
                if (isovermetal){
                    if (grabbedItem.itemType === 'metal'){
                        grabbedItem.destroy();
                        grabbedItem = null;
                        updateScore(10); 
                        isCorrect = true;}
                        
                    else{
                        console.log("destroy : "+ grabbedItem.x + "," + grabbedItem.y)
                        grabbedItem.setVelocityY(200);
                        grabbedItem.setVelocityX(0);
                        grabbedItem.setAngularVelocity(100);
                        grabbedItem.disableInteractive();
                        //grabbedItem.destroy();
                        grabbedItem = null;
                        updateScore(-5);
                        lives--;
                        if (lives <= 0){
                            lives = 0;
                            liveText.setText('Lives: ' + lives);
                            GameOver(this);
                        isCorrect = false;}
                        liveText.setText('Lives: ' + lives);
                    
                }
        }
    }
                        
    if (isCorrect) {

        winStrick++;
        console.log(winStrick);

        if (winStrick === 3){
            if (lives < 5){
                lives++;
                liveText.setText('Lives: ' + lives);
                winStrick = 0;}}}
        else{winStrick = 0;}
 

                
            grabbedItem.setVelocityY(200);
            grabbedItem.setVelocityX(0);
            grabbedItem.setAngularVelocity(100);
            grabbedItem.disableInteractive();
            //grabbedItem.destroy();
            grabbedItem = null;
            updateScore(-5);
            lives--;

            if (lives <= 0){
                lives = 0;
                liveText.setText('Lives: ' + lives);
                GameOver(this);                
            }
            liveText.setText('Lives: ' + lives); 
        if (grabbedItem && grabbedItem.y > 550){
           
        }
         console.log( "destroy" + grabbedItem.y);
    }, this);
//score
    scoreText = this.add.text(150, 14, 'score: 0', {fontSize: '16px', fill:'#fff'});
    liveText = this.add.text(150, 30, 'Lives: 5', {fontSize: '16px', fill:'#f00'});
} 


function update(){
    if (lives <= 0) return;
    if (this.time.now > nextGearTime){
        let types = ['plastic', 'metal' ];
            let randomType = 
            Phaser.Math.RND.pick(types);
            let imageKey = ( randomType === 'plastic') ? 'Water_bottal' : 'Metal';

        let item = gears.create(400, 260, imageKey);
        item.setCollideWorldBounds(true);
        item.body.onWorldBounds = true;
        item.setInteractive();
        item.itemType = randomType;
        if (randomType == 'plastic'){item.setDisplaySize(100, 70);}
        else{ item.setDisplaySize(60, 60);}
       
        let currentSpeed = 80;
        let speedBound = (score > 0) ?  (score / 50) * 10 : 0;
        let finalSpead = currentSpeed + speedBound;
    
        
        item.setVelocityX(-finalSpead);

        let baseDaly = 2000;
        let reduction = (score > 0) ? (score / 50) * 100 : 0;
        let fainalDelay  = baseDaly - reduction;

        if (fainalDelay < 800) fainalDelay = 800;
        nextGearTime = this.time.now + fainalDelay;

    }
    let newSpeed = 80 + (score / 50) * 10;

    gears.getChildren().forEach(item => {
        if (item !== grabbedItem){
            item.setVelocityX(-newSpeed);
        }
    });
        
    //mouse
    let mouseX =
    this.input.activePointer.x;
    let mouseY = 
    this.input.activePointer.y;

    this.physics.moveTo(magnet,
    this.input.activePointer.x,
    this.input.activePointer.y, 1000);

    let distance = 
    Phaser.Math.Distance.Between(magnet.x, magnet.y,
    this.input.activePointer.x, this.input.activePointer.y);
    if (distance < 10 ) {

    
        magnet.body.reset(this.input.activePointer.x, this.input.activePointer.y);
        

        
    }

    if (grabbedItem){
        grabbedItem.x = this.input.activePointer.x;
        grabbedItem.y = this.input.activePointer.y;
        grabbedItem.body.setVelocityX(0, 0);
        
    }


}
function updateScore(pointe){
    if ( score => 0 ){
        score += pointe;
        if (score < 0) score = 0;
    }
    
    scoreText.setText('score: ' + score);
}
function GameOver(scene){
    scene.physics.pause();

    let GameOverText = 
    scene.add.text(400, 300, 'Game Over', {
        fontSize: '64px', fill: '#ff0000', fontStyle: 'bold',
        backgroundColor: '#000'
    });
    GameOverText.setOrigin(1.1);
    let reStartText = 
    scene.add.text(400, 400, 'Restart Game',{
        fontSize: '32px',
        fill: '#fff'
    });
    reStartText.setOrigin(1.4);
    reStartText.setInteractive({ useHandCursor: true});

    reStartText.on('pointerdown', () => {
        score = 0;
        lives = 5;
        winStrick = 0;
        scene.scene.restart();
    });

}
 