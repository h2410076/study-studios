
const levels = [
  "Beginner",
  "Novice",
  "Learner",
  "Apprentice",
  "Trainee",
  "Student",
  "Dedicated",
  "Enthusiast",
  "Curious Mind",
  "Diligent",
  "Persistent",
  "Committed",
  "Disciplined",
  "Adept",
  "Practitioner",
  "Skilled",
  "Proficient",
  "Competent",
  "Accomplished",
  "Advanced",
  "Specialist",
  "Expert",
  "Scholar",
  "Intellectual",
  "Veteran",
  "Virtuoso",
  "Elite",
  "Master",
  "Grandmaster",
  "Luminary",
  "Prodigy",
  "Sage",
  "Authority",
  "Eminent",
  "Paragon",
  "Phenomenon",
  "Transcendent",
  "Exemplar",
  "Legendary",
  "Mythical",
  "Illustrious",
  "Peerless",
  "Supreme",
  "Pinnacle",
  "Ascendant",
  "Immortal",
  "Omniscient",
  "Unparalleled",
  "Transcendent Master",
  "Eternal Scholar"
];

const levelHours = [
  0, 1, 2, 3, 4,
  5, 6, 7, 8, 9,
  10, 11, 14, 18, 23,
  29, 37, 46, 59, 75,
  95, 121, 154, 196, 249,
  316, 402, 511, 649, 825,
  1049, 1334, 1695, 2154, 2738,
  3481, 4424, 5623, 7148, 9085,
  11548, 14678, 18657, 23714, 30142,
  38312, 48697, 61897, 78674, 100000
];

const levelColors = [
  "#007b28",
  "#168329",
  "#2d8b29",
  "#449329",
  "#5b9b28",
  "#72a326",
  "#89ab24",
  "#a0b322",
  "#b7bb20",
  "#cec31e",
  "#e5cb1c",
  "#f5cf19",
  "#ffd016",
  "#ffbd15",
  "#ffaa14",
  "#ff9713",
  "#ff8412",
  "#ff7111",
  "#ff5e10",
  "#ff4b10",
  "#ff3814",
  "#ff2923",
  "#ff1f38",
  "#ff1b4d",
  "#ff185f",
  "#f91870",
  "#ee1c80",
  "#e32090",
  "#d624a0",
  "#c929b0",
  "#bc2dc0",
  "#ad32cf",
  "#9e37df",
  "#8f3ced",
  "#8045f5",
  "#7152fa",
  "#6260fc",
  "#536dfd",
  "#447afd",
  "#3587fd",
  "#2694fd",
  "#199ffd",
  "#0fa8fd",
  "#0ab0fd",
  "#0db6fc",
  "#16bbfa",
  "#22c0f7",
  "#30c3f2",
  "#3fc0e9",
  "#47b2ff"
];

function getLevel(totalHours) {
    let level = 1;
    for (let i = 0; i < levelHours.length; i++) {
        if (totalHours >= levelHours[i]) {
            level = i+1;
        }
    }
    return level;
}

function toNextLevel(hours, mins) {
    let level = getLevel(hours);
    let nextHrs = levelHours[level];
    let nextDiff = levelHours[level] - levelHours[level - 1];
    if (mins == 0) {
        return {
            hoursTo: nextHrs - hours,
            minsTo: 0,
            nextDiff: nextDiff
        };
    } else {
        return {
            hoursTo: nextHrs - hours - 1,
            minsTo: 60 - mins,
            nextDiff: nextDiff
        };
    }
}