"""
╔══════════════════════════════════════════════════════════════════════════════╗
║                    DATABASE ANALYZER AGENT                                    ║
║                    "Konserwator Bazy Danych"                                  ║
╠══════════════════════════════════════════════════════════════════════════════╣
║  CELE:                                                                       ║
║  1. Analizować bazę i znajdować BRAKI                                        ║
║  2. Sugerować nowe związki (pochodne, spokrewnione)                         ║
║  3. Tworzyć listę DO ZATWIERDZENIA                                          ║
║  4. Po zatwierdzeniu - pobierać z internetu                                 ║
║  5. Uruchamiać się RAZ DZIENNIE (lub na żądanie)                            ║
╚══════════════════════════════════════════════════════════════════════════════╝

HARMONOGRAM:
- Codziennie o 03:00 (lub konfigurowalnie) - analiza bazy
- Wynik: lista sugestii w pliku JSON do zatwierdzenia
- Po zatwierdzeniu przez użytkownika - pobieranie danych
"""

import os
import json
import sqlite3
import requests
from datetime import datetime, timedelta
from typing import Dict, List, Optional, Set, Tuple
from dataclasses import dataclass, asdict
from enum import Enum
import time
import threading
import schedule
import hashlib

# ═══════════════════════════════════════════════════════════════
# 📦 STRUKTURY DANYCH
# ═══════════════════════════════════════════════════════════════

class SuggestionType(Enum):
    """Typ sugestii"""
    DERIVATIVE = "pochodna"           # Pochodna istniejącego związku
    RELATED = "spokrewniony"          # Spokrewniony chemicznie
    METABOLITE = "metabolit"          # Metabolit
    PRODRUG = "prolek"                # Prolek
    ANALOG = "analog"                 # Analog strukturalny
    MISSING_DATA = "brakujące_dane"   # Związek istnieje ale brak danych
    CATEGORY_GAP = "luka_kategorii"   # Brak związków w kategorii
    USER_SEARCHED = "szukany"         # Użytkownik szukał ale nie ma w bazie


@dataclass
class CompoundSuggestion:
    """Sugestia nowego związku do dodania"""
    id: str
    name: str
    suggestion_type: SuggestionType
    reason: str
    related_to: Optional[str]  # Z czym spokrewniony
    priority: int  # 1-5 (5 = najważniejsze)
    estimated_sources: List[str]  # Gdzie można znaleźć
    created_at: str
    status: str  # "pending", "approved", "rejected", "fetched"
    fetched_data: Optional[Dict] = None


# ═══════════════════════════════════════════════════════════════
# 🔬 WZORCE CHEMICZNE DO ANALIZY
# ═══════════════════════════════════════════════════════════════

# Typowe pochodne dla różnych klas związków
DERIVATIVE_PATTERNS = {
    "amfetamina": [
        "metamfetamina", "MDMA", "MDA", "MDEA", "DOM", "DOB", "DOI",
        "2C-B", "2C-I", "2C-E", "4-FA", "4-FMA", "2-FA", "3-FA",
        "4-methylamphetamine", "PMA", "PMMA"
    ],
    "katynon": [
        "mefedron", "metylon", "MDPV", "α-PVP", "pentedron", "butylon",
        "etylon", "nefedron", "flefedon", "4-MEC", "3-MMC", "4-CMC"
    ],
    "benzodiazepina": [
        "diazepam", "alprazolam", "klonazepam", "lorazepam", "temazepam",
        "flurazepam", "nitrazepam", "flunitrazepam", "midazolam",
        "etizolam", "flualprazolam", "clonazolam", "flubromazolam"
    ],
    "opioid": [
        "morfina", "kodeina", "heroina", "fentanyl", "metadon", "tramadol",
        "oksykodon", "hydrokodon", "buprenorfina", "karfentanyl",
        "sufentanyl", "alfentanyl", "remifentanyl"
    ],
    "kanabinoid": [
        "THC", "CBD", "CBN", "CBG", "THCV", "JWH-018", "JWH-073",
        "AM-2201", "UR-144", "XLR-11", "AB-FUBINACA", "MDMB-FUBINACA"
    ],
    "tryptamina": [
        "DMT", "5-MeO-DMT", "psilocybina", "psilocyna", "4-AcO-DMT",
        "DPT", "DiPT", "MiPT", "AMT", "5-MeO-MiPT"
    ],
    "fenyloetyloamina": [
        "meskaliną", "2C-B", "2C-I", "2C-E", "2C-C", "2C-D", "2C-T-7",
        "NBOMe", "25I-NBOMe", "25C-NBOMe", "25B-NBOMe"
    ],
    "barbituran": [
        "fenobarbital", "pentobarbital", "secobarbital", "amobarbital",
        "butalbital", "tiopental"
    ]
}

# Grupy funkcyjne i ich modyfikacje
FUNCTIONAL_GROUP_MODIFICATIONS = {
    "N-metyl": {"prefix": "N-methyl-", "suffix": ""},
    "N-etyl": {"prefix": "N-ethyl-", "suffix": ""},
    "4-fluoro": {"prefix": "4-fluoro-", "suffix": ""},
    "4-chloro": {"prefix": "4-chloro-", "suffix": ""},
    "4-bromo": {"prefix": "4-bromo-", "suffix": ""},
    "3-metoksy": {"prefix": "3-methoxy-", "suffix": ""},
    "4-metoksy": {"prefix": "4-methoxy-", "suffix": ""},
    "alfa-metyl": {"prefix": "α-methyl-", "suffix": ""},
    "beta-hydroksy": {"prefix": "β-hydroxy-", "suffix": ""}
}


class DatabaseAnalyzerAgent:
    """
    Agent analizujący bazę danych i sugerujący nowe związki
    """
    
    def __init__(self, data_path: str = "E:/chemlab-ai-studio/agent_data"):
        print("="*60)
        print("🔬 DATABASE ANALYZER AGENT - Inicjalizacja")
        print("="*60)
        
        self.data_path = data_path
        os.makedirs(data_path, exist_ok=True)
        
        # Plik z sugestiami do zatwierdzenia
        self.suggestions_file = os.path.join(data_path, "pending_suggestions.json")
        self.history_file = os.path.join(data_path, "suggestions_history.json")
        self.config_file = os.path.join(data_path, "analyzer_config.json")
        
        # Załaduj konfigurację
        self.config = self._load_config()
        
        # Statystyki
        self.last_analysis: Optional[datetime] = None
        self.suggestions: List[CompoundSuggestion] = []
        
        # Załaduj istniejące sugestie
        self._load_suggestions()
        
        print(f"📋 Załadowano {len(self.suggestions)} oczekujących sugestii")
        print(f"⏰ Harmonogram: codziennie o {self.config['analysis_time']}")
        print("="*60)
    
    def _load_config(self) -> Dict:
        """Ładuje konfigurację"""
        default_config = {
            "analysis_time": "03:00",  # Godzina analizy
            "max_suggestions_per_day": 20,
            "min_priority": 2,
            "auto_fetch_priority_5": False,  # Czy automatycznie pobierać najważniejsze
            "sources_priority": ["pubchem", "chembl", "wikipedia", "arxiv"],
            "enabled": True
        }
        
        if os.path.exists(self.config_file):
            try:
                with open(self.config_file, 'r', encoding='utf-8') as f:
                    loaded = json.load(f)
                    return {**default_config, **loaded}
            except:
                pass
        
        # Zapisz domyślną konfigurację
        with open(self.config_file, 'w', encoding='utf-8') as f:
            json.dump(default_config, f, indent=2, ensure_ascii=False)
        
        return default_config
    
    def _load_suggestions(self):
        """Ładuje oczekujące sugestie"""
        if os.path.exists(self.suggestions_file):
            try:
                with open(self.suggestions_file, 'r', encoding='utf-8') as f:
                    data = json.load(f)
                    self.suggestions = [
                        CompoundSuggestion(
                            id=s['id'],
                            name=s['name'],
                            suggestion_type=SuggestionType(s['suggestion_type']),
                            reason=s['reason'],
                            related_to=s.get('related_to'),
                            priority=s['priority'],
                            estimated_sources=s['estimated_sources'],
                            created_at=s['created_at'],
                            status=s['status'],
                            fetched_data=s.get('fetched_data')
                        ) for s in data
                    ]
            except Exception as e:
                print(f"⚠️ Błąd ładowania sugestii: {e}")
                self.suggestions = []
    
    def _save_suggestions(self):
        """Zapisuje sugestie do pliku"""
        data = []
        for s in self.suggestions:
            item = asdict(s)
            item['suggestion_type'] = s.suggestion_type.value
            data.append(item)
        
        with open(self.suggestions_file, 'w', encoding='utf-8') as f:
            json.dump(data, f, indent=2, ensure_ascii=False)
    
    def _generate_id(self, name: str) -> str:
        """Generuje unikalne ID dla sugestii"""
        hash_input = f"{name}_{datetime.now().isoformat()}"
        return hashlib.md5(hash_input.encode()).hexdigest()[:12]
    
    # ═══════════════════════════════════════════════════════════════
    # 🔍 ANALIZA BAZY DANYCH
    # ═══════════════════════════════════════════════════════════════
    
    def analyze_database(self) -> Dict:
        """
        Główna funkcja analizy bazy danych.
        Znajduje braki i tworzy sugestie.
        """
        print("\n" + "="*60)
        print("🔬 ROZPOCZYNAM ANALIZĘ BAZY DANYCH")
        print(f"⏰ {datetime.now().strftime('%Y-%m-%d %H:%M:%S')}")
        print("="*60)
        
        start_time = time.time()
        new_suggestions = []
        
        # 1. Pobierz obecne związki z bazy
        print("\n📂 Pobieram listę związków z BioLab DB...")
        existing_compounds = self._get_existing_compounds()
        existing_names = set(c.lower() for c in existing_compounds.keys())
        print(f"   ✓ Znaleziono {len(existing_names)} związków w bazie")
        
        # 2. Analiza pochodnych
        print("\n🧬 Analiza pochodnych i spokrewnionych...")
        derivative_suggestions = self._analyze_derivatives(existing_names)
        new_suggestions.extend(derivative_suggestions)
        print(f"   ✓ Znaleziono {len(derivative_suggestions)} brakujących pochodnych")
        
        # 3. Analiza historii wyszukiwań (czego użytkownik szukał ale nie ma)
        print("\n🔎 Analiza historii wyszukiwań...")
        search_suggestions = self._analyze_search_history(existing_names)
        new_suggestions.extend(search_suggestions)
        print(f"   ✓ Znaleziono {len(search_suggestions)} szukanych ale brakujących")
        
        # 4. Analiza niekompletnych danych
        print("\n📊 Analiza niekompletnych rekordów...")
        incomplete_suggestions = self._analyze_incomplete_records(existing_compounds)
        new_suggestions.extend(incomplete_suggestions)
        print(f"   ✓ Znaleziono {len(incomplete_suggestions)} rekordów do uzupełnienia")
        
        # 5. Analiza luk w kategoriach
        print("\n📁 Analiza luk w kategoriach...")
        category_suggestions = self._analyze_category_gaps(existing_compounds)
        new_suggestions.extend(category_suggestions)
        print(f"   ✓ Znaleziono {len(category_suggestions)} luk kategorii")
        
        # Filtruj duplikaty i sortuj po priorytecie
        new_suggestions = self._deduplicate_suggestions(new_suggestions)
        new_suggestions.sort(key=lambda x: -x.priority)
        
        # Ogranicz do max_suggestions_per_day
        max_sugg = self.config['max_suggestions_per_day']
        if len(new_suggestions) > max_sugg:
            print(f"\n⚠️ Ograniczam do {max_sugg} najważniejszych sugestii")
            new_suggestions = new_suggestions[:max_sugg]
        
        # Dodaj do głównej listy
        for sugg in new_suggestions:
            if not any(s.name.lower() == sugg.name.lower() for s in self.suggestions):
                self.suggestions.append(sugg)
        
        # Zapisz
        self._save_suggestions()
        
        elapsed = time.time() - start_time
        self.last_analysis = datetime.now()
        
        # Podsumowanie
        print("\n" + "="*60)
        print("📊 PODSUMOWANIE ANALIZY")
        print("="*60)
        print(f"⏱️  Czas analizy: {elapsed:.2f}s")
        print(f"🆕 Nowe sugestie: {len(new_suggestions)}")
        print(f"📋 Łącznie oczekujących: {len([s for s in self.suggestions if s.status == 'pending'])}")
        print(f"✅ Zatwierdzonych: {len([s for s in self.suggestions if s.status == 'approved'])}")
        print(f"❌ Odrzuconych: {len([s for s in self.suggestions if s.status == 'rejected'])}")
        print("="*60)
        
        # Pokaż top 5 sugestii
        pending = [s for s in self.suggestions if s.status == 'pending'][:5]
        if pending:
            print("\n🔝 TOP 5 SUGESTII DO ZATWIERDZENIA:")
            for i, s in enumerate(pending, 1):
                print(f"   {i}. [{s.priority}⭐] {s.name}")
                print(f"      Powód: {s.reason}")
                print(f"      Źródła: {', '.join(s.estimated_sources)}")
        
        return {
            "analysis_time": datetime.now().isoformat(),
            "elapsed_seconds": elapsed,
            "new_suggestions": len(new_suggestions),
            "total_pending": len([s for s in self.suggestions if s.status == 'pending']),
            "suggestions": [asdict(s) for s in new_suggestions]
        }
    
    def _get_existing_compounds(self) -> Dict[str, Dict]:
        """Pobiera istniejące związki z BioLab DB"""
        try:
            response = requests.get(
                "http://localhost:5005/api/compounds/all",
                timeout=30
            )
            if response.status_code == 200:
                data = response.json()
                compounds = data.get('compounds', [])
                return {c.get('name', ''): c for c in compounds if c.get('name')}
        except Exception as e:
            print(f"⚠️ Błąd pobierania z BioLab: {e}")
        
        # Fallback - załaduj z lokalnych JSON-ów
        return self._load_from_local_jsons()
    
    def _load_from_local_jsons(self) -> Dict[str, Dict]:
        """Ładuje związki z lokalnych plików JSON"""
        compounds = {}
        db_path = "E:/chemlab-ai-studio/databases"
        
        json_files = [
            "chembl_100k.json",
            "MEGA_psychoactive_database.json",
            "pubchem_10k.json"
        ]
        
        for filename in json_files:
            filepath = os.path.join(db_path, filename)
            if os.path.exists(filepath):
                try:
                    with open(filepath, 'r', encoding='utf-8') as f:
                        data = json.load(f)
                        if isinstance(data, list):
                            for c in data[:1000]:  # Limit dla szybkości
                                name = c.get('name') or c.get('pref_name', '')
                                if name:
                                    compounds[name] = c
                except:
                    pass
        
        return compounds
    
    def _analyze_derivatives(self, existing_names: Set[str]) -> List[CompoundSuggestion]:
        """Analizuje brakujące pochodne"""
        suggestions = []
        
        for base_compound, derivatives in DERIVATIVE_PATTERNS.items():
            # Sprawdź czy mamy bazowy związek
            has_base = base_compound.lower() in existing_names
            
            for derivative in derivatives:
                if derivative.lower() not in existing_names:
                    # Brakuje tej pochodnej
                    priority = 4 if has_base else 3  # Wyższy priorytet jeśli mamy bazę
                    
                    suggestions.append(CompoundSuggestion(
                        id=self._generate_id(derivative),
                        name=derivative,
                        suggestion_type=SuggestionType.DERIVATIVE,
                        reason=f"Pochodna {base_compound} - mamy bazę, brakuje tej pochodnej" if has_base else f"Pochodna {base_compound}",
                        related_to=base_compound,
                        priority=priority,
                        estimated_sources=["pubchem", "chembl", "wikipedia"],
                        created_at=datetime.now().isoformat(),
                        status="pending"
                    ))
        
        return suggestions
    
    def _analyze_search_history(self, existing_names: Set[str]) -> List[CompoundSuggestion]:
        """Analizuje historię wyszukiwań - co użytkownik szukał ale nie znalazł"""
        suggestions = []
        
        # Sprawdź bazę agenta
        agent_db = "E:/chemlab-ai-studio/agent_data/agent_consciousness.db"
        if os.path.exists(agent_db):
            try:
                conn = sqlite3.connect(agent_db)
                c = conn.cursor()
                
                # Pobierz ostatnie wyszukiwania bez wyników
                c.execute('''
                    SELECT query, COUNT(*) as count
                    FROM search_history
                    WHERE success = 0 AND timestamp > datetime('now', '-7 days')
                    GROUP BY LOWER(query)
                    ORDER BY count DESC
                    LIMIT 20
                ''')
                
                for row in c.fetchall():
                    query, count = row
                    if query.lower() not in existing_names and len(query) > 2:
                        suggestions.append(CompoundSuggestion(
                            id=self._generate_id(query),
                            name=query,
                            suggestion_type=SuggestionType.USER_SEARCHED,
                            reason=f"Użytkownik szukał {count}x ale nie ma w bazie",
                            related_to=None,
                            priority=5 if count >= 3 else 4,  # Wysoki priorytet jeśli często szukane
                            estimated_sources=["pubchem", "wikipedia", "chembl"],
                            created_at=datetime.now().isoformat(),
                            status="pending"
                        ))
                
                conn.close()
            except Exception as e:
                print(f"⚠️ Błąd analizy historii: {e}")
        
        return suggestions
    
    def _analyze_incomplete_records(self, compounds: Dict[str, Dict]) -> List[CompoundSuggestion]:
        """Znajduje rekordy z niekompletnymi danymi"""
        suggestions = []
        
        required_fields = ['smiles', 'formula', 'molecularWeight']
        
        for name, data in list(compounds.items())[:500]:  # Limit dla szybkości
            missing = [f for f in required_fields if not data.get(f)]
            
            if missing and len(missing) <= 2:  # Tylko jeśli brakuje 1-2 pól
                suggestions.append(CompoundSuggestion(
                    id=self._generate_id(f"complete_{name}"),
                    name=name,
                    suggestion_type=SuggestionType.MISSING_DATA,
                    reason=f"Brakuje: {', '.join(missing)}",
                    related_to=None,
                    priority=2,
                    estimated_sources=["pubchem"],
                    created_at=datetime.now().isoformat(),
                    status="pending"
                ))
        
        return suggestions[:10]  # Max 10 takich sugestii
    
    def _analyze_category_gaps(self, compounds: Dict[str, Dict]) -> List[CompoundSuggestion]:
        """Znajduje luki w kategoriach"""
        suggestions = []
        
        # Zlicz kategorie
        categories = {}
        for name, data in compounds.items():
            cat = data.get('category') or data.get('pharmacology_class') or 'unknown'
            categories[cat] = categories.get(cat, 0) + 1
        
        # Znajdź kategorie z małą liczbą związków
        important_categories = [
            "nootropic", "analgesic", "anxiolytic", "antidepressant",
            "stimulant", "sedative", "psychedelic", "dissociative"
        ]
        
        for cat in important_categories:
            count = categories.get(cat, 0)
            if count < 10:
                suggestions.append(CompoundSuggestion(
                    id=self._generate_id(f"category_{cat}"),
                    name=f"[Kategoria: {cat}]",
                    suggestion_type=SuggestionType.CATEGORY_GAP,
                    reason=f"Tylko {count} związków w kategorii '{cat}' - warto rozszerzyć",
                    related_to=cat,
                    priority=3,
                    estimated_sources=["chembl", "pubchem", "wikipedia"],
                    created_at=datetime.now().isoformat(),
                    status="pending"
                ))
        
        return suggestions
    
    def _deduplicate_suggestions(self, suggestions: List[CompoundSuggestion]) -> List[CompoundSuggestion]:
        """Usuwa duplikaty sugestii"""
        seen = set()
        unique = []
        
        for s in suggestions:
            key = s.name.lower()
            if key not in seen:
                seen.add(key)
                unique.append(s)
        
        return unique
    
    # ═══════════════════════════════════════════════════════════════
    # ✅ ZATWIERDZANIE I POBIERANIE
    # ═══════════════════════════════════════════════════════════════
    
    def get_pending_suggestions(self) -> List[Dict]:
        """Zwraca listę oczekujących sugestii"""
        pending = [s for s in self.suggestions if s.status == 'pending']
        return [
            {
                "id": s.id,
                "name": s.name,
                "type": s.suggestion_type.value,
                "reason": s.reason,
                "related_to": s.related_to,
                "priority": s.priority,
                "sources": s.estimated_sources,
                "created_at": s.created_at
            }
            for s in pending
        ]
    
    def approve_suggestion(self, suggestion_id: str) -> Dict:
        """Zatwierdza sugestię - oznacza do pobrania"""
        for s in self.suggestions:
            if s.id == suggestion_id:
                s.status = "approved"
                self._save_suggestions()
                return {"success": True, "message": f"Zatwierdzono: {s.name}"}
        
        return {"success": False, "message": "Nie znaleziono sugestii"}
    
    def reject_suggestion(self, suggestion_id: str) -> Dict:
        """Odrzuca sugestię"""
        for s in self.suggestions:
            if s.id == suggestion_id:
                s.status = "rejected"
                self._save_suggestions()
                return {"success": True, "message": f"Odrzucono: {s.name}"}
        
        return {"success": False, "message": "Nie znaleziono sugestii"}
    
    def approve_all_high_priority(self, min_priority: int = 4) -> Dict:
        """Zatwierdza wszystkie sugestie o wysokim priorytecie"""
        approved = 0
        for s in self.suggestions:
            if s.status == 'pending' and s.priority >= min_priority:
                s.status = "approved"
                approved += 1
        
        self._save_suggestions()
        return {"success": True, "approved_count": approved}
    
    def fetch_approved(self) -> Dict:
        """Pobiera dane dla zatwierdzonych sugestii"""
        approved = [s for s in self.suggestions if s.status == 'approved']
        
        if not approved:
            return {"success": False, "message": "Brak zatwierdzonych sugestii"}
        
        print(f"\n🌐 Pobieram dane dla {len(approved)} zatwierdzonych sugestii...")
        
        results = []
        for s in approved:
            if s.suggestion_type == SuggestionType.MISSING_DATA:
                # Tylko uzupełnij dane
                result = self._fetch_compound_data(s.name)
            elif s.suggestion_type == SuggestionType.CATEGORY_GAP:
                # Szukaj związków w kategorii
                result = self._fetch_category_compounds(s.related_to)
            else:
                # Pobierz nowy związek
                result = self._fetch_compound_data(s.name)
            
            s.fetched_data = result
            if result.get('found'):
                s.status = "fetched"
                results.append({"name": s.name, "success": True, "data": result})
            else:
                results.append({"name": s.name, "success": False, "error": result.get('error', 'Nie znaleziono')})
        
        self._save_suggestions()
        
        return {
            "success": True,
            "fetched_count": len([r for r in results if r['success']]),
            "failed_count": len([r for r in results if not r['success']]),
            "results": results
        }
    
    def _fetch_compound_data(self, name: str) -> Dict:
        """Pobiera dane o związku z różnych źródeł"""
        # Najpierw PubChem
        try:
            response = requests.get(
                f"https://pubchem.ncbi.nlm.nih.gov/rest/pug/compound/name/{name}/JSON",
                timeout=15
            )
            if response.status_code == 200:
                data = response.json()
                compound = data.get('PC_Compounds', [{}])[0]
                
                props = {}
                for prop in compound.get('props', []):
                    label = prop.get('urn', {}).get('label', '')
                    value = prop.get('value', {})
                    if 'sval' in value:
                        props[label] = value['sval']
                    elif 'fval' in value:
                        props[label] = value['fval']
                
                return {
                    "found": True,
                    "source": "PubChem",
                    "cid": compound.get('id', {}).get('id', {}).get('cid'),
                    "name": name,
                    "smiles": props.get('SMILES', ''),
                    "formula": props.get('Molecular Formula', ''),
                    "weight": props.get('Molecular Weight', ''),
                    "iupac_name": props.get('IUPAC Name', '')
                }
        except:
            pass
        
        return {"found": False, "error": f"Nie znaleziono: {name}"}
    
    def _fetch_category_compounds(self, category: str) -> Dict:
        """Pobiera związki dla kategorii"""
        # TODO: Implementacja wyszukiwania po kategorii w ChEMBL
        return {"found": False, "message": f"Wyszukiwanie kategorii {category} - do implementacji"}
    
    # ═══════════════════════════════════════════════════════════════
    # ⏰ HARMONOGRAM
    # ═══════════════════════════════════════════════════════════════
    
    def start_scheduler(self):
        """Uruchamia harmonogram codziennej analizy"""
        analysis_time = self.config['analysis_time']
        
        print(f"\n⏰ Uruchamiam harmonogram: analiza codziennie o {analysis_time}")
        
        schedule.every().day.at(analysis_time).do(self.analyze_database)
        
        def run_scheduler():
            while True:
                schedule.run_pending()
                time.sleep(60)  # Sprawdzaj co minutę
        
        thread = threading.Thread(target=run_scheduler, daemon=True)
        thread.start()
        
        print("✅ Harmonogram uruchomiony w tle")
    
    def get_status(self) -> Dict:
        """Zwraca status agenta"""
        pending_count = len([s for s in self.suggestions if s.status == 'pending'])
        approved_count = len([s for s in self.suggestions if s.status == 'approved'])
        
        return {
            "agent": "DatabaseAnalyzerAgent",
            "status": "running",
            "last_analysis": self.last_analysis.isoformat() if self.last_analysis else None,
            "next_analysis": self.config['analysis_time'],
            "pending_suggestions": pending_count,
            "approved_suggestions": approved_count,
            "config": self.config
        }


# ═══════════════════════════════════════════════════════════════
# 🚀 URUCHOMIENIE
# ═══════════════════════════════════════════════════════════════

if __name__ == "__main__":
    agent = DatabaseAnalyzerAgent()
    
    # Uruchom analizę natychmiast (dla testu)
    print("\n🧪 Uruchamiam testową analizę...")
    result = agent.analyze_database()
    
    # Pokaż sugestie
    pending = agent.get_pending_suggestions()
    print(f"\n📋 Oczekujące sugestie ({len(pending)}):")
    for s in pending[:10]:
        print(f"   [{s['priority']}⭐] {s['name']}")
        print(f"        {s['reason']}")
