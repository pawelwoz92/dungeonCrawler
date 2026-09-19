const game = document.getElementById("game");
const stepCount = document.getElementById("stepCountHUD");
const locationHUD = document.getElementById("locationHUD");
const player = {
    x: 0,
    y: 0,
};



const map = [
    ["F", "F", "W", "W", "W"],
    ["F", "F", "F", "W", "W"],
    ["W", "F", "F", "F", "E"],
    ["F", "F", "W", "F", "W"]
];

let gameState = "playing";
let steps = 0;

game.style.gridTemplateColumns = `repeat(${map[0].length}, 64px)`;
game.style.gridTemplateRows = `repeat(${map.length}, 64px)`;


// COLLISION CHECK

const isWalkable = (x,y) => {
    if(x < 0 || x >= map[0].length || y < 0 || y >= map.length) return false;
    return map[y][x] !== "W";
}

// RENDER GAME 

function render(){
    game.innerHTML = "";
for(let y = 0; y < map.length; y++){
    for(let x=0; x < map[y].length; x++){
        const tile = document.createElement("div");
        tile.classList.add("tile");
        
        switch(map[y][x]){
            case "F": tile.classList.add("floor");
            break;
            case "W": tile.classList.add("wall");
            break;
            case "E": tile.classList.add("exit")
            break;
        }

        if(player.x === x && player.y === y) tile.classList.add("player");

        game.appendChild(tile);
    }
}}

//RESET GAME
function resetGame() {
    steps = 0;
    player.x = 0;
    player.y = 0;
    gameState = "playing";
}


// EXIT CHECK
const checkExit = () => {
    return map[player.y][player.x] === "E";
};
function updateGame() {
    updateHud();
    if(checkExit()){
        game.textContent = "YOU WIN MF!";
        gameState = "won";
        return;
    }
    
    render();
}

function updateHud(){
    stepCount.textContent = steps;
    locationHUD.textContent = `${player.x}, ${player.y}`;
}

//CONTROLS AND MOVEMENT

document.addEventListener("keydown",function(event){
    if(event.key === "r") resetGame();
    if(gameState !== "playing") return;
    if (event.key === "w" && isWalkable(player.x, player.y-1)){
        player.y--;
        steps++;
    }
      if (event.key === "s" && isWalkable(player.x, player.y+1)){
        player.y++;
        steps++;
    }
      if (event.key === "a" && isWalkable(player.x-1, player.y)){
        player.x--;
        steps++;
    }
      if (event.key === "d" && isWalkable(player.x+1, player.y)){
        player.x++;
        steps++;
    }
    updateGame();
})



render();