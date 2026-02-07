// ---------------- GAME CONFIG ----------------
import LEVELS from './levels.js';

// ---------------- GAME STATE ----------------
let gameState = 'menu';
let playerName = '';
let currentLevel = 0;
let path = [];
let startTime = null;
let totalTime = 0;
let timerInterval = null;

// DOM
const menuScreen = document.getElementById('menuScreen');
const playingScreen = document.getElementById('playingScreen');
const completeScreen = document.getElementById('completeScreen');
const playerNameInput = document.getElementById('playerNameInput');
const startBtn = document.getElementById('startBtn');
const levelTitle = document.getElementById('levelTitle');
const playerDisplay = document.getElementById('playerDisplay');
const timer = document.getElementById('timer');
const movesInfo = document.getElementById('movesInfo');
const messageBox = document.getElementById('messageBox');
const gridWrapper = document.getElementById('gridWrapper');
const resetBtn = document.getElementById('resetBtn');
const quitBtn = document.getElementById('quitBtn');
const winnerName = document.getElementById('winnerName');
const finalTime = document.getElementById('finalTime');
const playAgainBtn = document.getElementById('playAgainBtn');
const viewLeaderboardBtn = document.getElementById('viewLeaderboardBtn');
const leaderboardList = document.getElementById('leaderboardList');
const clearLeaderboardBtn = document.getElementById('clearLeaderboardBtn');
const rankMessage = document.getElementById('rankMessage');

// ---------------- LEADERBOARD ----------------
function loadLeaderboard() {
  const data = localStorage.getItem('pathfindingLeaderboard');
  return data ? JSON.parse(data) : [];
}
function saveLeaderboard(leaderboard) {
  localStorage.setItem('pathfindingLeaderboard', JSON.stringify(leaderboard));
}
function addScore(name, levels, time) {
  const leaderboard = loadLeaderboard();
  leaderboard.push({name, levels, time, date:new Date().toISOString()});
  leaderboard.sort((a,b)=>{
    if(b.levels!==a.levels) return b.levels-a.levels;
    return a.time-b.time;
  });
  const rank = leaderboard.findIndex(e=>e.name===name && e.levels===levels && e.time===time)+1;
  saveLeaderboard(leaderboard.slice(0,10));
  return rank;
}
function displayLeaderboard() {
  const leaderboard = loadLeaderboard();
  if(leaderboard.length===0){
    leaderboardList.innerHTML = '<p>No scores yet. Be the first!</p>';
    return;
  }
  leaderboardList.innerHTML = leaderboard.map((e,i)=>{
    let medal='', cls='';
    if(i===0){medal='🥇 '; cls='top-rank';}
    else if(i===1){medal='🥈 '; cls='second-rank';}
    else if(i===2){medal='🥉 '; cls='third-rank';}
    return `<div class="leaderboard-entry ${cls}"><span>${medal}${i+1}.</span> <span>${e.name}</span> <span>Levels: ${e.levels}/10 | ${formatTime(e.time)}</span></div>`;
  }).join('');
}
function clearLeaderboard() {
  if(confirm('Clear leaderboard?')) {
    localStorage.removeItem('pathfindingLeaderboard');
    displayLeaderboard();
  }
}

// ---------------- TIMER ----------------
function formatTime(seconds){
  const mins=Math.floor(seconds/60);
  const secs=seconds%60;
  return `${mins}:${secs.toString().padStart(2,'0')}`;
}
function updateTimer(){
  if(startTime){
    totalTime = Math.floor((Date.now()-startTime)/1000);
    timer.textContent = formatTime(totalTime);
    
    // Check if 8 minutes (480 seconds) have passed
    if(totalTime >= 480){
      stopTimer();
      showMessage('Time\'s up! 8 minutes exceeded.', false);
      setTimeout(()=>{
        quitGame();
      }, 2000);
    }
  }
}
function startTimer(){
  startTime = Date.now();
  timerInterval = setInterval(updateTimer,100);
}
function stopTimer(){
  if(timerInterval){clearInterval(timerInterval); timerInterval=null;}
}

// ---------------- GRID & PATH ----------------
function calculateShortestPath(size, obstacles, start, end){
  const obstacleSet = new Set(obstacles.map(o=>`${o[0]},${o[1]}`));
  const queue=[[...start,0]];
  const visited=new Set([`${start[0]},${start[1]}`]);
  const dirs=[[0,1],[1,0],[0,-1],[-1,0]];
  while(queue.length>0){
    const [x,y,d]=queue.shift();
    if(x===end[0] && y===end[1]) return d;
    for(const [dx,dy] of dirs){
      const nx=x+dx, ny=y+dy;
      const key=`${nx},${ny}`;
      if(nx>=0 && nx<size && ny>=0 && ny<size && !obstacleSet.has(key) && !visited.has(key)){
        visited.add(key);
        queue.push([nx,ny,d+1]);
      }
    }
  }
  return -1;
}

function renderGrid(){
  const level = LEVELS[currentLevel];
  const cellSize = Math.min(500/level.size,60);
  const start=[0,0], end=[level.size-1, level.size-1];
  const obstacleSet = new Set(level.obstacles.map(o=>`${o[0]},${o[1]}`));
  const pathSet = new Set(path.map(p=>`${p[0]},${p[1]}`));
  const lastPos = path[path.length-1];

  gridWrapper.innerHTML='';
  for(let y=0;y<level.size;y++){
    const row=document.createElement('div');
    row.className='grid-row';
    for(let x=0;x<level.size;x++){
      const cell=document.createElement('div');
      cell.className='cell';
      cell.style.width=`${cellSize}px`;
      cell.style.height=`${cellSize}px`;
      cell.style.fontSize=`${cellSize*0.5}px`;
      const isStart=x===start[0]&&y===start[1];
      const isEnd=x===end[0]&&y===end[1];
      const isObstacle=obstacleSet.has(`${x},${y}`);
      const isPath=pathSet.has(`${x},${y}`);
      const isCurrent=x===lastPos[0]&&y===lastPos[1];

      if(isObstacle) cell.classList.add('obstacle');
      else if(isStart){cell.classList.add('start'); cell.textContent='🚀';}
      else if(isEnd){cell.classList.add('end'); cell.textContent='🎯';}
      else if(isCurrent) cell.classList.add('current');
      else if(isPath) cell.classList.add('path');
      else cell.classList.add('empty');

      row.appendChild(cell);
    }
    gridWrapper.appendChild(row);
  }

  const optimalLength = calculateShortestPath(level.size, level.obstacles, start, end);
  movesInfo.textContent = `Moves: ${path.length-1} | Optimal: ${optimalLength}`;
}

// ---------------- LEVEL & GAME ----------------
function updateLevel(){
  levelTitle.textContent = `Level ${currentLevel+1}/${LEVELS.length}`;
  renderGrid();
}

function resetLevel(){
  path=[[0,0]];
  hideMessage();
  renderGrid();
}

function showMessage(text, success){
  messageBox.textContent=text;
  messageBox.className=`message ${success?'message-success':'message-error'}`;
  messageBox.classList.remove('hidden');
}

function hideMessage(){ messageBox.classList.add('hidden'); }

function checkLevelComplete(){
  const level=LEVELS[currentLevel];
  const end=[level.size-1,level.size-1];
  const last=path[path.length-1];
  if(last[0]===end[0] && last[1]===end[1]){
    const pathLength=path.length-1;
    const optimalLength=calculateShortestPath(level.size, level.obstacles, [0,0], end);
    if(pathLength===optimalLength){
      if(currentLevel<LEVELS.length-1){
        showMessage('Perfect! Next level...', true);
        setTimeout(()=>{currentLevel++; path=[[0,0]]; hideMessage(); updateLevel();},1500);
      } else { stopTimer(); showCompleteScreen(); }
    } else {
      showMessage(`Not optimal! Shortest path: ${optimalLength}. Try again!`,false);
      setTimeout(()=>{path=[[0,0]]; hideMessage(); renderGrid();},2000);
    }
  }
}

function startGame(){
  playerName=playerNameInput.value.trim();
  if(!playerName) return;
  gameState='playing';
  currentLevel=0; path=[[0,0]]; totalTime=0;
  menuScreen.classList.add('hidden');
  playingScreen.classList.remove('hidden');
  completeScreen.classList.add('hidden');
  playerDisplay.textContent=playerName;
  updateLevel();
  startTimer();
}

function quitGame(){
  stopTimer();
  // Only save progress if they haven't completed all levels yet
  if(currentLevel>0 && currentLevel<LEVELS.length && playerName && totalTime>0) {
    addScore(playerName,currentLevel,totalTime);
  }
  displayLeaderboard();
  gameState='menu';
  menuScreen.classList.remove('hidden');
  playingScreen.classList.add('hidden');
  completeScreen.classList.add('hidden');
  playerNameInput.value=''; playerName=''; currentLevel=0; path=[]; startTime=null; totalTime=0;
  hideMessage();
}

function showCompleteScreen(){
  gameState='complete';
  menuScreen.classList.add('hidden');
  playingScreen.classList.add('hidden');
  completeScreen.classList.remove('hidden');
  winnerName.textContent=`${playerName}, you completed all levels!`;
  finalTime.textContent=`Total Time: ${formatTime(totalTime)}`;
  const rank = addScore(playerName, LEVELS.length, totalTime);
  if(rank===1) rankMessage.textContent='🎉 NEW HIGH SCORE! You are #1! 🎉';
  else if(rank<=10) rankMessage.textContent=`🏆 You ranked #${rank} on the leaderboard!`;
  else rankMessage.textContent=`You didn't make top 10. Try again!`;
  displayLeaderboard();
}

// ---------------- KEYBOARD MOVEMENT ----------------
document.addEventListener('keydown',(e)=>{
  if(gameState!=='playing') return;
  const level=LEVELS[currentLevel];
  const obstacleSet=new Set(level.obstacles.map(o=>`${o[0]},${o[1]}`));
  let [x,y] = path[path.length-1];

  switch(e.key){
    case 'ArrowUp': case 'w': case 'W': y-=1; break;
    case 'ArrowDown': case 's': case 'S': y+=1; break;
    case 'ArrowLeft': case 'a': case 'A': x-=1; break;
    case 'ArrowRight': case 'd': case 'D': x+=1; break;
    default: return;
  }

  if(x<0||x>=level.size||y<0||y>=level.size) return;
  if(obstacleSet.has(`${x},${y}`)) return;
  path.push([x,y]);
  renderGrid();
  checkLevelComplete();
});

// ---------------- EVENTS ----------------
startBtn.addEventListener('click',startGame);
playerNameInput.addEventListener('keypress',(e)=>{if(e.key==='Enter') startGame();});
playerNameInput.addEventListener('input',(e)=>{startBtn.disabled=!e.target.value.trim();});
resetBtn.addEventListener('click',resetLevel);
quitBtn.addEventListener('click',quitGame);
playAgainBtn.addEventListener('click',quitGame);
viewLeaderboardBtn.addEventListener('click',quitGame);
clearLeaderboardBtn.addEventListener('click',clearLeaderboard);

// ---------------- INIT ----------------
startBtn.disabled=true;
displayLeaderboard();