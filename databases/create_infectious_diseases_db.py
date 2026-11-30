"""
=== SZCZEGÓŁOWA BAZA CHORÓB ZAKAŹNYCH ===
Zawiera: choroby, patogeny, leczenie, środki naturalne
"""

import json
import os

os.makedirs('medical', exist_ok=True)

print("🦠 Tworzenie szczegółowej bazy chorób zakaźnych...")

# ============================================================
# KOMPLEKSOWA BAZA CHORÓB I ICH LECZENIA
# ============================================================

INFECTIOUS_DISEASES = {
    # ===== CHOROBY BAKTERYJNE =====
    "bacterial_pneumonia": {
        "name": "Zapalenie płuc bakteryjne",
        "nameEN": "Bacterial Pneumonia",
        "icd10": "J15",
        "pathogens": ["Streptococcus pneumoniae", "Haemophilus influenzae", "Staphylococcus aureus", "Klebsiella pneumoniae"],
        "symptoms": ["gorączka", "kaszel z odkrztuszaniem", "duszność", "ból w klatce piersiowej", "dreszcze"],
        "transmission": "kropelkowa",
        "incubation": "1-3 dni",
        "diagnosis": ["RTG klatki piersiowej", "posiew plwociny", "morfologia krwi", "CRP"],
        "treatment": {
            "firstLine": ["amoksycylina", "amoksycylina z kwasem klawulanowym"],
            "secondLine": ["ceftriakson", "azytromycyna", "lewofloksacyna"],
            "duration": "7-14 dni"
        },
        "naturalRemedies": [
            {"name": "N-acetylocysteina (NAC)", "mechanism": "mukolityk, przeciwutleniacz", "evidence": "potwierdzone"},
            {"name": "Czosnek", "mechanism": "allicyna działa bakteriobójczo", "evidence": "badania in vitro"},
            {"name": "Tymianek", "mechanism": "tymol - działanie antyseptyczne", "evidence": "tradycyjne"},
            {"name": "Echinacea", "mechanism": "stymulacja układu odpornościowego", "evidence": "umiarkowane"}
        ],
        "curability": "curable",
        "mortality": "5-10% (wyższa u osób starszych)",
        "prevention": ["szczepienie przeciw pneumokokom", "higiena rąk", "unikanie palenia"]
    },
    
    "urinary_tract_infection": {
        "name": "Zakażenie układu moczowego",
        "nameEN": "Urinary Tract Infection (UTI)",
        "icd10": "N39.0",
        "pathogens": ["Escherichia coli (80%)", "Klebsiella pneumoniae", "Proteus mirabilis", "Enterococcus faecalis"],
        "symptoms": ["częste oddawanie moczu", "pieczenie przy mikcji", "ból w podbrzuszu", "mętny mocz", "gorączka"],
        "transmission": "wstępująca (przez cewkę moczową)",
        "diagnosis": ["badanie ogólne moczu", "posiew moczu", "USG nerek"],
        "treatment": {
            "firstLine": ["fosfomycyna (jednorazowo)", "nitrofurantoina", "trimetoprim/sulfametoksazol"],
            "secondLine": ["ciprofloksacyna", "cefuroksym"],
            "duration": "3-7 dni"
        },
        "naturalRemedies": [
            {"name": "D-mannoza", "mechanism": "blokuje przyczepianie E. coli", "evidence": "silne - badania kliniczne", "dosage": "2g 3x dziennie"},
            {"name": "Żurawina", "mechanism": "proantocyjanidyny blokują adhezję bakterii", "evidence": "umiarkowane", "dosage": "400-800mg ekstraktu"},
            {"name": "Berberyna", "mechanism": "antybakteryjne", "evidence": "badania in vitro", "dosage": "500mg 3x dziennie"},
            {"name": "Nawodnienie", "mechanism": "wypłukiwanie bakterii", "evidence": "podstawowe", "dosage": "2-3L wody dziennie"}
        ],
        "curability": "curable",
        "prevention": ["picie dużej ilości płynów", "oddawanie moczu po stosunku", "higiena"]
    },
    
    "helicobacter_infection": {
        "name": "Zakażenie Helicobacter pylori",
        "nameEN": "Helicobacter pylori Infection",
        "icd10": "B96.81",
        "pathogens": ["Helicobacter pylori"],
        "symptoms": ["ból nadbrzusza", "nudności", "wzdęcia", "uczucie pełności", "zgaga"],
        "relatedDiseases": ["wrzód żołądka", "wrzód dwunastnicy", "rak żołądka (ryzyko)"],
        "diagnosis": ["test oddechowy z mocznikiem", "test kałowy na antygen", "gastroskopia z biopsją"],
        "treatment": {
            "protocol": "Terapia potrójna lub poczwórna",
            "firstLine": ["IPP + klarytromycyna + amoksycylina", "IPP + klarytromycyna + metronidazol"],
            "bismuth": ["IPP + bizmut + tetracyklina + metronidazol"],
            "duration": "14 dni",
            "eradication_rate": "80-90%"
        },
        "naturalRemedies": [
            {"name": "Sulforafan (brokuły)", "mechanism": "hamuje ureazę H. pylori", "evidence": "badania kliniczne", "dosage": "70mg/dzień"},
            {"name": "Czosnek", "mechanism": "allicyna - działanie bakteriobójcze", "evidence": "umiarkowane", "dosage": "4g świeżego czosnku"},
            {"name": "Propolis", "mechanism": "antybakteryjne, przeciwzapalne", "evidence": "badania in vivo", "dosage": "300-500mg"},
            {"name": "Olej z czarnuszki", "mechanism": "tymochinon - anty-H. pylori", "evidence": "badania kliniczne", "dosage": "2g/dzień"},
            {"name": "Laktoferyna", "mechanism": "wiąże żelazo, hamuje wzrost", "evidence": "potwierdzone", "dosage": "200mg 2x"},
            {"name": "Probiotyki (L. reuteri)", "mechanism": "konkurencja, immunomodulacja", "evidence": "silne", "dosage": "10^8-10^9 CFU"}
        ],
        "curability": "curable",
        "notes": "Po eradykacji kontrolny test oddechowy po 4 tygodniach"
    },
    
    "lyme_disease": {
        "name": "Borelioza (choroba z Lyme)",
        "nameEN": "Lyme Disease",
        "icd10": "A69.2",
        "pathogens": ["Borrelia burgdorferi", "Borrelia afzelii", "Borrelia garinii"],
        "vector": "kleszcz Ixodes",
        "stages": [
            {"stage": 1, "name": "wczesna zlokalizowana", "symptoms": ["rumień wędrujący", "objawy grypopodobne"], "timeframe": "dni-tygodnie"},
            {"stage": 2, "name": "wczesna rozsiana", "symptoms": ["wielonarządowe objawy", "neuroborelioza", "zapalenie stawów"], "timeframe": "tygodnie-miesiące"},
            {"stage": 3, "name": "późna", "symptoms": ["przewlekłe zapalenie stawów", "neuropatia", "encefalopatia"], "timeframe": "miesiące-lata"}
        ],
        "diagnosis": ["ELISA + Western blot", "PCR", "posiew (rzadko)"],
        "treatment": {
            "early": ["doksycyklina 200mg/dzień przez 14-21 dni", "amoksycylina 3x500mg"],
            "neuroborreliosis": ["ceftriakson IV przez 14-28 dni"],
            "late": ["doksycyklina przez 28+ dni", "ceftriakson IV"]
        },
        "naturalRemedies": [
            {"name": "Rdestowiec japoński (Polygonum cuspidatum)", "mechanism": "resweratrol - przenika barierę krew-mózg, przeciwbakteryjne", "evidence": "anegdotyczne + in vitro"},
            {"name": "Andrographis", "mechanism": "przeciwbakteryjne, immunomodulujące", "evidence": "badania in vitro"},
            {"name": "Koci pazur (Uncaria tomentosa)", "mechanism": "immunostymulacja, przeciwzapalne", "evidence": "umiarkowane"},
            {"name": "Artemizyna", "mechanism": "anty-Borrelia, anty-biofilm", "evidence": "badania laboratoryjne"},
            {"name": "Stevia", "mechanism": "rozbija biofilm Borrelia", "evidence": "badanie in vitro 2015"}
        ],
        "curability": "curable (wczesne stadium), manageable (późne)",
        "controversy": "Istnieje debata o 'przewlekłej boreliozie' i długoterminowym leczeniu"
    },
    
    "staph_infection": {
        "name": "Zakażenie gronkowcowe",
        "nameEN": "Staphylococcal Infection",
        "icd10": "A49.0",
        "pathogens": ["Staphylococcus aureus", "MRSA"],
        "symptoms": ["ropnie skórne", "czyraki", "zapalenie tkanki łącznej", "gorączka"],
        "seriousForms": ["posocznica", "zapalenie wsierdzia", "zapalenie szpiku"],
        "diagnosis": ["posiew", "antybiogram"],
        "treatment": {
            "MSSA": ["flukloksacylina", "cefazolina", "klindamycyna"],
            "MRSA": ["wankomycyna", "linezolid", "daptomycyna", "trimetoprim/sulfametoksazol"],
            "topical": ["mupirocyna"]
        },
        "naturalRemedies": [
            {"name": "Olejek z drzewa herbacianego (Tea Tree Oil)", "mechanism": "terpinen-4-ol - niszczenie błony komórkowej", "evidence": "silne in vitro, badania kliniczne", "dosage": "5-10% roztwór miejscowo"},
            {"name": "Miód Manuka", "mechanism": "MGO - działanie bakteriobójcze, nawet na MRSA", "evidence": "silne - badania kliniczne", "dosage": "UMF 10+, miejscowo"},
            {"name": "Czosnek", "mechanism": "allicyna - silne działanie anty-stafilokokowe", "evidence": "potwierdzone in vitro"},
            {"name": "Oregano (karwakrol)", "mechanism": "uszkadza błonę bakteryjną", "evidence": "silne in vitro"},
            {"name": "Kurkumina", "mechanism": "przeciwbakteryjna, przeciwzapalna", "evidence": "umiarkowane"}
        ],
        "curability": "curable",
        "warning": "MRSA wymaga specjalistycznego leczenia"
    },
    
    "strep_throat": {
        "name": "Angina paciorkowcowa",
        "nameEN": "Streptococcal Pharyngitis",
        "icd10": "J02.0",
        "pathogens": ["Streptococcus pyogenes (grupa A)"],
        "symptoms": ["silny ból gardła", "gorączka >38°C", "powiększone węzły chłonne", "nalot na migdałkach", "brak kataru"],
        "complications": ["gorączka reumatyczna", "kłębuszkowe zapalenie nerek", "ropień okołomigdałkowy"],
        "diagnosis": ["szybki test antygenowy", "posiew wymazu z gardła", "skala Centora"],
        "treatment": {
            "firstLine": ["penicylina V przez 10 dni", "amoksycylina przez 10 dni"],
            "allergy": ["cefalosporyna", "azytromycyna", "klindamycyna"],
            "duration": "10 dni (ważne dla zapobiegania powikłaniom)"
        },
        "naturalRemedies": [
            {"name": "Propolis", "mechanism": "przeciwbakteryjne, przeciwzapalne", "evidence": "badania kliniczne", "dosage": "spray do gardła"},
            {"name": "Szałwia", "mechanism": "antyseptyczna, przeciwzapalna", "evidence": "tradycyjne", "dosage": "płukanie gardła"},
            {"name": "Lukrecja", "mechanism": "glicyryzyna - przeciwwirusowa i przeciwbakteryjna", "evidence": "umiarkowane"},
            {"name": "Czarny bez", "mechanism": "przeciwwirusowe, wzmacniające", "evidence": "głównie antywirusowe"}
        ],
        "curability": "curable",
        "notes": "Antybiotykoterapia WYMAGANA dla zapobiegania powikłaniom"
    },
    
    "tuberculosis": {
        "name": "Gruźlica",
        "nameEN": "Tuberculosis",
        "icd10": "A15-A19",
        "pathogens": ["Mycobacterium tuberculosis"],
        "symptoms": ["kaszel >3 tygodnie", "krwioplucie", "nocne poty", "utrata wagi", "gorączka"],
        "transmission": "kropelkowa",
        "diagnosis": ["RTG klatki piersiowej", "test tuberkulinowy", "test IGRA", "posiew plwociny", "GeneXpert"],
        "treatment": {
            "intensive": "2 miesiące: izoniazyd + ryfampicyna + pirazynamid + etambutol",
            "continuation": "4 miesiące: izoniazyd + ryfampicyna",
            "MDR_TB": "leczenie drugiego rzutu przez 18-24 miesiące",
            "notes": "DOT (directly observed therapy) zalecane"
        },
        "naturalRemedies": [
            {"name": "Witamina D", "mechanism": "wzmaga katelicydynę - zabija M. tuberculosis w makrofagach", "evidence": "silne badania kliniczne", "dosage": "100,000 IU miesięcznie lub 4000 IU/dzień"},
            {"name": "Czosnek", "mechanism": "allicyna i ajoeny - anty-TB", "evidence": "badania in vitro i kliniczne", "dosage": "4-5 ząbków dziennie"},
            {"name": "Kurkuma", "mechanism": "kurkumina - wzmaga działanie ryfampicyny", "evidence": "badania przedkliniczne"},
            {"name": "Propolis", "mechanism": "bakteriostatyczne na M. tuberculosis", "evidence": "badania laboratoryjne"}
        ],
        "curability": "curable (przy pełnym leczeniu)",
        "warning": "Nie przerywać leczenia - ryzyko MDR-TB!"
    },
    
    # ===== CHOROBY WIRUSOWE =====
    "influenza": {
        "name": "Grypa",
        "nameEN": "Influenza",
        "icd10": "J09-J11",
        "pathogens": ["Influenza A", "Influenza B"],
        "symptoms": ["nagły początek", "gorączka >39°C", "bóle mięśniowe", "ból głowy", "suchy kaszel", "wyczerpanie"],
        "transmission": "kropelkowa, kontaktowa",
        "incubation": "1-4 dni",
        "diagnosis": ["szybki test antygenowy", "RT-PCR"],
        "treatment": {
            "antiviral": ["oseltamiwir (Tamiflu)", "zanamiwir", "baloksawir"],
            "timing": "najskuteczniejsze w ciągu 48h od objawów",
            "supportive": "nawodnienie, odpoczynek, paracetamol"
        },
        "naturalRemedies": [
            {"name": "Czarny bez (Sambucus nigra)", "mechanism": "blokuje wnikanie wirusa, hamuje neuraminidazę", "evidence": "silne - badania kliniczne skracają czas choroby o 3-4 dni", "dosage": "15ml syropu 4x dziennie"},
            {"name": "Echinacea", "mechanism": "immunostymulacja", "evidence": "umiarkowane", "dosage": "2400mg/dzień"},
            {"name": "Witamina C", "mechanism": "wzmacnia odporność", "evidence": "umiarkowane - skraca czas trwania", "dosage": "1-2g/dzień"},
            {"name": "Cynk", "mechanism": "hamuje replikację wirusów", "evidence": "silne", "dosage": "75mg/dzień w pastylkach"},
            {"name": "NAC", "mechanism": "wzmaga odporność, mukolityk", "evidence": "badania kliniczne", "dosage": "600mg 2x"}
        ],
        "curability": "self-limiting (zwykle 7-10 dni)",
        "prevention": ["szczepienie coroczne", "higiena rąk"]
    },
    
    "herpes_simplex": {
        "name": "Opryszczka (HSV)",
        "nameEN": "Herpes Simplex",
        "icd10": "B00",
        "pathogens": ["Herpes simplex virus 1 (HSV-1)", "Herpes simplex virus 2 (HSV-2)"],
        "symptoms": ["pęcherzyki na skórze/błonach śluzowych", "pieczenie", "świąd", "ból"],
        "types": {
            "oral": "opryszczka wargowa (zwykle HSV-1)",
            "genital": "opryszczka narządów płciowych (HSV-1 lub HSV-2)"
        },
        "diagnosis": ["obraz kliniczny", "PCR", "posiew"],
        "treatment": {
            "acute": ["acyklowir 400mg 3x przez 7-10 dni", "walacyklowir 1g 2x"],
            "suppressive": "dla częstych nawrotów: acyklowir 400mg 2x lub walacyklowir 500mg/dzień",
            "topical": "acyklowir krem"
        },
        "naturalRemedies": [
            {"name": "L-lizyna", "mechanism": "blokuje argininę potrzebną wirusowi", "evidence": "umiarkowane", "dosage": "1-3g/dzień"},
            {"name": "Propolis", "mechanism": "przeciwwirusowe, przyspiesza gojenie", "evidence": "badania kliniczne", "dosage": "maść 3%"},
            {"name": "Melisa (Melissa officinalis)", "mechanism": "hamuje wnikanie HSV do komórek", "evidence": "badania kliniczne", "dosage": "krem lub herbata"},
            {"name": "Cynk (miejscowo)", "mechanism": "wirusobójcze, gojące", "evidence": "badania kliniczne", "dosage": "maść/sulfas cynku"},
            {"name": "Aloe vera", "mechanism": "przyspiesza gojenie", "evidence": "umiarkowane", "dosage": "żel miejscowo"}
        ],
        "curability": "manageable (wirus pozostaje latentny)",
        "notes": "Nie ma lekarstwa - wirus pozostaje w zwojach nerwowych"
    },
    
    "covid19": {
        "name": "COVID-19",
        "nameEN": "COVID-19",
        "icd10": "U07.1",
        "pathogens": ["SARS-CoV-2"],
        "symptoms": ["gorączka", "kaszel", "utrata węchu/smaku", "zmęczenie", "duszność", "bóle mięśni"],
        "transmission": "kropelkowa, aerozolowa",
        "diagnosis": ["RT-PCR", "test antygenowy"],
        "treatment": {
            "mild": "leczenie objawowe, nawodnienie",
            "moderate": ["deksametazon", "remdesiwir"],
            "severe": ["tocilizumab", "baricitinib", "tlenoterapia"],
            "outpatient": ["paxlovid (nirmatrelvir/ritonavir)", "molnupiravir"]
        },
        "naturalRemedies": [
            {"name": "Witamina D", "mechanism": "modulacja odpowiedzi immunologicznej", "evidence": "silne - niedobór zwiększa ryzyko ciężkiego przebiegu", "dosage": "4000-10000 IU/dzień"},
            {"name": "Cynk", "mechanism": "hamuje replikację wirusów RNA", "evidence": "umiarkowane", "dosage": "50mg/dzień"},
            {"name": "Kwercetyna", "mechanism": "jonofory cynku, antywirusowe", "evidence": "teoretyczne + in vitro", "dosage": "500mg 2x"},
            {"name": "NAC", "mechanism": "przeciwutleniacz, mukolityk", "evidence": "badania retrospektywne", "dosage": "600mg 3x"},
            {"name": "Melatonina", "mechanism": "przeciwzapalna, immunomodulująca", "evidence": "badania kliniczne", "dosage": "3-10mg przed snem"}
        ],
        "curability": "self-limiting (większość przypadków)",
        "prevention": ["szczepienia", "maseczki", "wentylacja", "higiena rąk"]
    },
    
    "hepatitis_b": {
        "name": "Wirusowe zapalenie wątroby typu B",
        "nameEN": "Hepatitis B",
        "icd10": "B16-B18",
        "pathogens": ["Hepatitis B virus (HBV)"],
        "symptoms": ["zmęczenie", "żółtaczka", "ból brzucha", "nudności", "ciemny mocz"],
        "transmission": "krew, kontakty seksualne, pionowo (matka-dziecko)",
        "diagnosis": ["HBsAg", "anty-HBs", "HBeAg", "HBV DNA", "ALT"],
        "treatment": {
            "acute": "zwykle samoograniczające się (>95% dorosłych)",
            "chronic": ["entekawir", "tenofowir", "pegylowany interferon alfa"],
            "duration": "leczenie przewlekłe - często wieloletnie"
        },
        "naturalRemedies": [
            {"name": "Sylmaryna (ostropest)", "mechanism": "hepatoprotekcyjna, przeciwzapalna", "evidence": "badania kliniczne", "dosage": "420mg/dzień"},
            {"name": "Glicyryzyna (lukrecja)", "mechanism": "antywirusowa, przeciwzapalna", "evidence": "badania kliniczne (głównie w Japonii)", "dosage": "ostrożnie - może podnosić ciśnienie"},
            {"name": "Schisandra", "mechanism": "hepatoprotekcyjna", "evidence": "tradycyjna + badania", "dosage": "500-1500mg"},
            {"name": "Kurkumina", "mechanism": "przeciwzapalna, przeciwwirusowa", "evidence": "badania przedkliniczne", "dosage": "500mg 2x"}
        ],
        "curability": "curable (ostre), manageable (przewlekłe)",
        "prevention": ["szczepienie", "bezpieczny seks", "nie dzielić igieł/maszynki"]
    },
    
    # ===== CHOROBY GRZYBICZE =====
    "candidiasis": {
        "name": "Kandydoza",
        "nameEN": "Candidiasis",
        "icd10": "B37",
        "pathogens": ["Candida albicans", "Candida glabrata", "Candida krusei"],
        "types": {
            "oral": "pleśniawki jamy ustnej",
            "vaginal": "grzybica pochwy",
            "cutaneous": "grzybica skóry (fałdy)",
            "systemic": "kandydemia (poważna)"
        },
        "riskFactors": ["antybiotykoterapia", "cukrzyca", "immunosupresja", "ciąża"],
        "diagnosis": ["wymaz + mikroskopia", "posiew", "PCR"],
        "treatment": {
            "oral_thrush": ["nystatyna", "flukonazol"],
            "vaginal": ["flukonazol 150mg jednorazowo", "klotrimazol miejscowo"],
            "systemic": ["flukonazol IV", "echinokandin", "amfoterycyna B"]
        },
        "naturalRemedies": [
            {"name": "Kwas kaprylowy", "mechanism": "uszkadza błonę komórkową Candida", "evidence": "badania in vitro i kliniczne", "dosage": "1000-2000mg/dzień"},
            {"name": "Olej z oregano (karwakrol)", "mechanism": "fungicydalny", "evidence": "silne in vitro", "dosage": "150mg karwakrolu 3x"},
            {"name": "Czosnek", "mechanism": "allicyna - silne działanie przeciwgrzybicze", "evidence": "potwierdzone", "dosage": "4-5 ząbków lub 600-900mg ekstraktu"},
            {"name": "Olejek z drzewa herbacianego", "mechanism": "fungicydalny na Candida", "evidence": "silne in vitro, badania kliniczne", "dosage": "miejscowo 5%"},
            {"name": "Probiotyki (L. rhamnosus, L. reuteri)", "mechanism": "konkurencja, kwasy organiczne", "evidence": "silne - szczególnie w nawrotowej kandydozie pochwy", "dosage": "10^9 CFU/dzień"},
            {"name": "Berberyna", "mechanism": "przeciwgrzybicze", "evidence": "badania in vitro", "dosage": "500mg 3x"}
        ],
        "curability": "curable",
        "dietaryRecommendations": ["ograniczenie cukrów prostych", "ograniczenie alkoholu", "fermentowane jedzenie"]
    },
    
    "athletes_foot": {
        "name": "Grzybica stóp",
        "nameEN": "Athlete's Foot (Tinea Pedis)",
        "icd10": "B35.3",
        "pathogens": ["Trichophyton rubrum", "Trichophyton mentagrophytes", "Epidermophyton floccosum"],
        "symptoms": ["świąd", "łuszczenie", "pęknięcia skóry", "pęcherzyki", "nieprzyjemny zapach"],
        "diagnosis": ["obraz kliniczny", "badanie KOH", "posiew"],
        "treatment": {
            "topical": ["klotrimazol", "terbinafina krem", "mikonazol"],
            "oral": "przy opornych przypadkach: terbinafina, itrakonazol",
            "duration": "2-4 tygodnie (kontynuować 1-2 tygodnie po ustąpieniu)"
        },
        "naturalRemedies": [
            {"name": "Olejek z drzewa herbacianego", "mechanism": "silne działanie przeciwgrzybicze", "evidence": "badania kliniczne - porównywalny z klotrimazolem", "dosage": "roztwór 25-50%"},
            {"name": "Olej z oregano", "mechanism": "karwakrol - fungicydalny", "evidence": "silne in vitro", "dosage": "rozcieńczony miejscowo"},
            {"name": "Czosnek", "mechanism": "ajoeny - przeciwgrzybicze", "evidence": "badania kliniczne", "dosage": "krem 0.6% ajoeny lub rozgnieciony czosnek"},
            {"name": "Ocet jabłkowy", "mechanism": "kwaśne środowisko hamuje grzyby", "evidence": "tradycyjne", "dosage": "moczyć stopy w rozcieńczonym occie"}
        ],
        "curability": "curable",
        "prevention": ["suszenie stóp", "przewiewne obuwie", "klapki w miejscach publicznych"]
    },
    
    # ===== CHOROBY PASOŻYTNICZE =====
    "giardiasis": {
        "name": "Lamblioza (Giardioza)",
        "nameEN": "Giardiasis",
        "icd10": "A07.1",
        "pathogens": ["Giardia lamblia (G. intestinalis)"],
        "symptoms": ["biegunka", "wzdęcia", "skurcze brzucha", "nudności", "utrata wagi", "stolce tłuszczowe"],
        "transmission": "fekalno-oralna, zanieczyszczona woda",
        "diagnosis": ["badanie kału na cysty", "test antygenowy ELISA", "PCR"],
        "treatment": {
            "firstLine": ["metronidazol 250mg 3x przez 5-7 dni", "tinidazol 2g jednorazowo"],
            "secondLine": ["nitazoksanid", "albendazol"],
            "refractory": "kombinacje leków"
        },
        "naturalRemedies": [
            {"name": "Berberyna", "mechanism": "bezpośrednio zabija trofozoity Giardia", "evidence": "badania kliniczne - porównywalna z metronidazolem", "dosage": "100mg 3x dziennie przez 10 dni"},
            {"name": "Czosnek", "mechanism": "allicyna - antyparazytarna", "evidence": "badania in vitro i kliniczne", "dosage": "1mg/ml (600-900mg ekstraktu)"},
            {"name": "Propolis", "mechanism": "antyparazytarne", "evidence": "badania in vivo", "dosage": "300-500mg/dzień"},
            {"name": "Olej kokosowy", "mechanism": "kwas laurynowy - przeciwpasożytniczy", "evidence": "umiarkowane", "dosage": "2-3 łyżki stołowe/dzień"}
        ],
        "curability": "curable",
        "prevention": ["unikanie surowej wody", "higiena żywności", "mycie rąk"]
    },
    
    "malaria": {
        "name": "Malaria",
        "nameEN": "Malaria",
        "icd10": "B50-B54",
        "pathogens": ["Plasmodium falciparum (najcięższy)", "P. vivax", "P. malariae", "P. ovale"],
        "vector": "komar Anopheles",
        "symptoms": ["cykliczna gorączka", "dreszcze", "poty", "ból głowy", "bóle mięśni", "powiększenie śledziony"],
        "diagnosis": ["rozmaz krwi (złoty standard)", "szybki test antygenowy", "PCR"],
        "treatment": {
            "P_falciparum": ["artemizyna + lumefantryna (ACT)", "atowakwon/proguanil"],
            "P_vivax_ovale": "+ prymachina (eliminacja form wątrobowych)",
            "severe": "artesunian IV"
        },
        "naturalRemedies": [
            {"name": "Artemizyna (Artemisia annua)", "mechanism": "główny lek przeciwmalaryczny pochodzi z tej rośliny", "evidence": "BARDZO SILNE - lek pierwszego rzutu", "dosage": "herbata z bylicy nie jest skuteczna - potrzebna standaryzowana artemizyna"},
            {"name": "Kinin (Cinchona)", "mechanism": "historyczny lek przeciwmalaryczny", "evidence": "potwierdzony", "dosage": "używany jako lek ostatniego rzutu"}
        ],
        "curability": "curable",
        "prevention": ["moskitiera", "repelenty", "profilaktyka farmakologiczna"],
        "warning": "Malaria P. falciparum może być śmiertelna w ciągu 24h - wymaga pilnego leczenia!"
    }
}

# Zapisz bazę chorób zakaźnych
with open('medical/infectious_diseases.json', 'w', encoding='utf-8') as f:
    json.dump({
        'diseases': INFECTIOUS_DISEASES,
        'count': len(INFECTIOUS_DISEASES),
        'categories': {
            'bacterial': len([d for d in INFECTIOUS_DISEASES.values() if 'bacteria' in str(d.get('pathogens', [])).lower() or d.get('icd10', '').startswith(('A', 'J', 'N'))]),
            'viral': len([d for d in INFECTIOUS_DISEASES.values() if 'virus' in str(d.get('pathogens', [])).lower()]),
            'fungal': len([d for d in INFECTIOUS_DISEASES.values() if 'candida' in str(d.get('pathogens', [])).lower() or 'trichophyton' in str(d.get('pathogens', [])).lower()]),
            'parasitic': len([d for d in INFECTIOUS_DISEASES.values() if 'giardia' in str(d.get('pathogens', [])).lower() or 'plasmodium' in str(d.get('pathogens', [])).lower()])
        },
        'source': 'Medical Literature + WHO + CDC'
    }, f, indent=2, ensure_ascii=False)

print(f"✅ Zapisano: {len(INFECTIOUS_DISEASES)} szczegółowych opisów chorób zakaźnych")

# ============================================================
# BAZA NATURALNYCH ŚRODKÓW PRZECIWZAKAŹNYCH
# ============================================================

ANTIMICROBIALS = {
    "allicin": {
        "name": "Allicyna",
        "source": "Czosnek (Allium sativum)",
        "spectrum": {
            "bacteria": ["Staphylococcus aureus", "MRSA", "Streptococcus", "E. coli", "H. pylori", "Salmonella", "Campylobacter"],
            "fungi": ["Candida albicans", "Aspergillus"],
            "viruses": ["Influenza", "HSV-1", "HIV (in vitro)"],
            "parasites": ["Giardia", "Entamoeba"]
        },
        "mechanism": "Reaguje z grupami tiolowymi enzymów, uszkadza błony komórkowe, hamuje syntezę lipidów",
        "MIC": "różny - zwykle 50-500 μg/ml",
        "dosage": "4-5 ząbków świeżego czosnku lub 600-1200mg standaryzowanego ekstraktu (1.3% alliny)",
        "evidence": "Silne - liczne badania in vitro i kliniczne",
        "synergy": ["antybiotyki β-laktamowe", "chloramfenikol"],
        "sideEffects": ["zapach", "podrażnienie żołądka", "interakcja z lekami przeciwzakrzepowymi"]
    },
    
    "berberine": {
        "name": "Berberyna",
        "source": "Berberys, Goldenseal (Hydrastis), Mahonia, Koptis",
        "spectrum": {
            "bacteria": ["E. coli", "S. aureus", "Streptococcus", "Vibrio cholerae", "Chlamydia"],
            "fungi": ["Candida spp."],
            "parasites": ["Giardia lamblia", "Entamoeba", "Leishmania"]
        },
        "mechanism": "Hamuje syntezę DNA, RNA i białek, uszkadza błonę komórkową, hamuje pompy efflux",
        "MIC": "8-256 μg/ml",
        "dosage": "500mg 3x dziennie (1500mg/dzień)",
        "evidence": "Silne - porównywalna skuteczność z metronidazolem w lambliozie",
        "otherEffects": ["hipoglikemiczne", "hipolipemiczne", "kardioprotekcyjne"],
        "sideEffects": ["zaparcia", "interakcje z lekami metabolizowanymi przez CYP3A4"]
    },
    
    "oregano_oil": {
        "name": "Olejek z oregano (Karwakrol + Tymol)",
        "source": "Oregano (Origanum vulgare)",
        "activeCompounds": ["karwakrol (główny)", "tymol", "p-cymen"],
        "spectrum": {
            "bacteria": ["E. coli", "S. aureus", "MRSA", "Pseudomonas", "Salmonella", "Listeria", "H. pylori"],
            "fungi": ["Candida albicans", "Aspergillus", "dermatofity"]
        },
        "mechanism": "Uszkadza błonę komórkową (zwiększa przepuszczalność), hamuje syntezę ATP",
        "MIC": "125-500 μg/ml",
        "dosage": "150-200mg karwakrolu 2-3x dziennie lub 2-4 krople rozcieńczonego olejku",
        "evidence": "Silne in vitro, obiecujące kliniczne",
        "sideEffects": ["może podrażniać błony śluzowe", "nie stosować w ciąży"]
    },
    
    "tea_tree_oil": {
        "name": "Olejek z drzewa herbacianego",
        "source": "Melaleuca alternifolia",
        "activeCompounds": ["terpinen-4-ol (główny)", "α-terpineol", "1,8-cyneol"],
        "spectrum": {
            "bacteria": ["S. aureus", "MRSA", "E. coli", "P. aeruginosa", "S. epidermidis"],
            "fungi": ["Candida spp.", "Trichophyton", "Malassezia"],
            "viruses": ["HSV-1", "HSV-2 (miejscowo)"]
        },
        "mechanism": "Uszkadza błonę komórkową, powoduje wyciek składników komórkowych",
        "dosage": "5-10% roztwór miejscowo (NIE przyjmować doustnie)",
        "evidence": "Silne - badania kliniczne w grzybicy stóp, trądziku, MRSA",
        "sideEffects": ["kontaktowe zapalenie skóry (u wrażliwych)", "toksyczny przy połknięciu"]
    },
    
    "manuka_honey": {
        "name": "Miód Manuka",
        "source": "Leptospermum scoparium (drzewo herbaciane z Nowej Zelandii)",
        "activeCompounds": ["metyloglioksal (MGO)", "peroksyd wodoru", "defensyny"],
        "spectrum": {
            "bacteria": ["S. aureus", "MRSA", "Streptococcus", "E. coli", "P. aeruginosa", "H. pylori", "C. difficile"],
            "fungi": ["Candida (słabiej)"]
        },
        "mechanism": "MGO uszkadza białka i DNA bakterii, niskie pH, osmotyczne działanie, peroksyd wodoru",
        "grading": "UMF (Unique Manuka Factor) lub MGO - im wyższy, tym silniejszy",
        "dosage": "1-2 łyżeczki UMF 10+ wewnętrznie, miejscowo na rany",
        "evidence": "Silne - zatwierdzony do leczenia ran w niektórych krajach",
        "sideEffects": ["wysoki indeks glikemiczny", "rzadko alergia"]
    },
    
    "propolis": {
        "name": "Propolis",
        "source": "Pszczoły (żywice roślinne)",
        "activeCompounds": ["flawonoidy (galangina, pinocembryna)", "kwas kawowy (CAPE)", "terpeny"],
        "spectrum": {
            "bacteria": ["S. aureus", "Streptococcus", "M. tuberculosis", "H. pylori"],
            "fungi": ["Candida spp."],
            "viruses": ["HSV", "Influenza", "Coronavirus"],
            "parasites": ["Giardia", "Trypanosoma"]
        },
        "mechanism": "Hamuje syntezę białek, uszkadza błonę, inhibicja enzymu gyrase, immunomodulacja",
        "dosage": "300-500mg ekstraktu lub spray/nalewka",
        "evidence": "Liczne badania in vitro i kliniczne",
        "sideEffects": ["alergia (głównie u osób uczulonych na pyłki)"]
    },
    
    "elderberry": {
        "name": "Czarny bez (Sambucus nigra)",
        "activeCompounds": ["antocyjany", "flawonoidy", "lektyny"],
        "spectrum": {
            "viruses": ["Influenza A i B", "HIV (in vitro)", "HSV-1", "koronawirusy"]
        },
        "mechanism": "Blokuje wnikanie wirusa do komórek (hemaglutynina), hamuje replikację, immunostymulacja",
        "dosage": "15ml syropu 4x dziennie lub 175mg ekstraktu 2x dziennie",
        "evidence": "Silne - meta-analiza pokazuje skrócenie grypy o 3-4 dni",
        "sideEffects": ["surowe owoce/liście toksyczne (cyjanogenne glikozydy)"]
    },
    
    "curcumin": {
        "name": "Kurkumina",
        "source": "Kurkuma (Curcuma longa)",
        "spectrum": {
            "bacteria": ["S. aureus", "E. coli", "H. pylori", "M. tuberculosis"],
            "fungi": ["Candida spp.", "Aspergillus"],
            "viruses": ["HIV", "HSV", "HBV", "HCV", "HPV", "Influenza"],
            "parasites": ["Plasmodium", "Leishmania", "Giardia"]
        },
        "mechanism": "Hamuje syntezę FtsZ (podział bakterii), uszkadza błonę, hamuje proteazy wirusowe",
        "dosage": "500-1000mg z piperyną (zwiększa wchłanianie 20x)",
        "evidence": "Silne in vitro, obiecujące kliniczne",
        "synergy": "wzmaga działanie antybiotyków (np. ryfampicyny)",
        "sideEffects": ["słabe wchłanianie bez pipeyny/lipidów", "może interagować z lekami"]
    },
    
    "nac": {
        "name": "N-acetylocysteina (NAC)",
        "spectrum": {
            "biofilms": ["rozbija biofilmy bakteryjne i grzybicze"],
            "bacteria": ["S. aureus biofilm", "P. aeruginosa biofilm"],
            "viruses": ["Influenza (wspomaga)"]
        },
        "mechanism": "Rozbija mostki disiarczkowe w biofilmach, prekursor glutationu, mukolityk",
        "dosage": "600-1200mg/dzień (lub więcej przy infekcjach)",
        "evidence": "Silne dla biofilmów",
        "synergy": "znacząco wzmaga działanie antybiotyków na biofilmy",
        "sideEffects": ["nudności przy wysokich dawkach"]
    },
    
    "d_mannose": {
        "name": "D-mannoza",
        "spectrum": {
            "bacteria": ["E. coli (uropatogenna)"]
        },
        "mechanism": "Wiąże się z fimbriami typu 1, blokując przyczepianie E. coli do nabłonka pęcherza",
        "dosage": "2g 3x dziennie (ostra infekcja) lub 2g/dzień (profilaktyka)",
        "evidence": "Silne - badania kliniczne pokazują skuteczność porównywalną z nitrofurantoiną",
        "sideEffects": ["biegunka przy wysokich dawkach"],
        "notes": "Specyficzna tylko dla E. coli w ZUM"
    }
}

with open('medical/natural_antimicrobials.json', 'w', encoding='utf-8') as f:
    json.dump({
        'antimicrobials': ANTIMICROBIALS,
        'count': len(ANTIMICROBIALS),
        'source': 'Scientific Literature Review'
    }, f, indent=2, ensure_ascii=False)

print(f"✅ Zapisano: {len(ANTIMICROBIALS)} naturalnych środków przeciwzakaźnych z pełnymi danymi")

# Podsumowanie
print("\n" + "="*60)
print("📊 PODSUMOWANIE SZCZEGÓŁOWYCH BAZ")
print("="*60)
print(f"   Choroby zakaźne: {len(INFECTIOUS_DISEASES)} (z pełnym opisem leczenia)")
print(f"   Środki przeciwzakaźne: {len(ANTIMICROBIALS)} (z MIC, dawkowaniem, synergią)")
print("="*60)
print("✅ Pliki: infectious_diseases.json, natural_antimicrobials.json")
