# 🧬 ChemLab AI Studio - Dokumentacja Techniczna

## 📊 Architektura Systemu (Po Naprawie)

```
┌─────────────────────────────────────────────────────────────────┐
│                     CHEMLAB AI STUDIO v2.0                      │
├─────────────────────────────────────────────────────────────────┤
│                                                                 │
│   ┌─────────────┐     ┌──────────────┐     ┌───────────────┐   │
│   │   FRONTEND  │────▶│  OLLAMA AI   │────▶│  ODPOWIEDŹ    │   │
│   │   (React)   │     │  (Agent)     │     │  (Polski)     │   │
│   └──────┬──────┘     └───────┬──────┘     └───────────────┘   │
│          │                    │                                 │
│          │ RAG Query          │ Wzbogacanie                     │
│          ▼                    ▼                                 │
│   ┌─────────────┐     ┌──────────────┐     ┌───────────────┐   │
│   │   BIOLAB    │     │   PUBCHEM    │     │    RDKIT      │   │
│   │   SERVER    │     │   (Online)   │     │   SERVER      │   │
│   │   :5002     │     │              │     │   :5001       │   │
│   └──────┬──────┘     └──────────────┘     └───────────────┘   │
│          │                                                      │
│          ▼                                                      │
│   ┌─────────────┐                                               │
│   │   DUCKDB    │  180,000+ związków chemicznych               │
│   │  (In-Memory)│  Szybkie SQL zamiast JSON w przeglądarce     │
│   └─────────────┘                                               │
│                                                                 │
└─────────────────────────────────────────────────────────────────┘
```

## 🚀 Uruchomienie

### Opcja 1: Pełny Stack (Rekomendowane)
```batch
E:\chemlab-ai-studio\start_full.bat
```

### Opcja 2: Ręczne uruchomienie
```powershell
# Terminal 1: BioLab Server (RAG + DuckDB)
cd E:\chemlab-ai-studio\python_server
pip install -r requirements.txt
python biolab_server.py

# Terminal 2: RDKit Server (Wizualizacja)
python rdkit_server.py

# Terminal 3: Frontend
cd E:\chemlab-ai-studio
npm run dev
```

## 🔌 API Endpoints

### BioLab Server (Port 5002)

| Endpoint | Metoda | Opis |
|----------|--------|------|
| `/api/search?q=<query>` | GET | Wyszukiwanie związków (RAG) |
| `/api/stats` | GET | Statystyki bazy danych |
| `/api/analyze` | POST | Analiza SMILES przez RDKit |
| `/api/calculate/molar-mass` | POST | Obliczanie masy molowej |
| `/api/rag/query` | POST | RAG context dla AI |
| `/api/similar` | POST | Wyszukiwanie podobnych molekuł |
| `/health` | GET | Status serwera |

### RDKit Server (Port 5001)

| Endpoint | Metoda | Opis |
|----------|--------|------|
| `/api/molecule/image` | POST | Generuj obraz 2D (PNG) |
| `/api/molecule/analyze` | POST | Pełna analiza molekuły |
| `/api/calculator/*` | POST | Kalkulator chemiczny |

## 🧠 Jak działa RAG?

1. **Użytkownik pyta**: "Co to jest aspiryna?"
2. **Agent wykrywa** słowa kluczowe: `aspiryna`
3. **Wysyła zapytanie** do `/api/rag/query`
4. **BioLab Server** przeszukuje DuckDB (180,000+ związków)
5. **Zwraca kontekst**:
   ```
   Znaleziono 1 związek:
   1. **aspirin**
      Wzór: C9H8O4
      Masa molowa: 180.16 g/mol
      SMILES: CC(=O)OC1=CC=CC=C1C(=O)O
   ```
6. **Kontekst jest wstrzykiwany** do promptu AI
7. **AI odpowiada** z precyzyjnymi danymi z bazy!

## 📁 Struktura Plików

```
E:\chemlab-ai-studio\
├── services/
│   ├── biolabService.ts      # 🆕 Integracja z BioLab Server
│   ├── ollamaAIService.ts    # Agent AI z RAG
│   └── ...
├── python_server/
│   ├── biolab_server.py      # 🆕 DuckDB + RAG + RDKit
│   ├── rdkit_server.py       # Wizualizacja + Kalkulator
│   └── requirements.txt      # Zależności Python
├── databases/
│   ├── chembl_*.json         # Bazy ChEMBL
│   ├── pubchem_*.json        # Bazy PubChem
│   └── ...
├── start_full.bat            # 🆕 Uruchom wszystko
└── ...
```

## 🔧 Rozwiązane Problemy

### ❌ BYŁO: Przeciążenie przeglądarki
- Frontend ładował 180,000+ rekordów JSON do pamięci
- Aplikacja się zacinała lub crashowała

### ✅ JEST: DuckDB na backendzie
- JSON ładowany RAZ przy starcie serwera Python
- Szybkie zapytania SQL (milisekundy!)
- Przeglądarka nie zna rozmiaru bazy

### ❌ BYŁO: Brak RAG
- AI polegał tylko na pamięci z treningu
- Nie miał dostępu do 180,000 związków

### ✅ JEST: Pełny RAG
- Agent automatycznie odpytuje BioLab Server
- Kontekst z bazy wstrzykiwany do promptu
- Precyzyjne odpowiedzi z danymi!

## 📦 Wymagane Zależności

### Python
```
flask
flask-cors
rdkit
pandas
duckdb
sentence-transformers  # Przyszłe: semantic search
faiss-cpu              # Przyszłe: podobieństwo strukturalne
numpy
scikit-learn
```

### Node.js
```json
{
  "react": "^19.2.3",
  "react-dom": "^19.2.3",
  "jspdf": "^4.0.0"
}
```

## 🚀 Przyszłe Ulepszenia

1. **FAISS Semantic Search** - wyszukiwanie "leki podobne do aspiryny"
2. **LangChain Agents** - łańcuchy: wyszukaj → oblicz → raportuj
3. **Vector Embeddings** - embeddingi molekularne dla podobieństwa strukturalnego
4. **Persistent DB** - zapis DuckDB do pliku (nie tylko in-memory)
