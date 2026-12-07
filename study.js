window.addEventListener("beforeunload", function (event) {
    event.preventDefault();
    event.returnValue = "";
});

const timer = document.getElementById("timer");
const pause = document.getElementById("pause-button");
const start = document.getElementById("start-button");
const background = document.getElementById("background");
const alarmSound = document.getElementById("alarmSound");
const musicSound = document.getElementById("musicSound");
const alarm = new Audio("alarm.mp3");
alarm.loop = true;
const studyBg = document.getElementById("study-bg");
const sw = document.getElementById("switch");
const songNameLabel = document.getElementById("song-name");

async function initSwitches() {
    // Prevent switches from animating during initialisation
    document.querySelectorAll(".slider").forEach(slider => {
        slider.classList.add("no-transition");
    });

    // Get currently authenticated user
    const { data: { user }, error: authError } =
        await supabaseClient.auth.getUser();

    if (authError || !user) {
        console.error("Unable to identify user:", authError);
        return;
    }

    // Retrieve saved preferences
    const { data, error } = await supabaseClient
        .from("study_preferences")
        .select("*")
        .eq("user_id", user.id)
        .maybeSingle();

    if (error) {
        console.error("Unable to load preferences:", error);
        return;
    }

    // Apply saved preferences (or database defaults)
    background.checked = data?.background_enabled ?? false;
    alarmSound.checked = data?.alarm_enabled ?? true;
    musicSound.checked = data?.music_enabled ?? false;

    // Apply settings to the actual study page
    toggleBg();
    toggleAlarm();
    toggleMusic();

    // Allow animations after initialisation
    requestAnimationFrame(() => {
        requestAnimationFrame(() => {
            document.querySelectorAll(".slider").forEach(slider => {
                slider.classList.remove("no-transition");
            });
        });
    });

    // Save preferences whenever a switch changes
    async function savePreferences() {

        const { error } = await supabaseClient
            .from("study_preferences")
            .upsert({
                user_id: user.id,
                background_enabled: background.checked,
                alarm_enabled: alarmSound.checked,
                music_enabled: musicSound.checked,
                updated_at: new Date().toISOString()
            });

        if (error) {
            console.error("Unable to save preferences:", error);
        }
    }

    background.addEventListener("change", () => {
        savePreferences();
    });

    alarmSound.addEventListener("change", () => {
        savePreferences();
    });

    musicSound.addEventListener("change", () => {
        savePreferences();
    });
}

function darkBg() {
    studyBg.style.backgroundColor = "black";
    studyBg.style.color = "white";
    timer.style.color = "white";
}

function lightBg() {
    studyBg.style.backgroundColor = "white";
    studyBg.style.color = "black";
    timer.style.color = "black";
}

function toggleBg() {
    if (background.checked) {
        darkBg();
    } else {
        lightBg();
    }
}

function toggleAlarm() {
    alarm.muted = !alarmSound.checked;
}

function playRandomMusic() {
    let songNo;

    do {
        songNo = Math.floor(Math.random() * musicList.length) + 1;
    } while (songNo === previousMusicNo && musicList.length > 1);

    previousMusicNo = songNo;

    musicAudio.src = `music/${songNo}.mp3`;
    musicAudio.load();
    songNameLabel.textContent = musicList[songNo - 1];

    musicAudio.play().catch(error => {
        console.error("Unable to play music:", error);
    });
}

function toggleMusic() {
    if (musicSound.checked) {
        playRandomMusic();
    } else {
        musicAudio.pause();
        songNameLabel.textContent = "";
        musicAudio.currentTime = 0;
    }
}

musicAudio.addEventListener("ended", () => {
    if (musicSound.checked) {
        playRandomMusic();
    } else {
        songNameLabel.textContent = "";
    }
});

let digits = "010000";
let remainingTime = 3600;
let timerInterval = null;
let isRunning = false;

function formatTime(time) {
    const hours = Math.floor(time / 3600);
    const minutes = Math.floor((time % 3600) / 60);
    const seconds = time % 60;

    return (
        String(hours).padStart(2, '0') + ":" +
        String(minutes).padStart(2, '0') + ":" +
        String(seconds).padStart(2, '0')
    );
}

function updateDisplay() {
    timer.value = formatTime(remainingTime);
}

function tolerantUpdateDisplay(digits) {
    timer.value = digits.slice(0,2) + ":" + digits.slice(2,4) + ":" + digits.slice(4,6);
}

function syncDigits() {
    digits = formatTime(remainingTime).replace(/:/g, "");
}

timer.addEventListener("keydown", function(event) {
    if (isRunning) {
        event.preventDefault();
        return;
    }

    if (event.key === "Tab") return;
    event.preventDefault();

    if (/^[0-9]$/.test(event.key)) {
        digits = digits.slice(1) + event.key;
    } else if (event.key === "Backspace") {
        digits = "0" + digits.slice(0, 5);
    } else if (event.key === "Delete") {
        digits = "000000";
    } else {
        return;
    }

    //console.log(digits);

    const hours = Number(digits.slice(0, 2));
    const minutes = Math.min(Number(digits.slice(2, 4)), 59);
    const seconds = Math.min(Number(digits.slice(4, 6)), 59);

    remainingTime = hours * 3600 + minutes * 60 + seconds;

    tolerantUpdateDisplay(digits);
});

function stopSound() {
  alarm.pause();
  alarm.currentTime = 0;
}

function startTimer() {
    start.style.backgroundColor = "#CCCCCC";
    pause.style.backgroundColor = "#F0F0F0";

    if (isRunning) return;

    const hours = Number(digits.slice(0, 2));
    const minutes = Math.min(Number(digits.slice(2, 4)), 59);
    const seconds = Math.min(Number(digits.slice(4, 6)), 59);

    remainingTime = hours * 3600 + minutes * 60 + seconds;

    if (remainingTime <= 0){
        return;
    }

    isRunning = true;
    timer.readOnly = true;

    updateDisplay();

    timerInterval = setInterval(() => {

        remainingTime--;
        if (remainingTime == 0){
            alarm.play();
        }

        updateDisplay();

        if (remainingTime <= 0) {
            pauseTimer();
            updateDisplay();
        }

    }, 1000);
}

function pauseTimer() {
    pause.style.backgroundColor = "#CCCCCC";
    start.style.backgroundColor = "#F0F0F0";

    clearInterval(timerInterval);
    timerInterval = null;

    isRunning = false;
    timer.readOnly = true;

    syncDigits();
}

function resetTimer() {
    pauseTimer();
    stopSound();
    remainingTime = 3600;
    syncDigits();
    updateDisplay();
    start.style.backgroundColor = "#F0F0F0";
    pause.style.backgroundColor = "#F0F0F0";
}

updateDisplay();
initSwitches();
setInterval(() => {
    if (!alarm.muted && musicSound.checked){musicAudio.volume = 0.4;}
    else {musicAudio.volume = 1;}
}, 100);
setInterval(async () => {
    if (isRunning) {
        const { error } = await supabaseClient.rpc(
            "add_study_time",
            {
                seconds_to_add: 60
            }
        );
        if (error) {
        console.log("Error: Failed to record study time");
        }
    }
}, 60000);