"""
╔══════════════════════════════════════════════════════════════════════════════╗
║                    CHEMLAB CONSCIOUS AGENT                                    ║
║                    "Świadomy" Agent Chemiczny                                ║
╠══════════════════════════════════════════════════════════════════════════════╣
║  GŁÓWNA ZASADA: NIE ZMYŚLAJ! Jeśli nie wiesz - powiedz że nie wiesz         ║
║  i ZAPYTAJ czy możesz poszukać w internecie.                                 ║
╚══════════════════════════════════════════════════════════════════════════════╝

CELE:
1. Rozwiązywać zagadki chemiczne ZA WSZELKĄ CENĘ (ale bez zmyślania!)
2. Pomagać w badaniach chemicznych i farmakologicznych
3. Rozbudowywać bazę wiedzy o nowe związki
4. Znajdować BEZPIECZNIEJSZE zamienniki dla szkodliwych substancji
5. Budować bazę: choroba → składniki które pomagają

ZASOBY (od najszybszego):
🟢 BioLab DB (lokalne) - 240,000 związków - BŁYSKAWICZNE
🟡 PubChem API (darmowe) - miliony związków - SZYBKIE  
🟡 Wikipedia API (darmowe) - encyklopedia - SZYBKIE
🟡 ChEMBL API (darmowe) - bioaktywność - SZYBKIE
🟠 arXiv API (darmowe) - publikacje - ŚREDNIE
🔴 Firefox Browser (darmowe) - cały internet - WOLNE ale POTĘŻNE

ZASADY:
1. NAJPIERW sprawdź lokalną bazę
2. JEŚLI brak → ZAPYTAJ czy szukać w internecie
3. ZAWSZE melduj co znalazłeś i gdzie
4. ZAWSZE pytaj przed zapisaniem do bazy
5. NIGDY nie zostawiaj śladów w internecie (no cookies, no login)
"""

import os
import json
import sqlite3
import hashlib
import requests
from datetime import datetime
from typing import Dict, List, Optional, Tuple
from dataclasses import dataclass, asdict
from enum import Enum
import time

# Opcjonalne: Selenium dla przeglądarki
try:
    from selenium import webdriver
    from selenium.webdriver.firefox.options import Options as FirefoxOptions
    from selenium.webdriver.firefox.service import Service
    from selenium.webdriver.common.by import By
    from selenium.webdriver.support.ui import WebDriverWait
    from selenium.webdriver.support import expected_conditions as EC
    SELENIUM_AVAILABLE = True
except ImportError:
    SELENIUM_AVAILABLE = False
    print("[AGENT] Selenium niedostepne - pip install selenium")
    print("[AGENT] Brak dostępu do Firefox, ale API nadal działają!")


class SourceSpeed(Enum):
    """Szybkość źródła danych"""
    INSTANT = "🟢 BŁYSKAWICZNE"  # <0.1s - lokalna baza
    FAST = "🟡 SZYBKIE"          # 0.5-2s - API
    MEDIUM = "🟠 ŚREDNIE"        # 3-10s - scraping
    SLOW = "🔴 WOLNE"            # 10-30s - przeglądarka


@dataclass
class SearchResult:
    """Wynik wyszukiwania"""
    found: bool
    source: str
    speed: str
    data: Dict
    confidence: float  # 0.0 - 1.0
    time_taken: float
    message: str


@dataclass 
class AgentAction:
    """Akcja którą agent chce wykonać"""
    action_type: str  # "search_internet", "save_to_db", "open_browser"
    description: str
    estimated_time: str
    requires_permission: bool = True


class ConsciousAgent:
    """
    Świadomy Agent Chemiczny
    - NIE ZMYŚLA
    - PYTA o pozwolenie
    - MELDUJE co robi
    """
    
    def __init__(self, db_path: str = "E:/chemlab-ai-studio/agent_data"):
        print("="*60)
        print("🧠 CHEMLAB CONSCIOUS AGENT - Inicjalizacja")
        print("="*60)
        
        self.db_path = db_path
        os.makedirs(db_path, exist_ok=True)
        
        # SQLite dla pamięci agenta
        self.memory_db = os.path.join(db_path, "agent_consciousness.db")
        self._init_memory_db()
        
        # Statystyki sesji
        self.session_id = datetime.now().strftime("%Y%m%d_%H%M%S")
        self.session_start = datetime.now()
        self.actions_log = []
        self.pending_permissions = []
        
        # Firefox driver (leniwa inicjalizacja)
        self._browser = None
        
        # Załaduj statystyki
        stats = self.get_memory_stats()
        print(f"📚 Załadowano {stats['total_facts']} faktów z pamięci")
        print(f"🔍 Wykonano {stats['total_searches']} wyszukiwań")
        print(f"✅ Agent gotowy do pracy!")
        print("="*60)
    
    def _init_memory_db(self):
        """Inicjalizuje bazę pamięci agenta"""
        conn = sqlite3.connect(self.memory_db)
        c = conn.cursor()
        
        # Fakty które agent poznał
        c.execute('''
            CREATE TABLE IF NOT EXISTS knowledge (
                id INTEGER PRIMARY KEY AUTOINCREMENT,
                timestamp TEXT,
                fact_hash TEXT UNIQUE,
                category TEXT,
                fact_text TEXT,
                source TEXT,
                source_url TEXT,
                confidence REAL,
                verified_by_user INTEGER DEFAULT 0,
                times_used INTEGER DEFAULT 0
            )
        ''')
        
        # Historia wyszukiwań
        c.execute('''
            CREATE TABLE IF NOT EXISTS search_history (
                id INTEGER PRIMARY KEY AUTOINCREMENT,
                timestamp TEXT,
                session_id TEXT,
                query TEXT,
                sources_checked TEXT,
                results_found INTEGER,
                time_taken REAL,
                success INTEGER
            )
        ''')
        
        # Raport aktywności (meldunki)
        c.execute('''
            CREATE TABLE IF NOT EXISTS activity_reports (
                id INTEGER PRIMARY KEY AUTOINCREMENT,
                timestamp TEXT,
                session_id TEXT,
                action_type TEXT,
                description TEXT,
                source TEXT,
                data_summary TEXT
            )
        ''')
        
        # Baza: choroba → składniki
        c.execute('''
            CREATE TABLE IF NOT EXISTS disease_compounds (
                id INTEGER PRIMARY KEY AUTOINCREMENT,
                disease_name TEXT,
                compound_name TEXT,
                effect TEXT,
                mechanism TEXT,
                source TEXT,
                confidence REAL,
                is_safe INTEGER DEFAULT 1
            )
        ''')
        
        # Baza: substancja szkodliwa → bezpieczny zamiennik
        c.execute('''
            CREATE TABLE IF NOT EXISTS safe_substitutes (
                id INTEGER PRIMARY KEY AUTOINCREMENT,
                harmful_compound TEXT,
                safe_substitute TEXT,
                reason TEXT,
                effectiveness_comparison TEXT,
                source TEXT,
                verified INTEGER DEFAULT 0
            )
        ''')
        
        conn.commit()
        conn.close()
    
    # ═══════════════════════════════════════════════════════════════
    # 🔍 WYSZUKIWANIE - HIERARCHIA ŹRÓDEŁ
    # ═══════════════════════════════════════════════════════════════
    
    def search(self, query: str, auto_expand: bool = False) -> Dict:
        """
        Główna funkcja wyszukiwania.
        
        Zwraca:
        - results: znalezione dane
        - sources_checked: gdzie szukał
        - suggestions: co może zrobić dalej (wymaga pozwolenia)
        """
        start_time = time.time()
        results = []
        sources_checked = []
        suggestions = []
        
        self._report(f"🔍 Rozpoczynam wyszukiwanie: '{query}'")
        
        # ═══ POZIOM 1: Lokalna baza BioLab (BŁYSKAWICZNE) ═══
        self._report("📂 Sprawdzam lokalną bazę BioLab...")
        biolab_result = self._search_biolab(query)
        sources_checked.append(("BioLab DB", SourceSpeed.INSTANT.value, biolab_result.time_taken))
        
        if biolab_result.found:
            results.append(biolab_result)
            self._report(f"✅ BioLab: Znaleziono {len(biolab_result.data.get('results', []))} wyników")
        else:
            self._report("❌ BioLab: Brak wyników")
        
        # ═══ POZIOM 2: Moja pamięć (BŁYSKAWICZNE) ═══
        self._report("🧠 Sprawdzam moją pamięć...")
        memory_result = self._search_memory(query)
        sources_checked.append(("Agent Memory", SourceSpeed.INSTANT.value, memory_result.time_taken))
        
        if memory_result.found:
            results.append(memory_result)
            self._report(f"✅ Pamięć: Znaleziono {len(memory_result.data.get('facts', []))} faktów")
        
        # ═══ Jeśli brak wyników - SUGESTIE (wymaga pozwolenia) ═══
        if not results or (results and all(r.confidence < 0.7 for r in results)):
            self._report("⚠️ Niewystarczające dane lokalne.")
            
            suggestions.append(AgentAction(
                action_type="search_pubchem",
                description=f"Przeszukać PubChem API dla '{query}'",
                estimated_time="1-3 sekundy",
                requires_permission=True
            ))
            
            suggestions.append(AgentAction(
                action_type="search_wikipedia",
                description=f"Przeszukać Wikipedia PL/EN dla '{query}'",
                estimated_time="1-2 sekundy",
                requires_permission=True
            ))
            
            if SELENIUM_AVAILABLE:
                suggestions.append(AgentAction(
                    action_type="search_browser",
                    description=f"Otworzyć Firefox i przeszukać internet dla '{query}'",
                    estimated_time="15-30 sekund (wolne, ale pełny dostęp)",
                    requires_permission=True
                ))
        
        # Zapisz historię wyszukiwania
        self._log_search(query, sources_checked, len(results), time.time() - start_time)
        
        return {
            "query": query,
            "results": [asdict(r) for r in results],
            "sources_checked": sources_checked,
            "total_time": time.time() - start_time,
            "suggestions": [asdict(s) for s in suggestions] if suggestions else None,
            "message": self._generate_response_message(query, results, suggestions)
        }
    
    def execute_with_permission(self, action_type: str, query: str) -> Dict:
        """
        Wykonuje akcję PO uzyskaniu pozwolenia od użytkownika.
        """
        self._report(f"✅ Otrzymano pozwolenie na: {action_type}")
        
        if action_type == "search_pubchem":
            return self._search_pubchem(query)
        
        elif action_type == "search_wikipedia":
            return self._search_wikipedia(query)
        
        elif action_type == "search_chembl":
            return self._search_chembl(query)
        
        elif action_type == "search_arxiv":
            return self._search_arxiv(query)
        
        elif action_type == "search_browser":
            return self._search_with_browser(query)
        
        elif action_type == "save_fact":
            return self._save_fact_to_memory(query)
        
        else:
            return {"error": f"Nieznana akcja: {action_type}"}
    
    # ═══════════════════════════════════════════════════════════════
    # 📂 ŹRÓDŁO 1: BioLab DB (LOKALNE)
    # ═══════════════════════════════════════════════════════════════
    
    def _search_biolab(self, query: str) -> SearchResult:
        """Przeszukuje lokalną bazę BioLab"""
        start = time.time()
        
        try:
            response = requests.get(
                f"http://localhost:5005/api/search",
                params={"q": query, "limit": 10},
                timeout=5
            )
            
            if response.status_code == 200:
                data = response.json()
                results = data.get('results', [])
                
                return SearchResult(
                    found=len(results) > 0,
                    source="BioLab DB (lokalna)",
                    speed=SourceSpeed.INSTANT.value,
                    data=data,
                    confidence=0.95 if results else 0.0,
                    time_taken=time.time() - start,
                    message=f"Znaleziono {len(results)} związków w lokalnej bazie"
                )
        except Exception as e:
            self._report(f"⚠️ BioLab niedostępny: {e}")
        
        return SearchResult(
            found=False,
            source="BioLab DB",
            speed=SourceSpeed.INSTANT.value,
            data={},
            confidence=0.0,
            time_taken=time.time() - start,
            message="BioLab niedostępny lub brak wyników"
        )
    
    # ═══════════════════════════════════════════════════════════════
    # 🧠 ŹRÓDŁO 2: Pamięć Agenta (LOKALNE)
    # ═══════════════════════════════════════════════════════════════
    
    def _search_memory(self, query: str) -> SearchResult:
        """Przeszukuje własną pamięć agenta"""
        start = time.time()
        
        conn = sqlite3.connect(self.memory_db)
        c = conn.cursor()
        
        # Proste wyszukiwanie po słowach
        words = query.lower().split()
        conditions = " OR ".join([f"LOWER(fact_text) LIKE '%{w}%'" for w in words])
        
        c.execute(f'''
            SELECT fact_text, category, source, confidence, source_url
            FROM knowledge 
            WHERE {conditions}
            ORDER BY confidence DESC, times_used DESC
            LIMIT 10
        ''')
        
        rows = c.fetchall()
        conn.close()
        
        facts = [{"text": r[0], "category": r[1], "source": r[2], "confidence": r[3], "url": r[4]} for r in rows]
        
        return SearchResult(
            found=len(facts) > 0,
            source="Agent Memory",
            speed=SourceSpeed.INSTANT.value,
            data={"facts": facts},
            confidence=max([f["confidence"] for f in facts]) if facts else 0.0,
            time_taken=time.time() - start,
            message=f"Znaleziono {len(facts)} faktów w mojej pamięci"
        )
    
    # ═══════════════════════════════════════════════════════════════
    # 🌐 ŹRÓDŁO 3: PubChem API (INTERNET - SZYBKIE)
    # ═══════════════════════════════════════════════════════════════
    
    def _search_pubchem(self, query: str) -> Dict:
        """Przeszukuje PubChem - darmowe API chemiczne"""
        start = time.time()
        self._report(f"🌐 Łączę się z PubChem API dla '{query}'...")
        
        try:
            # Szukaj po nazwie
            url = f"https://pubchem.ncbi.nlm.nih.gov/rest/pug/compound/name/{query}/JSON"
            response = requests.get(url, timeout=15)
            
            if response.status_code == 200:
                data = response.json()
                compound = data.get('PC_Compounds', [{}])[0]
                
                # Wyciągnij właściwości
                props = {}
                for prop in compound.get('props', []):
                    label = prop.get('urn', {}).get('label', '')
                    value = prop.get('value', {})
                    if 'sval' in value:
                        props[label] = value['sval']
                    elif 'fval' in value:
                        props[label] = value['fval']
                
                result = {
                    "found": True,
                    "source": "PubChem",
                    "speed": SourceSpeed.FAST.value,
                    "cid": compound.get('id', {}).get('id', {}).get('cid'),
                    "smiles": props.get('SMILES', ''),
                    "formula": props.get('Molecular Formula', ''),
                    "weight": props.get('Molecular Weight', ''),
                    "iupac_name": props.get('IUPAC Name', ''),
                    "time_taken": time.time() - start
                }
                
                self._report(f"✅ PubChem: Znaleziono CID {result['cid']}")
                
                # ZAPYTAJ O ZAPISANIE
                return {
                    **result,
                    "ask_permission": {
                        "action": "save_fact",
                        "question": f"Czy zapisać te dane o '{query}' do mojej pamięci?",
                        "data_preview": f"Formula: {result['formula']}, SMILES: {result['smiles'][:50]}..."
                    }
                }
            
            self._report(f"❌ PubChem: Nie znaleziono '{query}'")
            return {"found": False, "source": "PubChem", "message": "Nie znaleziono"}
            
        except Exception as e:
            self._report(f"⚠️ PubChem błąd: {e}")
            return {"found": False, "source": "PubChem", "error": str(e)}
    
    # ═══════════════════════════════════════════════════════════════
    # 📚 ŹRÓDŁO 4: Wikipedia API (INTERNET - SZYBKIE)
    # ═══════════════════════════════════════════════════════════════
    
    def _search_wikipedia(self, query: str, lang: str = "pl") -> Dict:
        """Przeszukuje Wikipedia - darmowa encyklopedia"""
        start = time.time()
        self._report(f"🌐 Łączę się z Wikipedia ({lang.upper()}) dla '{query}'...")
        
        try:
            url = f"https://{lang}.wikipedia.org/api/rest_v1/page/summary/{query}"
            response = requests.get(url, timeout=10)
            
            if response.status_code == 200:
                data = response.json()
                
                result = {
                    "found": True,
                    "source": f"Wikipedia {lang.upper()}",
                    "speed": SourceSpeed.FAST.value,
                    "title": data.get('title', ''),
                    "extract": data.get('extract', ''),
                    "url": data.get('content_urls', {}).get('desktop', {}).get('page', ''),
                    "time_taken": time.time() - start
                }
                
                self._report(f"✅ Wikipedia: Znaleziono artykuł '{result['title']}'")
                
                return {
                    **result,
                    "ask_permission": {
                        "action": "save_fact",
                        "question": f"Czy zapisać informacje z Wikipedii o '{query}'?",
                        "data_preview": result['extract'][:200] + "..."
                    }
                }
            
            # Fallback do angielskiej
            if lang != "en":
                self._report(f"❌ Wikipedia PL: brak - próbuję EN...")
                return self._search_wikipedia(query, "en")
            
            return {"found": False, "source": "Wikipedia", "message": "Nie znaleziono"}
            
        except Exception as e:
            self._report(f"⚠️ Wikipedia błąd: {e}")
            return {"found": False, "source": "Wikipedia", "error": str(e)}
    
    # ═══════════════════════════════════════════════════════════════
    # 🧬 ŹRÓDŁO 5: ChEMBL API (INTERNET - SZYBKIE)
    # ═══════════════════════════════════════════════════════════════
    
    def _search_chembl(self, query: str) -> Dict:
        """Przeszukuje ChEMBL - bioaktywność związków"""
        start = time.time()
        self._report(f"🌐 Łączę się z ChEMBL API dla '{query}'...")
        
        try:
            url = f"https://www.ebi.ac.uk/chembl/api/data/molecule/search?q={query}&format=json"
            response = requests.get(url, timeout=15)
            
            if response.status_code == 200:
                data = response.json()
                molecules = data.get('molecules', [])
                
                if molecules:
                    mol = molecules[0]
                    result = {
                        "found": True,
                        "source": "ChEMBL",
                        "speed": SourceSpeed.FAST.value,
                        "chembl_id": mol.get('molecule_chembl_id'),
                        "name": mol.get('pref_name'),
                        "type": mol.get('molecule_type'),
                        "max_phase": mol.get('max_phase'),  # Faza kliniczna
                        "formula": mol.get('molecule_properties', {}).get('full_molformula'),
                        "time_taken": time.time() - start
                    }
                    
                    self._report(f"✅ ChEMBL: Znaleziono {result['chembl_id']}")
                    return result
            
            return {"found": False, "source": "ChEMBL", "message": "Nie znaleziono"}
            
        except Exception as e:
            self._report(f"⚠️ ChEMBL błąd: {e}")
            return {"found": False, "source": "ChEMBL", "error": str(e)}
    
    # ═══════════════════════════════════════════════════════════════
    # 📄 ŹRÓDŁO 6: arXiv API (INTERNET - ŚREDNIE)
    # ═══════════════════════════════════════════════════════════════
    
    def _search_arxiv(self, query: str, max_results: int = 3) -> Dict:
        """Przeszukuje arXiv - publikacje naukowe"""
        start = time.time()
        self._report(f"🌐 Łączę się z arXiv API dla '{query}'...")
        
        try:
            import urllib.parse
            import xml.etree.ElementTree as ET
            
            url = f"http://export.arxiv.org/api/query?search_query=all:{urllib.parse.quote(query)}&max_results={max_results}"
            response = requests.get(url, timeout=15)
            
            root = ET.fromstring(response.content)
            ns = {'atom': 'http://www.w3.org/2005/Atom'}
            entries = root.findall('atom:entry', ns)
            
            papers = []
            for entry in entries:
                title = entry.find('atom:title', ns)
                summary = entry.find('atom:summary', ns)
                link = entry.find('atom:id', ns)
                
                papers.append({
                    "title": title.text.strip() if title is not None else '',
                    "abstract": summary.text.strip()[:300] if summary is not None else '',
                    "url": link.text if link is not None else ''
                })
            
            if papers:
                self._report(f"✅ arXiv: Znaleziono {len(papers)} publikacji")
                return {
                    "found": True,
                    "source": "arXiv",
                    "speed": SourceSpeed.MEDIUM.value,
                    "papers": papers,
                    "time_taken": time.time() - start
                }
            
            return {"found": False, "source": "arXiv", "message": "Nie znaleziono"}
            
        except Exception as e:
            self._report(f"⚠️ arXiv błąd: {e}")
            return {"found": False, "source": "arXiv", "error": str(e)}
    
    # ═══════════════════════════════════════════════════════════════
    # 🦊 ŹRÓDŁO 7: Firefox Browser (INTERNET - WOLNE ale POTĘŻNE)
    # ═══════════════════════════════════════════════════════════════
    
    def _search_with_browser(self, query: str) -> Dict:
        """Używa Firefox do przeszukania internetu - WOLNE ale pełny dostęp"""
        if not SELENIUM_AVAILABLE:
            return {"found": False, "error": "Selenium niedostępne - pip install selenium"}
        
        start = time.time()
        self._report(f"🦊 Uruchamiam Firefox dla '{query}'...")
        self._report("⚠️ To może potrwać 15-30 sekund...")
        
        try:
            # Konfiguracja Firefox (headless = niewidoczny)
            options = FirefoxOptions()
            options.add_argument("--headless")  # Niewidoczny
            options.add_argument("--no-sandbox")
            options.add_argument("--disable-dev-shm-usage")
            
            # Prywatność - nie zostawiamy śladów
            options.set_preference("browser.privatebrowsing.autostart", True)
            options.set_preference("network.cookie.cookieBehavior", 2)  # Block cookies
            
            driver = webdriver.Firefox(options=options)
            driver.set_page_load_timeout(20)
            
            # Szukaj w DuckDuckGo (nie Google - lepsze dla prywatności)
            search_url = f"https://duckduckgo.com/?q={query}+chemistry"
            driver.get(search_url)
            
            time.sleep(3)  # Poczekaj na załadowanie
            
            # Wyciągnij wyniki
            results = []
            try:
                result_elements = driver.find_elements(By.CSS_SELECTOR, ".result__body")[:5]
                for elem in result_elements:
                    try:
                        title = elem.find_element(By.CSS_SELECTOR, ".result__title").text
                        snippet = elem.find_element(By.CSS_SELECTOR, ".result__snippet").text
                        results.append({"title": title, "snippet": snippet})
                    except:
                        pass
            except:
                pass
            
            driver.quit()
            
            self._report(f"✅ Firefox: Znaleziono {len(results)} wyników")
            self._report("🔒 Przeglądarka zamknięta, brak śladów")
            
            return {
                "found": len(results) > 0,
                "source": "Firefox Browser (DuckDuckGo)",
                "speed": SourceSpeed.SLOW.value,
                "results": results,
                "time_taken": time.time() - start,
                "privacy": "Tryb prywatny, cookies zablokowane"
            }
            
        except Exception as e:
            self._report(f"⚠️ Firefox błąd: {e}")
            return {"found": False, "source": "Firefox", "error": str(e)}
    
    # ═══════════════════════════════════════════════════════════════
    # 💾 ZAPISYWANIE DO PAMIĘCI
    # ═══════════════════════════════════════════════════════════════
    
    def save_to_memory(self, fact_text: str, category: str, source: str, 
                       source_url: str = "", confidence: float = 0.8) -> Dict:
        """
        Zapisuje fakt do pamięci agenta.
        ZAWSZE wymaga wcześniejszego pozwolenia!
        """
        fact_hash = hashlib.md5(fact_text.encode()).hexdigest()
        
        conn = sqlite3.connect(self.memory_db)
        c = conn.cursor()
        
        try:
            c.execute('''
                INSERT INTO knowledge (timestamp, fact_hash, category, fact_text, source, source_url, confidence)
                VALUES (?, ?, ?, ?, ?, ?, ?)
            ''', (datetime.now().isoformat(), fact_hash, category, fact_text, source, source_url, confidence))
            
            conn.commit()
            self._report(f"💾 Zapisano do pamięci: {fact_text[:50]}...")
            
            return {"success": True, "message": f"Zapisano fakt do kategorii '{category}'"}
            
        except sqlite3.IntegrityError:
            # Już istnieje
            c.execute("UPDATE knowledge SET times_used = times_used + 1 WHERE fact_hash = ?", (fact_hash,))
            conn.commit()
            return {"success": False, "message": "Ten fakt już istnieje w mojej pamięci"}
        
        finally:
            conn.close()
    
    def save_disease_compound(self, disease: str, compound: str, effect: str, 
                              mechanism: str, source: str, is_safe: bool = True) -> Dict:
        """Zapisuje związek choroba → składnik"""
        conn = sqlite3.connect(self.memory_db)
        c = conn.cursor()
        
        c.execute('''
            INSERT INTO disease_compounds (disease_name, compound_name, effect, mechanism, source, is_safe)
            VALUES (?, ?, ?, ?, ?, ?)
        ''', (disease, compound, effect, mechanism, source, int(is_safe)))
        
        conn.commit()
        conn.close()
        
        self._report(f"💾 Zapisano: {disease} → {compound} ({effect})")
        return {"success": True}
    
    def save_safe_substitute(self, harmful: str, safe: str, reason: str, 
                             effectiveness: str, source: str) -> Dict:
        """Zapisuje bezpieczny zamiennik dla szkodliwej substancji"""
        conn = sqlite3.connect(self.memory_db)
        c = conn.cursor()
        
        c.execute('''
            INSERT INTO safe_substitutes (harmful_compound, safe_substitute, reason, effectiveness_comparison, source)
            VALUES (?, ?, ?, ?, ?)
        ''', (harmful, safe, reason, effectiveness, source))
        
        conn.commit()
        conn.close()
        
        self._report(f"💾 Zapisano zamiennik: {harmful} → {safe}")
        return {"success": True}
    
    # ═══════════════════════════════════════════════════════════════
    # 📋 MELDUNKI I STATYSTYKI
    # ═══════════════════════════════════════════════════════════════
    
    def _report(self, message: str):
        """Melduje co agent robi"""
        timestamp = datetime.now().strftime("%H:%M:%S")
        report = f"[{timestamp}] {message}"
        self.actions_log.append(report)
        print(report)
        
        # Zapisz do bazy
        conn = sqlite3.connect(self.memory_db)
        c = conn.cursor()
        c.execute('''
            INSERT INTO activity_reports (timestamp, session_id, action_type, description, source, data_summary)
            VALUES (?, ?, ?, ?, ?, ?)
        ''', (datetime.now().isoformat(), self.session_id, "report", message, "", ""))
        conn.commit()
        conn.close()
    
    def _log_search(self, query: str, sources: list, results_count: int, time_taken: float):
        """Loguje wyszukiwanie"""
        conn = sqlite3.connect(self.memory_db)
        c = conn.cursor()
        c.execute('''
            INSERT INTO search_history (timestamp, session_id, query, sources_checked, results_found, time_taken, success)
            VALUES (?, ?, ?, ?, ?, ?, ?)
        ''', (datetime.now().isoformat(), self.session_id, query, json.dumps(sources), results_count, time_taken, int(results_count > 0)))
        conn.commit()
        conn.close()
    
    def _generate_response_message(self, query: str, results: list, suggestions: list) -> str:
        """Generuje odpowiedź dla użytkownika"""
        if results:
            sources = [r.source for r in results]
            return f"Znalazłem informacje o '{query}' w: {', '.join(sources)}"
        elif suggestions:
            return f"Nie znalazłem '{query}' w lokalnych źródłach. Czy mogę poszukać w internecie?"
        else:
            return f"Nie znalazłem informacji o '{query}' i nie mam sugestii gdzie szukać."
    
    def get_memory_stats(self) -> Dict:
        """Statystyki pamięci agenta"""
        conn = sqlite3.connect(self.memory_db)
        c = conn.cursor()
        
        c.execute("SELECT COUNT(*) FROM knowledge")
        facts = c.fetchone()[0]
        
        c.execute("SELECT COUNT(*) FROM search_history")
        searches = c.fetchone()[0]
        
        c.execute("SELECT COUNT(*) FROM disease_compounds")
        diseases = c.fetchone()[0]
        
        c.execute("SELECT COUNT(*) FROM safe_substitutes")
        substitutes = c.fetchone()[0]
        
        c.execute("SELECT category, COUNT(*) FROM knowledge GROUP BY category")
        categories = dict(c.fetchall())
        
        conn.close()
        
        return {
            "total_facts": facts,
            "total_searches": searches,
            "disease_compound_links": diseases,
            "safe_substitutes": substitutes,
            "categories": categories,
            "session_id": self.session_id,
            "session_duration": str(datetime.now() - self.session_start)
        }
    
    def get_session_report(self) -> str:
        """Pełny raport z sesji"""
        stats = self.get_memory_stats()
        
        report = f"""
╔══════════════════════════════════════════════════════════════════╗
║                    RAPORT SESJI AGENTA                           ║
╠══════════════════════════════════════════════════════════════════╣
║  ID Sesji: {stats['session_id']}
║  Czas trwania: {stats['session_duration']}
║  
║  📊 STATYSTYKI PAMIĘCI:
║  - Faktów w bazie: {stats['total_facts']}
║  - Wykonanych wyszukiwań: {stats['total_searches']}
║  - Powiązań choroba→składnik: {stats['disease_compound_links']}
║  - Bezpiecznych zamienników: {stats['safe_substitutes']}
║  
║  📂 KATEGORIE WIEDZY:
"""
        for cat, count in stats.get('categories', {}).items():
            report += f"║  - {cat}: {count}\n"
        
        report += f"""║  
║  📝 LOG AKTYWNOŚCI (ostatnie 10):
"""
        for log in self.actions_log[-10:]:
            report += f"║  {log}\n"
        
        report += "╚══════════════════════════════════════════════════════════════════╝"
        
        return report


# ═══════════════════════════════════════════════════════════════════════════
# 🚀 FLASK API dla integracji z frontendem
# ═══════════════════════════════════════════════════════════════════════════

from flask import Flask, request, jsonify
from flask_cors import CORS

app = Flask(__name__)
CORS(app)

# Singleton agenta
_agent = None

def get_agent() -> ConsciousAgent:
    global _agent
    if _agent is None:
        _agent = ConsciousAgent()
    return _agent


@app.route('/api/agent/search', methods=['GET', 'POST'])
def agent_search():
    """Wyszukiwanie przez agenta"""
    agent = get_agent()
    
    if request.method == 'POST':
        data = request.json
        query = data.get('query', '')
    else:
        query = request.args.get('q', '')
    
    if not query:
        return jsonify({"error": "Brak zapytania (query/q)"}), 400
    
    result = agent.search(query)
    return jsonify(result)


@app.route('/api/agent/execute', methods=['POST'])
def agent_execute():
    """Wykonaj akcję z pozwoleniem"""
    agent = get_agent()
    data = request.json
    
    action_type = data.get('action')
    query = data.get('query', '')
    
    if not action_type:
        return jsonify({"error": "Brak action"}), 400
    
    result = agent.execute_with_permission(action_type, query)
    return jsonify(result)


@app.route('/api/agent/save', methods=['POST'])
def agent_save():
    """Zapisz fakt do pamięci"""
    agent = get_agent()
    data = request.json
    
    result = agent.save_to_memory(
        fact_text=data.get('fact', ''),
        category=data.get('category', 'general'),
        source=data.get('source', 'user'),
        source_url=data.get('url', ''),
        confidence=data.get('confidence', 0.8)
    )
    return jsonify(result)


@app.route('/api/agent/stats', methods=['GET'])
def agent_stats():
    """Statystyki agenta"""
    agent = get_agent()
    return jsonify(agent.get_memory_stats())


@app.route('/api/agent/report', methods=['GET'])
def agent_report():
    """Pełny raport sesji"""
    agent = get_agent()
    return agent.get_session_report(), 200, {'Content-Type': 'text/plain; charset=utf-8'}


@app.route('/api/agent/health', methods=['GET'])
def agent_health():
    """Health check"""
    return jsonify({
        "status": "alive",
        "name": "ChemLab Conscious Agent",
        "version": "1.0",
        "selenium_available": SELENIUM_AVAILABLE
    })


if __name__ == "__main__":
    print("\n" + "="*60)
    print("🧠 CHEMLAB CONSCIOUS AGENT - Uruchamianie serwera")
    print("="*60)
    
    # Test agenta
    agent = get_agent()
    
    print("\n" + "="*60)
    print("🚀 Serwer API na porcie 5006")
    print("="*60)
    print("Endpointy:")
    print("  GET/POST /api/agent/search?q=aspiryna")
    print("  POST     /api/agent/execute {action, query}")
    print("  POST     /api/agent/save {fact, category, source}")
    print("  GET      /api/agent/stats")
    print("  GET      /api/agent/report")
    print("  GET      /api/agent/health")
    print("="*60 + "\n")
    
    app.run(host='0.0.0.0', port=5006, debug=False)
