const notebookColors = [
    "#F2D58A", // Pastel yellow
    "#A9C8E8", // Pastel blue
    "#F2C6BD", // Pastel red
    "#B5D3A8", // Pastel green
    "#D3B5DE", // Pastel purple
    "#E9BD91"  // Pastel orange
];

const hoverColors = [
    "#E6C36F", // Yellow hover
    "#8FB5DC", // Blue hover
    "#E5A99E", // Red hover
    "#9FC493", // Green hover
    "#C2A0D2", // Purple hover
    "#DDA879"  // Orange hover
];

// cute little colors chosen by chatGPT

let notebooks = [];
let currentUser = null;
let currentNotebook = null;

async function initialiseNotes() {
    const {data,error} = await supabaseClient.auth.getUser();
    if (error || !data.user){
        console.error("User not authenticated.");
        return;
    }
    currentUser = data.user;
    await loadNotebooks();
}

async function loadNotebooks(){
    const {data,error} = await supabaseClient.from("notebooks").select("*").eq("user_id", currentUser.id).order("created_at",{ascending: true})
    if (error){
        console.error("Error lodaing notebooks:",error);
        return;
    }
    notebooks=data;
    displayNotebooks();
}

async function displayNotebooks(){
    const container = document.getElementById("notebook-list");
    container.innerHTML = "";
    notebooks.forEach(notebook => {
        const wrapper = document.createElement("div");
        wrapper.className = "notebook-wrapper";

        const button = document.createElement("button");
        const colorIndex = notebookColors.indexOf(notebook.color);
        const hoverColor = colorIndex === -1 ? "#DCC09A" : hoverColors[colorIndex];
        button.className = "notebook-button";
        button.style.backgroundColor = notebook.color || "#E9D5B5"; //that's the default color
        button.textContent = notebook.name;
        button.style.textOverflow = "ellipsis";
        button.onclick = () => {
            openNotebook(notebook.id);
        };
        button.onmouseenter = () => {
            button.style.backgroundColor = hoverColor;
        };
        button.onmouseleave = () => {
            button.style.backgroundColor = notebook.color || "#E9D5B5";
        };
        const deleteButton = document.createElement("button");
        deleteButton.className = "delete-notebook";
        deleteButton.textContent = "×";
        deleteButton.title = "Delete notebook";
        deleteButton.onclick = (event) => {
            event.stopPropagation();
            deleteNotebook(notebook.id);
        }

        wrapper.appendChild(button);
        wrapper.appendChild(deleteButton);
        container.appendChild(wrapper);
    })
}

async function createNotebook(){
    const name = "New Notebook";
    /* Name can be changed in editor */

    const randomColor = notebookColors[Math.floor(Math.random() * notebookColors.length)];

    const {data,error} = await supabaseClient.from("notebooks").insert({
        user_id: currentUser.id,
        name: name,
        content: "",
        color: randomColor
    }).select().single();

    if (error) {
        console.error("Error creating notebook:", error);
        alert("Could not create notebook. Please try again.");
        return;
    }

    notebooks.push(data);
    displayNotebooks();
    openNotebook(data.id);
}

async function deleteNotebook(id){
    const notebook = notebooks.find(n => n.id === id);
    if (!notebook) {return;}
    const confirmed = confirm (`Are you sure you want to delete notebook "${notebook.name}"?`);
    if (!confirmed) {return;}
    const {data,error} = await supabaseClient.from("notebooks").delete().eq("id",id).eq("user_id",currentUser.id).select().single();
    if (error||!data) {
        console.error("Error deleting notebook:", error);
        alert("Could not delete notebook. Please try again.");
        return;
    }

    notebooks = notebooks.filter(n => n.id !== id);
    if (currentNotebook && currentNotebook.id === id){
        closeNotebook();
        currentNotebook=null;
    }
    displayNotebooks();
}

const pageturn = new Audio('pageturn.mp3');

async function openNotebook(id){
    pageturn.pause();
    pageturn.currentTime=0;
    pageturn.play(0.5);

    //yeps WE HAVE TO SAVE BEFORE CHANGING NOTEBOOKS T-T (i almost forgot)
    clearTimeout(saveTimeout);
    if (currentNotebook){
        const saved = await saveNotebook();
        if (!saved){return;}
    }

    currentNotebook = notebooks.find(n => n.id === id);
    if (!currentNotebook){return;}
    document.getElementById("editor-paper").style.display = "flex";
    document.getElementById("editor-welcome").style.display = "none";

    //load notebook data
    document.getElementById("notebook-title").value = currentNotebook.name || "";
    document.getElementById("notebook-content").value = currentNotebook.content || "";
    document.getElementById("save-status").textContent = "All changes saved";
}

let saveTimeout = null;
async function closeNotebook(){
    clearTimeout(saveTimeout);
    await saveNotebook();
    currentNotebook = null;
    document.getElementById("editor-paper").style.display = "none";
    document.getElementById("editor-welcome").style.display = "flex";
}

//saving while editing
function scheduleSave(){
    document.getElementById("save-status").textContent = "Unsaved changes";
    clearTimeout(saveTimeout);
    saveTimeout = setTimeout(()=>{
        saveNotebook();
    },800); //every 800ms
}

async function saveNotebook(){
    if (!currentNotebook){return;}
    const notebookId = currentNotebook.id;
    const title = document.getElementById("notebook-title").value;
    const content = document.getElementById("notebook-content").value;
    document.getElementById("save-status").textContent = "Saving...";

    //supabase update
    const {error} = await supabaseClient.from("notebooks").update({name:title, content:content}).eq("id",notebookId).eq("user_id",currentUser.id)
    if (error){
        console.error("Error saving notebook:",error);
        document.getElementById("save-status").textContent = "Error saving changes";
        return;
    }

    //local update
    const notebook = notebooks.find(n => n.id === notebookId);
    if (notebook){
        notebook.name = title;
        notebook.content = content;
    }

    //sidebar update
    displayNotebooks();

    //save status update
    if (currentNotebook && currentNotebook.id === notebookId){
        document.getElementById("save-status").textContent = "All changes saved";
    }

    return true;
}

//when stuff gets inputted...
document.getElementById("notebook-title").addEventListener("input", scheduleSave);
document.getElementById("notebook-content").addEventListener("input", scheduleSave);

initialiseNotes();