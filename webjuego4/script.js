
//referencias al canvas y su contexto
const canvas = document.getElementById('game');
const ctx = canvas.getContext('2d');

// objeto para rastrear las teclas presionadas
let keys = {};
document.addEventListener('keydown', (e) => keys[e.key] = true);
document.addEventListener('keyup', (e) => keys[e.key] = false);

//definicion del juego
const player = {
    x: 50,
    y: 50,
    w: 30,
    h: 30,
    color: 'red',
    speed: 3
};

//indice del nivel actual
let currentLevel = 0;

// sonido de colisión
const collisionSound = new Audio('../musica/laser.mp3');

function rectsCollide(a, b){
    return (a.x < b.x + b.w &&
        a.x + a.w > b.x &&
        a.y < b.y + b.h &&
        a.y + a.h > b.y
    );
}
//funcion para dibujar un rectangulo
function drawRect(obj){
    ctx.fillStyle = obj.color || 'white';
    ctx.fillRect(obj.x, obj.y, obj.w, obj.h);
}

function draw(){
    //limpiar el canvas
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    
    drawRect(player);//dibujar al jugador

    const level = levels[currentLevel];
    //dibujar los obstaculos
    for(let obs of level.obstacles){
        drawRect({ ...obs, color: 'gray' });
    }
    //dibujar las monedas
    for(let coin of level.coins){
        if(!coin.collected){
            ctx.fillStyle = 'gold';
            ctx.beginPath();
            ctx.arc(coin.x + 7.5, coin.y + 7.5, 7.5, 0, Math.PI * 2);
            ctx.fill();
        }
    }
    // info nivel
    ctx.fillStyle = 'white';
    ctx.font = '20px Arial';
    ctx.fillText(`Nivel: ${currentLevel + 1}`, 10, 20);

    // footer con tu nombre
    ctx.fillStyle = 'yellow';
    ctx.font = '16px Arial';
    ctx.fillText("Jamir Echevarria", 10, canvas.height - 10);
}

function update(){

    const level = levels[currentLevel];

    // movimiento inicial
    let prevX = player.x;
    let prevY = player.y;

    if(keys['ArrowUp']) player.y -= player.speed;
    if(keys['ArrowDown']) player.y += player.speed;
    if(keys['ArrowLeft']) player.x -= player.speed;
    if(keys['ArrowRight']) player.x += player.speed;

    // límites del escenario
    if (player.x < 0) player.x = 0;
    if (player.y < 0) player.y = 0;
    if (player.x + player.w > canvas.width) player.x = canvas.width - player.w;
    if (player.y + player.h > canvas.height) player.y = canvas.height - player.h;

    // comprobacion de colisiones con obstaculos
    for(let obs of level.obstacles){
        if(rectsCollide(player, obs)){
            //retroceder el movimiento
            player.x = prevX;
            player.y = prevY;
            collisionSound.play(); // reproducir sonido
        }
    }

    //comprobacion de recoleccion de monedas
    for(let coin of level.coins){
        if(!coin.collected){
            if(player.x < coin.x + 15 &&
                player.x + player.w > coin.x &&
                player.y < coin.y + 15 &&
                player.y + player.h > coin.y
            ){
                coin.collected = true;
            }
        }
    }

    //verificar si se han recogido todas las monedas para avanzar de nivel
    const allCollected = level.coins.every(c => c.collected);
    if(allCollected){
        if(currentLevel < levels.length - 1){
            currentLevel++;
            resetLevel()
        } else {
            //fin del juego: muestra mensaje y reinicia
            alert('¡Felicitaciones! Jamir Echevarria');
            currentLevel = 0;
            resetLevel()
        }
    }

}
function resetLevel(){
    player.x = 50;
    player.y = 50;
    levels[currentLevel].coins.forEach(c => c.collected = false);
}

function gameLoop(){
    update();//actualizar la logica del juego
    draw();//dibujar todo
    requestAnimationFrame(gameLoop);//llamar a la siguiente iteracion del juego
}

//niveles y obstaculos
const levels = [
    {
        obstacles: [
            { x: 100, y: 150, w: 400, h: 20 },
            { x: 300, y: 250, w: 20, h: 100 }
        ],
        coins: [
            { x: 500, y: 50, collected: false },
            { x: 50, y: 300, collected: false }
        ],
    },
    {
        obstacles: [
            { x: 200, y: 100, w: 200, h: 20 },
            { x: 200, y: 200, w: 20, h: 100 },
            { x: 400, y: 200, w: 20, h: 100 }
        ],
        coins: [
            { x: 50, y: 50, collected: false },
            { x: 550, y: 350, collected: false },
            { x: 300, y: 180, collected: false }
        ],
    },
    {
        obstacles: [
            { x: 300, y: 250, w: 20, h: 100 },
            { x: 200, y: 100, w: 200, h: 20 },
            { x: 200, y: 200, w: 20, h: 100 },
            { x: 150, y: 200, w: 20, h: 100 }
        ],
        coins: [
            { x: 50, y: 50, collected: false },
            { x: 550, y: 350, collected: false },
            { x: 300, y: 180, collected: false },
            { x: 50, y: 300, collected: false }
        ],
    }
];
//iniciar el juego
resetLevel();
gameLoop();
