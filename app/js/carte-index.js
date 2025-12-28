// Indice delle 100 carte del Mercante in Fiera - Rione Pilarella
const CARTE_INDEX = {
    1: "IL CAPITANO",
    2: "IL MOLETTO",
    3: "LA MADONNA DI LIVIDONIA",
    4: "IL GAMBERO",
    5: "VILLA VITI",
    6: "L'IMBANDIERAMENTO",
    7: "LA VIGNATA",
    8: "LA COLONIA",
    9: "LA TESSERA",
    10: "IL BANDIERONE",
    11: "IL DELFINO",
    12: "L'ANFORA",
    13: "LA CALETTA",
    14: "LA CAPITANERIA",
    15: "IL REMOERGOMETRO",
    16: "IL PRESIDENTE",
    17: "LA SFILATA",
    18: "IL FUMOGENO",
    19: "IL PORTABANDIERA",
    20: "LE MADRINE",
    21: "LA CONTROTAVOLATA",
    22: "IL PRANZO DEL 14",
    23: "LA MESSA AL MOLETTO",
    24: "IL BANCARELLO",
    25: "IL CANTAUTORE",
    26: "ANUBI",
    27: "IL NANO",
    28: "LO STEMMA",
    29: "LO STENDARDO",
    30: "IL MOLO",
    31: "LE COLONNE",
    32: "IL BODY",
    33: "PUNTA MADONNELLA",
    34: "IL SILURIPEDIO",
    35: "LA SEA",
    36: "LIVIDONIA",
    37: "IL PALAZZO DELL'EBREI",
    38: "GIOVENTU' BAVOSA",
    39: "GLI JACOVACCI",
    40: "LO ZOCCOLO DURO",
    41: "LA PIAZZA",
    42: "LA COCCARDA",
    43: "LA COREOGRAFIA",
    44: "LO STRISCIONE",
    45: "LA VITTORIA",
    46: "I BALCONI",
    47: "LE SARTE",
    48: "IL CUSCINO",
    49: "IL CAPRONE A MARE",
    50: "I REMI",
    51: "LA SANDORIA",
    52: "LO STROPPOLO",
    53: "IL CORDINO",
    54: "IL PALIO DI PRIMAVERA",
    55: "IL SEGO",
    56: "LA FESTA DELLA VITTORIA",
    57: "LA CENA RIONALE",
    58: "L'APERICENA DONNE",
    59: "LE BANDIERE",
    60: "LA PANORAMICA",
    61: "VIA AIA DEL DOTTORE",
    62: "SCALINATA DELLE MIMOSE",
    63: "L'ACQUE PURGATIVE",
    64: "VIA DEI TONNI",
    65: "VIA CAPPELLINI",
    66: "IL PALAZZONE",
    67: "L'ELEFANTE E IL MAIALINO",
    68: "L'ACCATTO",
    69: "LA CONSEGNA",
    70: "LA GIRATA",
    71: "IL TIMONE",
    72: "IL CRONOMETRO",
    73: "LO STRONZO D'ORLANDO",
    74: "LA PROVA DI SANA E ROBUSTA COSTITUZIONE",
    75: "IL CORETTO",
    76: "IL GUZZO",
    77: "IL GAVITELLO",
    78: "IL PALIETTO",
    79: "IL PIANETTO",
    80: "IL TARTARONE",
    81: "IL TIMONIERE",
    82: "IL VOGATORE",
    83: "IL CALENDARIO",
    84: "LA MASCHERATA DEL 13",
    85: "LA PARTENZA",
    86: "LA PILA",
    87: "LA PROCESSIONE",
    88: "LA SEDE",
    89: "LO SCONCIONE",
    90: "IL CARNEVALE",
    91: "VILLA MERLINI",
    92: "VIA MARTIRI D'UNGHERIA",
    93: "L'ASILO DELLE SUORE",
    94: "L'EQUIPAGGIO",
    95: "L'ALBERO DI NATALE",
    96: "LA CANZONE",
    97: "LA ZAMPA DEL TAVOLINO",
    98: "I TRENINI",
    99: "LA LOTTERIA",
    100: "LA TOMBOLATA"
};

// Funzione per cercare carte per nome
function searchCarte(query) {
    if (!query || query.trim() === '') {
        return [];
    }

    const normalizedQuery = query.toLowerCase().trim();
    const results = [];

    for (const [num, nome] of Object.entries(CARTE_INDEX)) {
        if (nome.toLowerCase().includes(normalizedQuery)) {
            results.push({
                numero: parseInt(num),
                nome: nome
            });
        }
    }

    return results.sort((a, b) => a.numero - b.numero);
}

// Funzione per ottenere il nome di una carta dal numero
function getCartaNome(numero) {
    return CARTE_INDEX[numero] || `Carta ${numero}`;
}
