const canvas = document.getElementById("whiteboard");
const ctx = canvas.getContext("2d"); // ctx = context

// only adjust the canvas height and width here 
canvas.width = 1450;
canvas.height = 720;

// the board the user is currently working on
let currentBoardId = null;

// the boards that have been seen in this session
let boards = [];

updateBoardList();

// creates a new board with a UUID and clears the current board 
const createBoardBtn = document.getElementById("create-board-btn");
createBoardBtn.addEventListener("click", async () => {
    let board_created = false;
    try {
        await createBoard();
        
        board_created = true;
        
        boards.push(currentBoardId);
        updateBoardList();

        showToast("New Board created ★", "success");

    } catch (error) {
        console.error("Error creating a new board:", error);
        
        showToast("Board not created: "+ error.message, "error");
    }

    if (board_created) {
        ctx.clearRect(0, 0, canvas.width, canvas.height);
    }
});

async function createBoard() {
    const response = await fetch(API.createBoard, {
            method: "POST",
            headers: {
            "Content-Type": "application/json"
        },
            body: JSON.stringify({
                now: new Date()
            })
        });

    if (!response.ok) {
        throw new Error("Failed to create a new board");
    }

    const data = await response.json();
    currentBoardId = data.board_id;
    
    return 0;
}


// drawing global variables
let isDrawing = false;
let posX = 0;
let posY = 0;

// marker styling 
    //marker styling inputs:
const strokeWidthRange = document.getElementById("stroke-range");
const strokeWidthNumber = document.getElementById("stroke-number")

const strokeColorInput = document.getElementById("color");
    //Initialize strokeWidth using default value of strokeWidthRange
let strokeWidth = Number(strokeWidthRange.value);
    //sets the strokeWidthControl variables to the same number
function updateStrokeWidth(value) {
    strokeWidth = Number(value);
    strokeWidthRange.value = strokeWidth;
    strokeWidthNumber.value = strokeWidth;
}
    // update stroke width via dragging the slider
strokeWidthRange.addEventListener("input", (event) => {
    updateStrokeWidth(event.target.value);
});
    // update stroke width via inputting stroke number
strokeWidthNumber.addEventListener("input", (event) => {
    updateStrokeWidth(event.target.value);
});

updateStrokeWidth(strokeWidth);

    //set stroke color
let strokeColor = strokeColorInput.value;
    // update via text input
strokeColorInput.addEventListener('input', () => {
    strokeColor = strokeColorInput.value;
})


ctx.lineCap = "round";
ctx.lineJoin = "round";

// event listeners 
canvas.addEventListener("pointerdown", startDrawing);
canvas.addEventListener("pointermove", draw);
canvas.addEventListener("pointerup", stopDrawing);
canvas.addEventListener("pointercancel", stopDrawing);


// to get canvas position relative to its size on screen
function getCanvasPos(event) {
    //get realX position
    const scaleX = canvas.width/canvas.clientWidth;
    const realX = event.offsetX * scaleX;

    //get realY position
    const scaleY = canvas.height/canvas.clientHeight;
    const realY = event.offsetY * scaleY;

    return {x: realX, y: realY}

}

// resets the X and Y positions
function startDrawing(event) {
    const pos = getCanvasPos(event);

    isDrawing = true;
    posX = pos.x;
    posY = pos.y;

    canvas.setPointerCapture(event.pointerId);
}

function stopDrawing() {
    isDrawing = false;
}

function draw(event) {
    ctx.lineWidth = strokeWidth;
    ctx.strokeStyle = strokeColor;
    if (isDrawing) {   
        const pos = getCanvasPos(event);  

        ctx.beginPath();
        
        ctx.moveTo(posX, posY);
        ctx.lineTo(pos.x, pos.y);
        ctx.stroke();
        
        posX = pos.x;
        posY = pos.y;  
    }
    
}

// Saving the Board 
// A board must be created before it can be saved 
const saveBoardBtn = document.getElementById("save-board-btn");
saveBoardBtn.addEventListener("click", async () => {
    try {
        await saveBoard();

        showToast("Board saved ★ ", "success");
    } catch (error) {
        console.error("Error saving board:", error);

        showToast("Board not saved: "+ error.message, "error");
    }
});

async function saveBoard() {
    if (currentBoardId === null) {
        await createBoard();

        if (!boards.includes(currentBoardId)) {
            boards.push(currentBoardId);
        }

        updateBoardList();

    }
    
    const dataURL = canvas.toDataURL();

    const url = API.saveBoard.replace("PLACEHOLDER", currentBoardId);

    const response = await fetch(url, {
        method: "POST",
        headers: {
            "Content-Type": "application/json"
        },
        body: JSON.stringify({
            image_data: dataURL,
            date_last_updated: new Date()

        }) 
    });

    if (!response.ok) {
        throw new Error("Failed to save board");
    }
}


// Loading the Board
// Old board must be saved before it can be loaded 
const loadBoardForm = document.getElementById("load-board-form")
const loadBoardInput = document.getElementById("uuid")
loadBoardForm.addEventListener("submit", async (event) => {
    event.preventDefault();
    try {
        await loadBoard(loadBoardInput.value);

        showToast("Board loaded ★", "success");
    } catch (error) {
        console.error("Error loading board:", error);

        showToast("Unable to load board: " + error.message, "error");
    }
});


async function loadBoard(user_input) {
    var cleaned_input = user_input.trim();
    
    if (cleaned_input === "") {
        loadBoardInput.setAttribute("aria-invalid", "true");
        throw new Error("Enter a board ID first");
    }

    if (!boards.includes(cleaned_input)) {
        loadBoardInput.setAttribute("aria-invalid", "true");
        throw new Error("Incorrect board ID");
    }
    
    const url = API.loadBoard.replace("PLACEHOLDER", cleaned_input);

    const response = await fetch(url, {
        method: "GET"
    });

    if (!response.ok) {
        throw new Error("Failed to load board");
    }

    // save the json response data 
    const data = await response.json();

    
    // save the previous board since we will clear it 
    // saveBoard(); 
    
    // set the new current board ID. 
    // this is safe since we already checked that the 
    // board is not null and the server handles enforcing
    // that the uuid actually exists 

    loadBoardInput.setAttribute("aria-invalid", "false");
    currentBoardId = cleaned_input; 

    displayCurrentUUID(currentBoardId);

    // prepare to have some new image data
    const boardImageData = data.image_data; 

    // creates a new image
    const image = new Image(); 
    
    // clear the board
    ctx.clearRect(0, 0, canvas.width, canvas.height);

    // draw the image onto the canvas after it is loaded 
    image.onload = () => {
        ctx.drawImage(image, 0, 0, canvas.width, canvas.height);
    };

    // tell the browser what to load, comes from the response JSON data 
    image.src = boardImageData; 

}

function getDisplayUuidMessage(uuid) {
    // handle when there is not a board ID yet
    let display_uuid = null;
    if (currentBoardId == null) {
        display_uuid = "No UUID has been generated for this board. Please save your work."
    }
    else {
        display_uuid = uuid;
    }
    return display_uuid; 
}


// copy functionality:
const copyBtn = document.getElementById("copy-id-btn");

async function copyText(text) {

    if (currentBoardId == null) {
        showToast("Nothing to copy yet", "error");

        return;
    }

    if (!navigator.clipboard?.writeText) {
        showToast("Clipboard API not available", "error");
        return;
    }

    try{
        await navigator.clipboard.writeText(text);
        showToast("Board ID copied", "success");
    }
    catch (error) {
        showToast("Couldn't copy: "+ error.message, "error");
    }
}

copyBtn.addEventListener("click", async () => {
    await copyText(currentBoardId);
});



// board-uuid-list is the HTML element of boards seen this session
function updateBoardList() {
    
    let b_count = boards.length;
    let boardIDList = document.getElementById("board-uuid-list");
    
    boardIDList.replaceChildren();

    if (b_count < 1) {
        const item = document.createElement("li");
        item.textContent = "No boards have been created yet";
        boardIDList.append(item);   
    }
    else {
        // display all boards 
        for (let i=0; i < b_count; i++) {
            const item = document.createElement("li");
            item.textContent = `board ${i+1} uuid: ${boards[i]}`;
            boardIDList.append(item);    
        }
    }

    displayCurrentUUID(currentBoardId);

}

function displayCurrentUUID(uuid) {
    let currentBoardIdDisplay = document.getElementById("current-uuid");

    if (uuid != null) {
        currentBoardIdDisplay.textContent = `${uuid}`
    }
    else {
        currentBoardIdDisplay.textContent = "None yet";
    }
}