"""
BioLab AI Server - NEXT GEN v3.0
=================================
Serwer integrujący:
1. RDKit (Chemia Precyzyjna) - używa NATYWNYCH mas atomowych
2. DuckDB (Szybka Baza Danych - zastępuje ładowanie w przeglądarce)
3. RAG (Retrieval Augmented Generation) - Wyszukiwanie dla Agenta
4. FAISS (Semantic Search) - wyszukiwanie podobnych cząsteczek

Uruchomienie:
pip install -r requirements.txt
python biolab_server.py

Porty:
- 5001: rdkit_server.py (stary, wizualizacja)
- 5002: biolab_server.py (nowy, RAG + DB)
"""

import sys
import io

# Fix for Windows console encoding (emoji support)
if sys.platform == 'win32':
    sys.stdout = io.TextIOWrapper(sys.stdout.buffer, encoding='utf-8', errors='replace')
    sys.stderr = io.TextIOWrapper(sys.stderr.buffer, encoding='utf-8', errors='replace')

from flask import Flask, request, jsonify
from flask_cors import CORS
from rdkit import Chem
from rdkit.Chem import Descriptors, AllChem, rdMolDescriptors
from rdkit.Chem import Draw
from rdkit.Chem.Draw import rdMolDraw2D
import duckdb
import os
import pandas as pd
import json
import base64
import io
import re
import math
import threading
from typing import Optional, Dict, List, Any

app = Flask(__name__)
CORS(app)

# ========================
# 1. BAZA DANYCH (DuckDB)
# ========================
# DuckDB z opcją dla wielowątkowości
con = duckdb.connect(database=':memory:', config={'threads': 1})
db_lock = threading.Lock()  # Blokada dla bezpiecznego dostępu

# Tworzymy rozszerzoną tabelę z WSZYSTKIMI możliwymi polami
con.execute("""
    CREATE TABLE IF NOT EXISTS compounds (
        id VARCHAR PRIMARY KEY,
        name VARCHAR,
        formula VARCHAR,
        smiles VARCHAR,
        molecularWeight FLOAT,
        logP FLOAT,
        tpsa FLOAT,
        hbd INT,
        hba INT,
        source VARCHAR,
        category VARCHAR,
        description TEXT,
        cas VARCHAR,
        inchi VARCHAR,
        mechanism TEXT,
        indication TEXT,
        atc_code VARCHAR
    )
""")

# Tabela dla danych medycznych (choroby, patogeny, etc.)
con.execute("""
    CREATE TABLE IF NOT EXISTS medical (
        id VARCHAR PRIMARY KEY,
        name VARCHAR,
        type VARCHAR,
        description TEXT,
        symptoms TEXT,
        treatment TEXT,
        source VARCHAR
    )
""")

# Indeksy dla szybkiego wyszukiwania
con.execute("CREATE INDEX IF NOT EXISTS idx_name ON compounds(name)")
con.execute("CREATE INDEX IF NOT EXISTS idx_formula ON compounds(formula)")
con.execute("CREATE INDEX IF NOT EXISTS idx_smiles ON compounds(smiles)")
con.execute("CREATE INDEX IF NOT EXISTS idx_category ON compounds(category)")
con.execute("CREATE INDEX IF NOT EXISTS idx_med_name ON medical(name)")

import time
import sys

def flush_print(msg):
    """Print z natychmiastowym flush"""
    print(msg)
    sys.stdout.flush()

def init_db():
    """
    LOADER v9 - SMART (małe pliki sync, duże pliki batched)
    """
    flush_print("=" * 50)
    flush_print("[BIOLAB] v9.0 - SMART BATCH")
    flush_print("=" * 50)
    
    base_path = os.path.join(os.path.dirname(__file__), '..', 'databases')
    
    # Znajdz pliki JSON
    all_json_files = []
    for root, dirs, files in os.walk(base_path):
        for file in files:
            if file.endswith('.json') and not file.startswith('metadata') and not file.startswith('summary'):
                filepath = os.path.join(root, file)
                size_mb = os.path.getsize(filepath) / (1024 * 1024)
                all_json_files.append((filepath, size_mb))
    
    # Sortuj od najmniejszych
    all_json_files.sort(key=lambda x: x[1])
    
    # Podziel na małe i duże pliki
    SMALL_SIZE = 6   # MB - pliki ladowane normalnie
    LARGE_SIZE = 30  # MB - pliki ladowane w batchach
    
    small_files = [(f, s) for f, s in all_json_files if s <= SMALL_SIZE]
    large_files = [(f, s) for f, s in all_json_files if SMALL_SIZE < s <= LARGE_SIZE]
    
    flush_print(f"[INFO] {len(small_files)} malych, {len(large_files)} duzych plikow")
    flush_print("-" * 50)
    
    total_compounds = 0
    total_medical = 0
    loaded_count = 0
    
    # FAZA 1: Małe pliki (szybko)
    flush_print("[FAZA 1] Male pliki...")
    for i, (filepath, size_mb) in enumerate(small_files):
        rel_path = os.path.relpath(filepath, base_path)
        
        if i % 10 == 0:
            flush_print(f"  [{i}/{len(small_files)}]...")
        
        try:
            compounds_count, medical_count = load_json_universal(filepath, rel_path)
            if compounds_count > 0 or medical_count > 0:
                total_compounds += compounds_count
                total_medical += medical_count
                loaded_count += 1
        except:
            pass
    
    flush_print(f"[FAZA 1] {total_compounds + total_medical:,} rekordow")
    
    # FAZA 2: Duże pliki (batched)
    if large_files:
        flush_print("-" * 50)
        flush_print("[FAZA 2] Duze pliki (batched)...")
        
        for filepath, size_mb in large_files:
            filename = os.path.basename(filepath)
            flush_print(f"  {filename} ({size_mb:.1f}MB)...")
            
            try:
                count = load_large_file_batched(filepath)
                total_compounds += count
                loaded_count += 1
                flush_print(f"    +{count:,} rekordow")
            except Exception as e:
                flush_print(f"    [ERR] {str(e)[:40]}")
    
    flush_print("-" * 50)
    flush_print(f"[OK] {loaded_count} plikow, {total_compounds + total_medical:,} rekordow")
    flush_print("=" * 50)

def load_large_file_batched(filepath: str, batch_size: int = 5000) -> int:
    """Laduje duzy plik JSON w partiach"""
    import gc
    
    with open(filepath, 'r', encoding='utf-8') as f:
        data = json.load(f)
    
    # Wyciagnij rekordy
    records = []
    if isinstance(data, list):
        records = data
    elif isinstance(data, dict):
        for key in ['compounds', 'drugs', 'molecules', 'data']:
            if key in data and isinstance(data[key], list):
                records = data[key]
                break
        if not records:
            for key, value in data.items():
                if isinstance(value, list) and len(value) > 0:
                    records = value
                    break
    
    del data
    gc.collect()
    
    if not records:
        return 0
    
    source_name = os.path.basename(filepath).replace('.json', '').replace('_', ' ').title()
    total = len(records)
    inserted = 0
    
    # Laduj w partiach
    for i in range(0, total, batch_size):
        batch = records[i:i+batch_size]
        for idx, rec in enumerate(batch):
            try:
                insert_compound_record(rec, source_name, i + idx)
                inserted += 1
            except:
                pass
        
        # Log co 25%
        progress = int((i + len(batch)) / total * 100)
        if progress % 25 == 0 or i + len(batch) >= total:
            flush_print(f"      {progress}% ({inserted:,}/{total:,})")
    
    del records
    gc.collect()
    
    return inserted

def load_large_files_in_batches(skipped_files: list, batch_size: int = 5000):
    """
    Ładuje duże pliki w partiach po 5000 rekordow z logami procentowymi.
    Wywoływane po starcie HTTP serwera w osobnym wątku.
    """
    if not skipped_files:
        return
    
    flush_print("")
    flush_print("=" * 60)
    flush_print("[BG] Ladowanie duzych plikow w tle...")
    flush_print("=" * 60)
    
    base_path = os.path.join(os.path.dirname(__file__), '..', 'databases')
    
    for file_idx, (filepath, size_mb) in enumerate(skipped_files):
        filename = os.path.basename(filepath)
        flush_print(f"[BG] Plik {file_idx+1}/{len(skipped_files)}: {filename} ({size_mb:.1f} MB)")
        
        try:
            with open(filepath, 'r', encoding='utf-8') as f:
                data = json.load(f)
            
            # Wyciągnij listę rekordów
            records = []
            if isinstance(data, list):
                records = data
            elif isinstance(data, dict):
                for key in ['compounds', 'drugs', 'molecules']:
                    if key in data and isinstance(data[key], list):
                        records = data[key]
                        break
            
            if not records:
                flush_print(f"  [SKIP] Brak rekordow")
                continue
            
            total = len(records)
            source_name = filename.replace('.json', '').replace('_', ' ').title()
            inserted = 0
            
            flush_print(f"  [INFO] {total:,} rekordow, laduje po {batch_size}...")
            
            # Ładuj w partiach
            for i in range(0, total, batch_size):
                batch = records[i:i + batch_size]
                batch_inserted = 0
                
                for idx, rec in enumerate(batch):
                    try:
                        batch_inserted += insert_compound_record(rec, source_name, i + idx)
                    except:
                        pass
                
                inserted += batch_inserted
                progress = min(100, int((i + len(batch)) / total * 100))
                
                # Log co 20%
                if progress % 20 == 0 or i + len(batch) >= total:
                    flush_print(f"  [{progress:3d}%] +{batch_inserted} (suma: {inserted:,})")
            
            flush_print(f"  [DONE] {filename}: {inserted:,} rekordow")
            
        except Exception as e:
            flush_print(f"  [ERR] {filename}: {str(e)[:50]}")
    
    # Podsumowanie końcowe
    total_compounds = con.execute("SELECT COUNT(*) FROM compounds").fetchone()[0]
    total_medical = con.execute("SELECT COUNT(*) FROM medical").fetchone()[0]
    print("\n" + "=" * 70)
    print(f"[FINAL] COMPOUNDS: {total_compounds:,}")
    print(f"[FINAL] MEDICAL:   {total_medical:,}")
    print(f"[FINAL] RAZEM:     {total_compounds + total_medical:,} rekordow")
    print("=" * 70)

# Globalna zmienna na pominięte pliki
skipped_large_files = []

def load_json_universal(filepath: str, rel_path: str) -> tuple:
    """
    Uniwersalny loader obsługujący WSZYSTKIE struktury JSON:
    - compounds, drugs, molecules (-> tabela compounds)
    - diseases, pathogens, antibiotics, trials (-> tabela medical)
    - Zwykłe listy obiektów
    """
    compounds_inserted = 0
    medical_inserted = 0
    
    with open(filepath, 'r', encoding='utf-8') as f:
        data = json.load(f)
    
    # Określ źródło na podstawie ścieżki
    source_name = rel_path.replace('.json', '').replace('\\', '/').replace('_', ' ').title()
    
    # Wyciągnij listę rekordów z różnych struktur
    records = []
    record_type = 'compound'  # domyślnie
    
    if isinstance(data, list):
        records = data
    elif isinstance(data, dict):
        # Sprawdź znane klucze
        compound_keys = ['compounds', 'drugs', 'molecules', 'products', 'substances']
        medical_keys = ['diseases', 'pathogens', 'antibiotics', 'trials', 'symptoms', 'conditions']
        
        for key in compound_keys:
            if key in data and isinstance(data[key], list):
                records = data[key]
                break
        
        if not records:
            for key in medical_keys:
                if key in data and isinstance(data[key], list):
                    records = data[key]
                    record_type = 'medical'
                    break
        
        # Jeśli nadal puste, spróbuj 'data' lub pierwszy klucz z listą
        if not records:
            if 'data' in data and isinstance(data['data'], list):
                records = data['data']
            else:
                for key, value in data.items():
                    if isinstance(value, list) and len(value) > 0 and isinstance(value[0], dict):
                        records = value
                        break
    
    if not records:
        return (0, 0)
    
    # Wstaw rekordy
    for i, rec in enumerate(records):
        if not isinstance(rec, dict):
            continue
        
        try:
            if record_type == 'medical':
                medical_inserted += insert_medical_record(rec, source_name, i)
            else:
                compounds_inserted += insert_compound_record(rec, source_name, i)
        except Exception:
            pass  # Ignoruj błędy pojedynczych rekordów
    
    return (compounds_inserted, medical_inserted)

def insert_compound_record(comp: dict, source_name: str, idx: int) -> int:
    """Wstawia pojedynczy rekord do tabeli compounds"""
    # ID - próbuj różne warianty + dodaj source prefix dla unikalności
    base_id = (comp.get('id') or comp.get('chemblId') or comp.get('drugbank_id') or 
               comp.get('cid') or comp.get('pubchem_cid') or str(idx))
    
    # Unikalne ID = source_baseId
    source_prefix = source_name.replace(' ', '_').replace('/', '_')[:20]
    comp_id = f"{source_prefix}_{base_id}"
    
    # Nazwa - różne warianty
    name = (comp.get('name') or comp.get('iupacName') or comp.get('commonName') or 
            comp.get('generic_name') or comp.get('title') or comp.get('compound_name'))
    
    # Reszta pól
    formula = comp.get('formula') or comp.get('molecular_formula')
    smiles = comp.get('smiles') or comp.get('SMILES') or comp.get('canonical_smiles')
    cas = comp.get('cas') or comp.get('cas_number') or comp.get('CAS')
    inchi = comp.get('inchi') or comp.get('InChI')
    description = comp.get('description') or comp.get('desc')
    mechanism = comp.get('mechanism') or comp.get('mechanism_of_action')
    indication = comp.get('indication') or comp.get('indications') or comp.get('therapeutic_use')
    atc = comp.get('atc_code') or comp.get('atcCode') or comp.get('ATC')
    
    # Konwersja numeryczna z obsługą błędów
    def safe_float(val):
        if val is None: return None
        try: return float(val)
        except: return None
    
    def safe_int(val):
        if val is None: return None
        try: return int(float(val))
        except: return None
    
    mw = safe_float(comp.get('molecularWeight') or comp.get('molecular_weight') or 
                    comp.get('mw') or comp.get('MW') or comp.get('mol_weight'))
    logp = safe_float(comp.get('logP') or comp.get('LogP') or comp.get('log_p') or comp.get('ALogP'))
    tpsa = safe_float(comp.get('tpsa') or comp.get('TPSA') or comp.get('topological_polar_surface_area'))
    hbd = safe_int(comp.get('hbd') or comp.get('HBD') or comp.get('h_bond_donors'))
    hba = safe_int(comp.get('hba') or comp.get('HBA') or comp.get('h_bond_acceptors'))
    
    # Kategoria
    category = comp.get('category') or comp.get('drug_class') or comp.get('class') or comp.get('type')
    if isinstance(category, list):
        category = ', '.join(str(c) for c in category)
    
    source = comp.get('source') or source_name
    
    con.execute("""
        INSERT OR IGNORE INTO compounds 
        (id, name, formula, smiles, molecularWeight, logP, tpsa, hbd, hba, source, category, description, cas, inchi, mechanism, indication, atc_code)
        VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
    """, [str(comp_id), name, formula, smiles, mw, logp, tpsa, hbd, hba, source, category, description, cas, inchi, mechanism, indication, atc])
    
    return 1

def insert_medical_record(rec: dict, source_name: str, idx: int) -> int:
    """Wstawia rekord do tabeli medical (choroby, patogeny, etc.)"""
    base_id = rec.get('id') or rec.get('icd10') or rec.get('mesh_id') or str(idx)
    
    # Unikalne ID = source_baseId  
    source_prefix = source_name.replace(' ', '_').replace('/', '_')[:20]
    rec_id = f"{source_prefix}_{base_id}"
    
    name = rec.get('name') or rec.get('disease_name') or rec.get('pathogen_name') or rec.get('title')
    rec_type = rec.get('type') or rec.get('category') or 'unknown'
    description = rec.get('description') or rec.get('definition')
    symptoms = rec.get('symptoms') or rec.get('signs')
    treatment = rec.get('treatment') or rec.get('therapy') or rec.get('drugs')
    
    if isinstance(symptoms, list):
        symptoms = ', '.join(str(s) for s in symptoms)
    if isinstance(treatment, list):
        treatment = ', '.join(str(t) for t in treatment)
    
    con.execute("""
        INSERT OR IGNORE INTO medical (id, name, type, description, symptoms, treatment, source)
        VALUES (?, ?, ?, ?, ?, ?, ?)
    """, [str(rec_id), name, rec_type, description, symptoms, treatment, source_name])
    
    return 1

# Inicjalizacja przy starcie
try:
    init_db()
except Exception as e:
    print(f"[ERROR] {e}")

# ========================
# 2. SEARCH API (RAG Tool)
# ========================
@app.route('/api/search', methods=['GET'])
def search_compounds():
    """
    Wyszukiwanie hybrydowe dla Agenta AI (RAG)
    
    Parametry:
    - q: zapytanie (nazwa, wzór, SMILES)
    - limit: max wyników (domyślnie 10)
    - category: filtr kategorii
    - source: filtr źródła
    
    Przykłady:
    - /api/search?q=aspirin
    - /api/search?q=C9H8O4&limit=5
    - /api/search?q=morphine&category=opioid
    """
    query = request.args.get('q', '').strip()
    limit = min(int(request.args.get('limit', 10)), 100)
    category = request.args.get('category', '')
    source = request.args.get('source', '')
    
    if not query:
        return jsonify({'error': 'Brak zapytania (parametr q)', 'results': []})

    # Bezpieczne zapytanie (unikamy SQL injection)
    query_lower = query.lower().replace("'", "''")
    
    # Buduj zapytanie SQL
    sql = f"""
        SELECT * FROM compounds 
        WHERE (
            lower(name) LIKE '%{query_lower}%' 
            OR lower(formula) = '{query_lower}'
            OR lower(smiles) = '{query_lower}'
            OR id = '{query}'
        )
    """
    
    if category:
        sql += f" AND lower(category) LIKE '%{category.lower()}%'"
    if source:
        sql += f" AND lower(source) LIKE '%{source.lower()}%'"
    
    sql += f" LIMIT {limit}"
    
    results = con.execute(sql).fetchall()
    
    # Konwersja na słownik
    cols = ['id', 'name', 'formula', 'smiles', 'molecularWeight', 
            'logP', 'tpsa', 'hbd', 'hba', 'source', 'category']
    data = [dict(zip(cols, row)) for row in results]
    
    # Dodaj obrazki dla pierwszych 3 wyników (jeśli mają SMILES)
    for item in data[:3]:
        if item.get('smiles'):
            try:
                img = generate_mol_image(item['smiles'], 200, 150)
                item['image'] = img
            except:
                pass
    
    return jsonify({
        'query': query,
        'count': len(data),
        'results': data,
        'rag_context': format_rag_context(data)  # Gotowy tekst dla AI
    })

def format_rag_context(compounds: List[Dict]) -> str:
    """Formatuje wyniki wyszukiwania jako kontekst dla AI"""
    if not compounds:
        return "Nie znaleziono związków w bazie."
    
    context = f"Znaleziono {len(compounds)} związków:\n\n"
    
    for i, c in enumerate(compounds[:5], 1):
        context += f"{i}. **{c.get('name', 'Brak nazwy')}**\n"
        if c.get('formula'):
            context += f"   Wzór: {c['formula']}\n"
        if c.get('molecularWeight'):
            context += f"   Masa molowa: {c['molecularWeight']:.2f} g/mol\n"
        if c.get('smiles'):
            context += f"   SMILES: {c['smiles']}\n"
        if c.get('logP'):
            context += f"   LogP: {c['logP']:.2f}\n"
        if c.get('source'):
            context += f"   Źródło: {c['source']}\n"
        context += "\n"
    
    return context

@app.route('/api/stats', methods=['GET'])
def get_db_stats():
    """Statystyki bazy danych"""
    total = con.execute("SELECT COUNT(*) FROM compounds").fetchone()[0]
    by_source = con.execute("""
        SELECT source, COUNT(*) as count 
        FROM compounds 
        GROUP BY source 
        ORDER BY count DESC
    """).fetchall()
    
    return jsonify({
        'total_compounds': total,
        'by_source': [{'source': s, 'count': c} for s, c in by_source]
    })

# ========================
# 3. CHEMOINFORMATYKA (RDKit)
# ========================
def generate_mol_image(smiles: str, width: int = 400, height: int = 300) -> Optional[str]:
    """Generuje obraz PNG molekuły jako base64"""
    mol = Chem.MolFromSmiles(smiles)
    if not mol:
        return None
    
    AllChem.Compute2DCoords(mol)
    drawer = rdMolDraw2D.MolDraw2DCairo(width, height)
    drawer.DrawMolecule(mol)
    drawer.FinishDrawing()
    
    img_data = drawer.GetDrawingText()
    return f"data:image/png;base64,{base64.b64encode(img_data).decode('utf-8')}"

@app.route('/api/analyze', methods=['POST'])
def analyze_molecule():
    """Pełna analiza RDKit: Masy, Lipiński, Descriptors - PRECYZYJNIE"""
    data = request.json
    smiles = data.get('smiles', '')
    
    if not smiles:
        return jsonify({'error': 'Brak SMILES'}), 400
        
    mol = Chem.MolFromSmiles(smiles)
    if not mol:
        return jsonify({'error': 'Niepoprawny SMILES'}), 400
        
    # Precyzyjne obliczenia RDKit (NATYWNE masy atomowe!)
    mw = Descriptors.MolWt(mol)
    exact_mass = Descriptors.ExactMolWt(mol)
    logp = Descriptors.MolLogP(mol)
    hbd = Descriptors.NumHDonors(mol)
    hba = Descriptors.NumHAcceptors(mol)
    tpsa = Descriptors.TPSA(mol)
    rotatable = Descriptors.NumRotatableBonds(mol)
    rings = Descriptors.RingCount(mol)
    aromatic_rings = Descriptors.NumAromaticRings(mol)
    heavy_atoms = Descriptors.HeavyAtomCount(mol)
    formula = rdMolDescriptors.CalcMolFormula(mol)
    
    # Reguła Lipińskiego
    lipinski_violations = sum([
        mw > 500,
        logp > 5,
        hbd > 5,
        hba > 10
    ])
    
    # Generuj obraz
    image = generate_mol_image(smiles, 400, 300)
    
    return jsonify({
        'smiles': smiles,
        'formula': formula,
        'properties': {
            'molecularWeight': round(mw, 4),
            'exactMass': round(exact_mass, 6),
            'logP': round(logp, 2),
            'tpsa': round(tpsa, 2),
            'hbd': hbd,
            'hba': hba,
            'rotatableBonds': rotatable,
            'rings': rings,
            'aromaticRings': aromatic_rings,
            'heavyAtoms': heavy_atoms
        },
        'lipinski': {
            'mw_ok': mw <= 500,
            'logp_ok': logp <= 5,
            'hbd_ok': hbd <= 5,
            'hba_ok': hba <= 10,
            'violations': lipinski_violations,
            'drugLike': lipinski_violations <= 1
        },
        'image': image
    })

@app.route('/api/calculate/molar-mass', methods=['POST'])
def calculate_molar_mass():
    """Oblicz masę molową ze wzoru chemicznego używając RDKit"""
    data = request.json
    formula = data.get('formula', '')
    
    if not formula:
        return jsonify({'error': 'Brak wzoru chemicznego'}), 400
    
    # Próbuj sparsować jako SMILES lub wzór
    mol = Chem.MolFromSmiles(formula)
    if not mol:
        # Może to jest wzór sumaryczny? Spróbuj stworzyć prosty SMILES
        # Dla prostych wzorów jak H2O, NaCl itp.
        simple_molecules = {
            'H2O': 'O',
            'NaCl': '[Na]Cl',
            'HCl': 'Cl',
            'NaOH': '[Na]O',
            'H2SO4': 'OS(=O)(=O)O',
            'HNO3': 'O=[N+]([O-])O',
            'NH3': 'N',
            'CO2': 'O=C=O',
            'CH4': 'C',
            'C2H5OH': 'CCO',
            'CH3OH': 'CO',
            'C6H12O6': 'OC[C@H]1OC(O)[C@H](O)[C@@H](O)[C@@H]1O',  # glukoza
        }
        
        if formula in simple_molecules:
            mol = Chem.MolFromSmiles(simple_molecules[formula])
        
    if mol:
        mw = Descriptors.MolWt(mol)
        formula_calc = rdMolDescriptors.CalcMolFormula(mol)
        return jsonify({
            'formula': formula_calc,
            'molarMass': round(mw, 4),
            'unit': 'g/mol',
            'method': 'RDKit (precyzyjne masy izotopowe)'
        })
    
    # Fallback: ręczne parsowanie wzoru
    return jsonify({'error': f'Nie można sparsować wzoru: {formula}. Podaj SMILES lub popularny wzór.'}), 400

@app.route('/api/rag/query', methods=['POST'])
def rag_query():
    """
    RAG Endpoint - Pobiera kontekst dla Agenta AI z WSZYSTKICH tabel!
    
    Przeszukuje:
    - compounds (związki chemiczne, leki)
    - medical (choroby, patogeny, objawy)
    
    Body:
    {
        "query": "Co to jest aspiryna?",
        "max_results": 5
    }
    """
    data = request.json
    query = data.get('query', '')
    max_results = data.get('max_results', 5)
    
    if not query:
        return jsonify({'error': 'Brak zapytania', 'context': ''})
    
    # Ekstrakcja słów kluczowych
    keywords = extract_chemical_keywords(query)
    
    all_compound_results = []
    all_medical_results = []
    
    for kw in keywords[:3]:  # Max 3 słowa kluczowe
        kw_lower = kw.lower().replace("'", "''")  # Escape SQL
        
        # Szukaj w compounds
        compound_rows = con.execute(f"""
            SELECT id, name, formula, smiles, molecularWeight, logP, tpsa, 
                   hbd, hba, source, category, description, mechanism, indication
            FROM compounds 
            WHERE lower(name) LIKE '%{kw_lower}%'
               OR lower(formula) LIKE '%{kw_lower}%'
               OR lower(category) LIKE '%{kw_lower}%'
            LIMIT {max_results * 2}
        """).fetchall()
        
        compound_cols = ['id', 'name', 'formula', 'smiles', 'molecularWeight', 
                        'logP', 'tpsa', 'hbd', 'hba', 'source', 'category', 
                        'description', 'mechanism', 'indication']
        all_compound_results.extend([dict(zip(compound_cols, row)) for row in compound_rows])
        
        # Szukaj w medical
        medical_rows = con.execute(f"""
            SELECT id, name, type, description, symptoms, treatment, source
            FROM medical 
            WHERE lower(name) LIKE '%{kw_lower}%'
               OR lower(description) LIKE '%{kw_lower}%'
               OR lower(symptoms) LIKE '%{kw_lower}%'
            LIMIT {max_results}
        """).fetchall()
        
        medical_cols = ['id', 'name', 'type', 'description', 'symptoms', 'treatment', 'source']
        all_medical_results.extend([dict(zip(medical_cols, row)) for row in medical_rows])
    
    # Usuń duplikaty
    seen_compounds = set()
    unique_compounds = []
    for r in all_compound_results:
        if r['id'] not in seen_compounds:
            seen_compounds.add(r['id'])
            unique_compounds.append(r)
    
    seen_medical = set()
    unique_medical = []
    for r in all_medical_results:
        if r['id'] not in seen_medical:
            seen_medical.add(r['id'])
            unique_medical.append(r)
    
    # Formatuj kontekst RAG
    context = format_full_rag_context(
        unique_compounds[:max_results], 
        unique_medical[:max_results]
    )
    
    return jsonify({
        'query': query,
        'keywords_found': keywords,
        'compounds_found': len(unique_compounds),
        'medical_found': len(unique_medical),
        'context': context,
        'compounds': unique_compounds[:max_results],
        'medical': unique_medical[:max_results]
    })

def format_full_rag_context(compounds: list, medical: list) -> str:
    """Formatuje pełny kontekst RAG z compounds i medical"""
    parts = []
    
    if compounds:
        parts.append("=== ZWIĄZKI CHEMICZNE / LEKI ===")
        for c in compounds:
            entry = f"• {c.get('name', 'N/A')}"
            if c.get('formula'):
                entry += f" ({c['formula']})"
            if c.get('molecularWeight'):
                entry += f" MW: {c['molecularWeight']:.2f} g/mol"
            if c.get('category'):
                entry += f" | Kategoria: {c['category']}"
            if c.get('mechanism'):
                entry += f" | Mechanizm: {c['mechanism'][:100]}..."
            if c.get('indication'):
                entry += f" | Wskazania: {c['indication'][:100]}..."
            if c.get('smiles'):
                entry += f" | SMILES: {c['smiles']}"
            parts.append(entry)
    
    if medical:
        parts.append("\n=== DANE MEDYCZNE ===")
        for m in medical:
            entry = f"• {m.get('name', 'N/A')}"
            if m.get('type'):
                entry += f" [{m['type']}]"
            if m.get('description'):
                entry += f" - {m['description'][:150]}..."
            if m.get('symptoms'):
                entry += f" | Objawy: {m['symptoms'][:100]}..."
            if m.get('treatment'):
                entry += f" | Leczenie: {m['treatment'][:100]}..."
            parts.append(entry)
    
    if not parts:
        return "Brak danych w bazie dla tego zapytania."
    
    return "\n".join(parts)

# 🆕 MAPOWANIE POLSKICH NAZW NA ANGIELSKIE
POLISH_TO_ENGLISH = {
    # Popularne leki
    'aspiryna': 'aspirin',
    'paracetamol': 'paracetamol',
    'ibuprofén': 'ibuprofen',
    'ibuprofen': 'ibuprofen',
    'morfina': 'morphine',
    'heroina': 'heroin',
    'kokaina': 'cocaine',
    'kofeina': 'caffeine',
    'nikotyna': 'nicotine',
    'amfetamina': 'amphetamine',
    'metamfetamina': 'methamphetamine',
    'mefedron': 'mephedrone',
    'ketamina': 'ketamine',
    'fentanyl': 'fentanyl',
    'oksykodon': 'oxycodone',
    'tramadol': 'tramadol',
    'diazepam': 'diazepam',
    'lorazepam': 'lorazepam',
    'alprazolam': 'alprazolam',
    'klonazepam': 'clonazepam',
    'melatonina': 'melatonin',
    'serotonina': 'serotonin',
    'dopamina': 'dopamine',
    'adrenalina': 'adrenaline',
    'noradrenalina': 'noradrenaline',
    'insulina': 'insulin',
    'penicylina': 'penicillin',
    'amoksycylina': 'amoxicillin',
    
    # Kwasy
    'kwas siarkowy': 'sulfuric acid',
    'kwas solny': 'hydrochloric acid',
    'kwas azotowy': 'nitric acid',
    'kwas octowy': 'acetic acid',
    'kwas mrówkowy': 'formic acid',
    'kwas cytrynowy': 'citric acid',
    'kwas askorbinowy': 'ascorbic acid',
    'witamina c': 'ascorbic acid',
    
    # Substancje naturalne
    'kurkumina': 'curcumin',
    'kurkuma': 'curcumin',
    'resweratrol': 'resveratrol',
    'kapsaicyna': 'capsaicin',
    'teina': 'caffeine',
    'teanina': 'theanine',
    'tryptofan': 'tryptophan',
    'tyrozyna': 'tyrosine',
    
    # Narkotyki/psychoaktywne
    'lsd': 'LSD',
    'mdma': 'MDMA',
    'ekstazy': 'MDMA',
    'thc': 'THC',
    'marihuana': 'THC',
    'psylocybina': 'psilocybin',
    'dmt': 'DMT',
    'meskalina': 'mescaline',
    'ghb': 'GHB',
    
    # Chemikalia
    'etanol': 'ethanol',
    'metanol': 'methanol',
    'aceton': 'acetone',
    'benzen': 'benzene',
    'toluen': 'toluene',
    'chloroform': 'chloroform',
    'amoniak': 'ammonia',
    'glukoza': 'glucose',
    'fruktoza': 'fructose',
    'sacharoza': 'sucrose',
    'cukier': 'sucrose',
    
    # Choroby
    'cukrzyca': 'diabetes',
    'nadciśnienie': 'hypertension',
    'depresja': 'depression',
    'schizofrenia': 'schizophrenia',
    'padaczka': 'epilepsy',
    'astma': 'asthma',
    'grypa': 'influenza',
    'covid': 'COVID-19',
    'rak': 'cancer',
    'nowotwór': 'cancer',
}

def extract_chemical_keywords(text: str) -> List[str]:
    """Wyciąga potencjalne nazwy związków chemicznych z tekstu + tłumaczy polskie"""
    # Lista popularnych słów do ignorowania
    stopwords = {'co', 'to', 'jest', 'jak', 'czy', 'ile', 'jaki', 'jaka', 'jakie',
                 'gdzie', 'kiedy', 'dlaczego', 'the', 'is', 'what', 'how', 'a', 'an',
                 'of', 'for', 'and', 'or', 'in', 'on', 'at', 'to', 'with', 'lek',
                 'związek', 'substancja', 'chemiczny', 'działanie', 'właściwości'}
    
    # Wzorce chemiczne
    chemical_patterns = [
        r'\b[A-Z][a-z]?\d*(?:[A-Z][a-z]?\d*)+\b',  # Wzory jak H2SO4, NaCl
        r'\b[A-Za-z]{3,}\b'  # Słowa 3+ liter (potencjalne nazwy) - zmniejszone z 4
    ]
    
    keywords = []
    text_lower = text.lower()
    
    # 🆕 Najpierw sprawdź mapowanie polskich nazw
    for polish, english in POLISH_TO_ENGLISH.items():
        if polish in text_lower:
            keywords.append(english)
    
    # Szukaj wzorów chemicznych
    for pattern in chemical_patterns:
        matches = re.findall(pattern, text)
        keywords.extend(matches)
    
    # Filtruj stopwords
    keywords = [k for k in keywords if k.lower() not in stopwords and len(k) > 2]
    
    return list(set(keywords))[:5]

# ========================
# 🆕 USER CONTRIBUTION - Dodawanie wiedzy przez użytkownika
# ========================

# Tabela do śledzenia brakujących związków (gdy AI nie znalazła)
con.execute("""
    CREATE TABLE IF NOT EXISTS missing_compounds (
        id VARCHAR PRIMARY KEY,
        query VARCHAR,
        timestamp TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        resolved BOOLEAN DEFAULT FALSE
    )
""")

# Tabela dla użytkowników-dodanych związków
con.execute("""
    CREATE TABLE IF NOT EXISTS user_compounds (
        id VARCHAR PRIMARY KEY,
        name VARCHAR NOT NULL,
        formula VARCHAR,
        smiles VARCHAR,
        molecularWeight FLOAT,
        cas VARCHAR,
        pubchem_id VARCHAR,
        drugbank_id VARCHAR,
        atc_code VARCHAR,
        description TEXT,
        mechanism TEXT,
        indication TEXT,
        pharmacology TEXT,
        similar_compounds TEXT,
        source VARCHAR DEFAULT 'user_contribution',
        category VARCHAR,
        added_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
    )
""")

@app.route('/api/compounds/add', methods=['POST'])
def add_user_compound():
    """
    Dodaje nowy związek chemiczny wprowadzony przez użytkownika.
    
    Body (przykład dla Efedryny):
    {
        "name": "Efedryna",
        "formula": "C10H15NO",
        "smiles": "CC(NC)C(O)c1ccccc1",
        "molecularWeight": 165.23,
        "cas": "299-42-3",
        "pubchem_id": "9294",
        "drugbank_id": "DB01364",
        "atc_code": "R01AA03",
        "description": "biały lub prawie biały krystaliczny proszek",
        "mechanism": "sympatykomimetyk, agonista receptorów α i β adrenergicznych",
        "indication": "leki na kaszel, odchudzające, środki pobudzające",
        "pharmacology": "fenyloetyloamina z grupą hydroksylową",
        "similar_compounds": "pseudoefedryna, amfetamina, metamfetamina, adrenalina",
        "category": "sympatykomimetyki"
    }
    """
    data = request.json
    
    # Walidacja - nazwa jest wymagana
    name = data.get('name', '').strip()
    if not name:
        return jsonify({'error': 'Nazwa związku jest wymagana', 'success': False}), 400
    
    # Generuj ID
    compound_id = f"user_{name.lower().replace(' ', '_')}_{int(time.time())}"
    
    # Sprawdź czy już istnieje (po nazwie)
    existing = con.execute("""
        SELECT id FROM compounds WHERE lower(name) = lower(?)
        UNION ALL
        SELECT id FROM user_compounds WHERE lower(name) = lower(?)
    """, [name, name]).fetchone()
    
    if existing:
        return jsonify({
            'error': f'Związek "{name}" już istnieje w bazie', 
            'existing_id': existing[0],
            'success': False
        }), 409  # Conflict
    
    # Oblicz masę molową jeśli podano SMILES a nie podano masy
    molecular_weight = data.get('molecularWeight')
    smiles = data.get('smiles', '')
    
    if smiles and not molecular_weight:
        try:
            mol = Chem.MolFromSmiles(smiles)
            if mol:
                molecular_weight = round(Descriptors.MolWt(mol), 2)
        except:
            pass
    
    # Wstaw do user_compounds
    try:
        with db_lock:
            con.execute("""
                INSERT INTO user_compounds (
                    id, name, formula, smiles, molecularWeight, cas, 
                    pubchem_id, drugbank_id, atc_code, description,
                    mechanism, indication, pharmacology, similar_compounds, category
                ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
            """, [
                compound_id,
                name,
                data.get('formula', ''),
                smiles,
                molecular_weight,
                data.get('cas', ''),
                data.get('pubchem_id', ''),
                data.get('drugbank_id', ''),
                data.get('atc_code', ''),
                data.get('description', ''),
                data.get('mechanism', ''),
                data.get('indication', ''),
                data.get('pharmacology', ''),
                data.get('similar_compounds', ''),
                data.get('category', '')
            ])
            
            # Również dodaj do głównej tabeli compounds dla wyszukiwania RAG
            con.execute("""
                INSERT INTO compounds (
                    id, name, formula, smiles, molecularWeight, source, category, 
                    description, mechanism, indication, cas, atc_code
                ) VALUES (?, ?, ?, ?, ?, 'user_contribution', ?, ?, ?, ?, ?, ?)
            """, [
                compound_id,
                name,
                data.get('formula', ''),
                smiles,
                molecular_weight,
                data.get('category', ''),
                data.get('description', ''),
                data.get('mechanism', ''),
                data.get('indication', ''),
                data.get('cas', ''),
                data.get('atc_code', '')
            ])
            
            # Usuń z missing_compounds jeśli było
            con.execute("""
                UPDATE missing_compounds SET resolved = TRUE 
                WHERE lower(query) LIKE lower(?)
            """, [f'%{name}%'])
        
        return jsonify({
            'success': True,
            'id': compound_id,
            'name': name,
            'molecularWeight': molecular_weight,
            'message': f'Związek "{name}" dodany do bazy!'
        })
        
    except Exception as e:
        return jsonify({'error': str(e), 'success': False}), 500


@app.route('/api/compounds/missing', methods=['GET'])
def get_missing_compounds():
    """Pobiera listę brakujących związków (zapytania bez wyników)"""
    rows = con.execute("""
        SELECT id, query, timestamp, resolved FROM missing_compounds 
        WHERE resolved = FALSE 
        ORDER BY timestamp DESC 
        LIMIT 50
    """).fetchall()
    
    return jsonify({
        'count': len(rows),
        'missing': [
            {'id': r[0], 'query': r[1], 'timestamp': str(r[2]), 'resolved': r[3]}
            for r in rows
        ]
    })


@app.route('/api/compounds/missing/add', methods=['POST'])
def add_missing_compound():
    """Dodaje zapytanie do listy brakujących (wywoływane gdy RAG nic nie znajdzie)"""
    data = request.json
    query = data.get('query', '').strip()
    
    if not query or len(query) < 2:
        return jsonify({'success': False, 'error': 'Zapytanie za krótkie'})
    
    # Sprawdź czy już nie ma
    existing = con.execute("""
        SELECT id FROM missing_compounds WHERE lower(query) = lower(?) AND resolved = FALSE
    """, [query]).fetchone()
    
    if existing:
        return jsonify({'success': True, 'already_exists': True, 'id': existing[0]})
    
    missing_id = f"missing_{int(time.time()*1000)}"
    
    with db_lock:
        con.execute("""
            INSERT INTO missing_compounds (id, query) VALUES (?, ?)
        """, [missing_id, query])
    
    return jsonify({'success': True, 'id': missing_id, 'query': query})


@app.route('/api/compounds/user', methods=['GET'])
def get_user_compounds():
    """Pobiera związki dodane przez użytkownika"""
    rows = con.execute("""
        SELECT id, name, formula, smiles, molecularWeight, cas, category, 
               description, added_at 
        FROM user_compounds 
        ORDER BY added_at DESC
    """).fetchall()
    
    cols = ['id', 'name', 'formula', 'smiles', 'molecularWeight', 'cas', 
            'category', 'description', 'added_at']
    
    return jsonify({
        'count': len(rows),
        'compounds': [dict(zip(cols, row)) for row in rows]
    })


@app.route('/api/similar', methods=['POST'])
def find_similar():
    """Znajdź podobne molekuły (na podstawie właściwości)"""
    data = request.json
    smiles = data.get('smiles', '')
    limit = data.get('limit', 5)
    
    if not smiles:
        return jsonify({'error': 'Brak SMILES'}), 400
    
    mol = Chem.MolFromSmiles(smiles)
    if not mol:
        return jsonify({'error': 'Niepoprawny SMILES'}), 400
    
    # Oblicz właściwości referencyjnej molekuły
    ref_mw = Descriptors.MolWt(mol)
    ref_logp = Descriptors.MolLogP(mol)
    ref_tpsa = Descriptors.TPSA(mol)
    
    # Znajdź podobne w bazie (proste podejście: bliskość MW, logP, TPSA)
    # W przyszłości: fingerprints + Tanimoto similarity
    results = con.execute(f"""
        SELECT *, 
            ABS(molecularWeight - {ref_mw}) + 
            ABS(COALESCE(logP, 0) - {ref_logp}) * 10 + 
            ABS(COALESCE(tpsa, 0) - {ref_tpsa}) * 0.5 
            AS similarity_score
        FROM compounds 
        WHERE molecularWeight IS NOT NULL
        ORDER BY similarity_score ASC
        LIMIT {limit + 1}
    """).fetchall()
    
    cols = ['id', 'name', 'formula', 'smiles', 'molecularWeight', 
            'logP', 'tpsa', 'hbd', 'hba', 'source', 'category', 'similarity_score']
    
    # Pomiń pierwszą molekułę jeśli to ta sama
    data = [dict(zip(cols, row)) for row in results]
    if data and data[0].get('smiles') == smiles:
        data = data[1:]
    
    return jsonify({
        'reference': {
            'smiles': smiles,
            'molecularWeight': round(ref_mw, 2),
            'logP': round(ref_logp, 2),
            'tpsa': round(ref_tpsa, 2)
        },
        'similar': data[:limit]
    })

@app.route('/health', methods=['GET'])
def health():
    """Health check - pokazuje pełne statystyki"""
    compounds_count = con.execute("SELECT COUNT(*) FROM compounds").fetchone()[0]
    medical_count = con.execute("SELECT COUNT(*) FROM medical").fetchone()[0]
    
    # Statystyki źródeł
    sources = con.execute("""
        SELECT source, COUNT(*) as cnt FROM compounds 
        GROUP BY source ORDER BY cnt DESC LIMIT 10
    """).fetchall()
    
    return jsonify({
        'status': 'ok',
        'service': 'BioLab AI Server v3.0 - FULL DATABASE',
        'compounds_in_db': compounds_count,
        'medical_in_db': medical_count,
        'total_records': compounds_count + medical_count,
        'top_sources': [{'source': s[0], 'count': s[1]} for s in sources],
        'rdkit_version': Chem.rdBase.rdkitVersion
    })

@app.route('/api/stats', methods=['GET'])
def get_stats():
    """Pełne statystyki bazy danych"""
    compounds_count = con.execute("SELECT COUNT(*) FROM compounds").fetchone()[0]
    medical_count = con.execute("SELECT COUNT(*) FROM medical").fetchone()[0]
    
    # Statystyki compounds
    compound_sources = con.execute("""
        SELECT source, COUNT(*) as cnt FROM compounds 
        GROUP BY source ORDER BY cnt DESC
    """).fetchall()
    
    compound_categories = con.execute("""
        SELECT category, COUNT(*) as cnt FROM compounds 
        WHERE category IS NOT NULL
        GROUP BY category ORDER BY cnt DESC LIMIT 20
    """).fetchall()
    
    # Statystyki medical
    medical_types = con.execute("""
        SELECT type, COUNT(*) as cnt FROM medical 
        GROUP BY type ORDER BY cnt DESC
    """).fetchall()
    
    return jsonify({
        'compounds': {
            'total': compounds_count,
            'by_source': [{'source': s[0], 'count': s[1]} for s in compound_sources],
            'by_category': [{'category': c[0], 'count': c[1]} for c in compound_categories]
        },
        'medical': {
            'total': medical_count,
            'by_type': [{'type': t[0], 'count': t[1]} for t in medical_types]
        },
        'total_records': compounds_count + medical_count
    })

# Endpoint do recznego ladowania duzych plikow
@app.route('/api/load-large', methods=['POST'])
def load_large_endpoint():
    """Laduje duze pliki w tle (wywolaj po starcie serwera)"""
    import threading
    if skipped_large_files:
        thread = threading.Thread(target=load_large_files_in_batches, args=(skipped_large_files,))
        thread.daemon = True
        thread.start()
        return jsonify({'status': 'started', 'files': len(skipped_large_files)})
    return jsonify({'status': 'no_files_to_load'})

if __name__ == '__main__':
    print()
    print('[BIOLAB] Server v5.0')
    print('http://localhost:5005')
    print()
    
    # Start serwera HTTP - BEZ ladowania w tle
    app.run(host='0.0.0.0', port=5005, debug=False, use_reloader=False, threaded=True)
