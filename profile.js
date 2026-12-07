const nameInput = document.getElementById("name-input");
const totalTime = document.getElementById("total-time");
const levelLabel = document.getElementById("level-label");
const nextLevel = document.getElementById("next-level");
const todayTime = document.getElementById("today-time");
const pbTime = document.getElementById("pb-time");
const levelBar = document.getElementById("level-bar");

async function getUser() {

    const { data, error } =
        await supabaseClient.auth.getUser();

    if (error) {
        console.error(error);
        return null;
    }

    return data.user;
}

async function saveName() {
    const { error } = await supabaseClient.rpc(
        "set_study_name",
        {
            new_name: nameInput.value
        }
    );
    if (error) {
        console.error("Failed to save name:", error);
        return false;
    }
    return true;
}

async function getStudyStats() {

    const user = await getUser();

    if (!user) return null;

    const { data, error } = await supabaseClient
        .from("study_stats")
        .select("*")
        .eq("user_id", user.id)
        .maybeSingle();

    if (error) {
        console.error("Failed to retrieve statistics:", error);
        return null;
    }

    return data;
}

function evaluateTime(secs) {
    let hours = Math.floor(secs/3600);
    let mins = Math.floor(secs/60) - 60 * hours;
    return `${hours}h ${mins}min`;
}

async function loadProfile() {
    let stats = await getStudyStats();
    if (stats) {
        nameInput.value = stats.name;
        let todayTimeSec = stats.today_seconds;
        let pbTimeSec = stats.personal_best_seconds;
        let totalTimeSec = stats.total_seconds;
        todayTime.textContent = evaluateTime(todayTimeSec);
        pbTime.textContent = evaluateTime(pbTimeSec);
        totalTime.textContent = evaluateTime(totalTimeSec);
        updateLevel(totalTimeSec);
    } else {
        console.log("Error: Failed to load study statistics.");
    }
}

async function updateStats() {
    let stats = await getStudyStats();
    if (stats) {
        let todayTimeSec = stats.today_seconds;
        let pbTimeSec = stats.personal_best_seconds;
        let totalTimeSec = stats.total_seconds;
        todayTime.textContent = evaluateTime(todayTimeSec);
        pbTime.textContent = evaluateTime(pbTimeSec);
        totalTime.textContent = evaluateTime(totalTimeSec);
        updateLevel(totalTimeSec);
    } else {
        console.log("Error: Failed to update study statistics.");
    }
}

function updateLevel(secs) {
    let hours = Math.floor(secs/3600);
    let mins = Math.floor(secs/60) - 60 * hours;
    let level = getLevel(hours);
    levelLabel.textContent = `Level ${level} • ${levels[level-1]}`;
    if (level!=50){
        let {hoursTo, minsTo, nextDiff} = toNextLevel(hours, mins);
        nextLevel.textContent = `${hoursTo}h ${minsTo}min to the next level`;
        let progress = 100*(60*hours + mins - 60*levelHours[level-1])/(60*nextDiff);
        levelBar.value = progress;
        levelBar.style.accentColor = levelColors[level-1];
    } else {
        nextLevel.textContent = "Maximum level reached";
        nextLevel.style.color = "#136cac";
        levelBar.value = 100;
        levelBar.style.accentColor = "#47b2ff";
    }
}

loadProfile()
setInterval(async () => {
    updateStats();
}, 60000);