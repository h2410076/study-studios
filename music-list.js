const musicAudio = new Audio();
musicAudio.preload = "auto";

let previousMusicNo = 0;

const musicList = [
    "Liszt — Bénédiction de Dieu dans la solitude",
    "Chopin — Ballade No. 4 in F minor, Op. 52",
    "Chopin — Nocturne in D-flat major, Op. 27 No. 2",
    "Rachmaninoff — Étude-tableau in E-flat minor, Op. 39 No. 5",
    "Chopin — Barcarolle in F-sharp major, Op. 60",
    "Debussy — Reflets dans l'eau",
    "Liszt — Un Sospiro",
    "Brahms — Intermezzo in A major, Op. 118 No. 2",
    "Chopin — Nocturne in C-sharp minor, Op. posth.",
    "Beethoven — Piano Sonata No. 32: II. Arietta",
    "Schumann — Träumerei, Op. 15 No. 7",
    "Liszt — Consolation No. 3",
    "Debussy — Clair de lune",
    "Schubert — Impromptu in G-flat major, D. 899 No. 3"
]