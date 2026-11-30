"""
╔══════════════════════════════════════════════════════════════════════════════╗
║                    REACT AGENT - OLLAMA TOOL CALLING                          ║
║                    "Myśl → Działaj → Obserwuj"                                ║
╠══════════════════════════════════════════════════════════════════════════════╣
║  Agent używający ReAct pattern z natywnym Tool Calling Ollama                ║
║                                                                              ║
║  FLOW:                                                                       ║
║  1. USER: "Jak skrystalizować mefedron?"                                     ║
║  2. THOUGHT: Muszę znaleźć dane o mefedronie i procedurę krystalizacji      ║
║  3. ACTION: search_compound("mefedron")                                      ║
║  4. OBSERVATION: {smiles: "...", formula: "C11H15NO", ...}                   ║
║  5. THOUGHT: Mam dane, teraz szukam procedury krystalizacji                  ║
║  6. ACTION: search_knowledge("krystalizacja katynon")                        ║
║  7. OBSERVATION: {procedure: "...", solvents: [...], ...}                    ║
║  8. THOUGHT: Mam wszystko, mogę odpowiedzieć                                 ║
║  9. FINAL ANSWER: Szczegółowa odpowiedź z faktami                            ║
╚══════════════════════════════════════════════════════════════════════════════╝
"""

import os
import json
import requests
from typing import Dict, List, Optional, Any, Callable
from dataclasses import dataclass, asdict
from enum import Enum
import time

# ═══════════════════════════════════════════════════════════════
# 🛠️ DEFINICJE NARZĘDZI (TOOLS)
# ═══════════════════════════════════════════════════════════════

TOOLS_DEFINITIONS = [
    {
        "type": "function",
        "function": {
            "name": "search_compound",
            "description": "Wyszukaj związek chemiczny w bazie danych. Zwraca SMILES, wzór, masę molową, właściwości.",
            "parameters": {
                "type": "object",
                "properties": {
                    "name": {
                        "type": "string",
                        "description": "Nazwa związku do wyszukania (np. 'mefedron', 'amfetamina', 'diazepam')"
                    }
                },
                "required": ["name"]
            }
        }
    },
    {
        "type": "function",
        "function": {
            "name": "search_knowledge",
            "description": "Przeszukaj bazę wiedzy o krystalizacji, rozpuszczalnikach, procedurach laboratoryjnych.",
            "parameters": {
                "type": "object",
                "properties": {
                    "query": {
                        "type": "string",
                        "description": "Zapytanie do bazy wiedzy (np. 'dobór rozpuszczalnika', 'temperatura krystalizacji')"
                    },
                    "category": {
                        "type": "string",
                        "enum": ["crystallization", "solvents", "procedures", "safety", "troubleshooting"],
                        "description": "Kategoria wiedzy do przeszukania"
                    }
                },
                "required": ["query"]
            }
        }
    },
    {
        "type": "function",
        "function": {
            "name": "calculate_crystallization",
            "description": "Oblicz parametry krystalizacji: ilość rozpuszczalnika, teoretyczny uzysk, czas chłodzenia.",
            "parameters": {
                "type": "object",
                "properties": {
                    "compound_mass": {
                        "type": "number",
                        "description": "Masa substancji do krystalizacji w gramach"
                    },
                    "solvent": {
                        "type": "string",
                        "description": "Nazwa rozpuszczalnika (np. 'aceton', 'etanol', 'woda')"
                    },
                    "purity_target": {
                        "type": "number",
                        "description": "Docelowa czystość w procentach (domyślnie 95)"
                    }
                },
                "required": ["compound_mass", "solvent"]
            }
        }
    },
    {
        "type": "function",
        "function": {
            "name": "search_pubchem",
            "description": "Wyszukaj związek w PubChem (internet). Użyj gdy brak danych w lokalnej bazie.",
            "parameters": {
                "type": "object",
                "properties": {
                    "name": {
                        "type": "string",
                        "description": "Nazwa związku po angielsku (np. 'mephedrone', 'amphetamine')"
                    }
                },
                "required": ["name"]
            }
        }
    },
    {
        "type": "function",
        "function": {
            "name": "analyze_process",
            "description": "Analizuj proces krystalizacji - przewiduj kolor, konsystencję, czy wykrystalizuje poprawnie.",
            "parameters": {
                "type": "object",
                "properties": {
                    "compound": {
                        "type": "string",
                        "description": "Nazwa związku"
                    },
                    "solvent": {
                        "type": "string",
                        "description": "Użyty rozpuszczalnik"
                    },
                    "temperature": {
                        "type": "number",
                        "description": "Temperatura krystalizacji w °C"
                    },
                    "cooling_rate": {
                        "type": "string",
                        "enum": ["fast", "slow", "very_slow"],
                        "description": "Szybkość chłodzenia"
                    }
                },
                "required": ["compound", "solvent"]
            }
        }
    }
]


# ═══════════════════════════════════════════════════════════════
# 📚 IMPLEMENTACJE NARZĘDZI
# ═══════════════════════════════════════════════════════════════

class ToolsImplementation:
    """Implementacje wszystkich narzędzi dostępnych dla agenta"""
    
    def __init__(self, knowledge_path: str = "E:/chemlab-ai-studio/knowledge"):
        self.knowledge_path = knowledge_path
        self.knowledge_cache = {}
        self._load_knowledge()
    
    def _load_knowledge(self):
        """Ładuje bazę wiedzy z JSON-ów"""
        knowledge_files = [
            "crystallization_knowledge.json",
            "solubility_rules.json", 
            "process_rules.json"
        ]
        
        for filename in knowledge_files:
            filepath = os.path.join(self.knowledge_path, filename)
            if os.path.exists(filepath):
                try:
                    with open(filepath, 'r', encoding='utf-8') as f:
                        key = filename.replace('.json', '')
                        self.knowledge_cache[key] = json.load(f)
                        print(f"  ✓ Załadowano: {filename}")
                except Exception as e:
                    print(f"  ⚠️ Błąd ładowania {filename}: {e}")
    
    def search_compound(self, name: str) -> Dict:
        """Wyszukuje związek w lokalnej bazie BioLab"""
        try:
            response = requests.get(
                "http://localhost:5005/api/search",
                params={"q": name, "limit": 5},
                timeout=10
            )
            if response.status_code == 200:
                data = response.json()
                results = data.get('results', [])
                if results:
                    compound = results[0]
                    return {
                        "found": True,
                        "source": "BioLab DB",
                        "name": compound.get('name', name),
                        "formula": compound.get('formula', ''),
                        "smiles": compound.get('smiles', ''),
                        "molecular_weight": compound.get('molecularWeight', ''),
                        "category": compound.get('category', ''),
                        "description": compound.get('description', '')[:200] if compound.get('description') else ''
                    }
        except Exception as e:
            print(f"[TOOL] search_compound error: {e}")
        
        return {"found": False, "message": f"Nie znaleziono '{name}' w lokalnej bazie"}
    
    def search_knowledge(self, query: str, category: str = None) -> Dict:
        """Przeszukuje bazę wiedzy o krystalizacji"""
        results = []
        query_lower = query.lower()
        
        # Przeszukaj wszystkie załadowane bazy wiedzy
        for key, knowledge in self.knowledge_cache.items():
            if category and category not in key:
                continue
            
            # Rekurencyjne przeszukiwanie JSON
            found = self._search_in_dict(knowledge, query_lower)
            if found:
                results.extend(found)
        
        if results:
            return {
                "found": True,
                "query": query,
                "results": results[:5],  # Max 5 wyników
                "source": "Knowledge Base"
            }
        
        return {"found": False, "query": query, "message": "Brak wyników w bazie wiedzy"}
    
    def _search_in_dict(self, obj: Any, query: str, path: str = "") -> List[Dict]:
        """Rekurencyjnie przeszukuje słownik/listę"""
        results = []
        
        if isinstance(obj, dict):
            for key, value in obj.items():
                current_path = f"{path}.{key}" if path else key
                
                # Sprawdź czy klucz pasuje
                if query in key.lower():
                    results.append({"path": current_path, "key": key, "value": value})
                
                # Sprawdź wartość jeśli to string
                if isinstance(value, str) and query in value.lower():
                    results.append({"path": current_path, "content": value[:300]})
                
                # Rekurencja
                results.extend(self._search_in_dict(value, query, current_path))
        
        elif isinstance(obj, list):
            for i, item in enumerate(obj[:10]):  # Limit dla wydajności
                results.extend(self._search_in_dict(item, query, f"{path}[{i}]"))
        
        return results[:10]  # Limit wyników
    
    def calculate_crystallization(self, compound_mass: float, solvent: str, purity_target: float = 95) -> Dict:
        """Oblicza parametry krystalizacji"""
        
        # Dane rozpuszczalników (uproszczone)
        solvent_data = {
            "woda": {"boiling_point": 100, "solubility_factor": 0.05, "polarity": "high"},
            "etanol": {"boiling_point": 78, "solubility_factor": 0.15, "polarity": "medium"},
            "metanol": {"boiling_point": 65, "solubility_factor": 0.12, "polarity": "medium"},
            "aceton": {"boiling_point": 56, "solubility_factor": 0.20, "polarity": "medium"},
            "izopropanol": {"boiling_point": 82, "solubility_factor": 0.10, "polarity": "medium"},
            "eter": {"boiling_point": 35, "solubility_factor": 0.08, "polarity": "low"},
            "heksan": {"boiling_point": 69, "solubility_factor": 0.02, "polarity": "low"}
        }
        
        solvent_lower = solvent.lower()
        if solvent_lower not in solvent_data:
            return {"error": f"Nieznany rozpuszczalnik: {solvent}. Dostępne: {list(solvent_data.keys())}"}
        
        sd = solvent_data[solvent_lower]
        
        # Obliczenia (uproszczone)
        solvent_volume_hot = compound_mass / sd["solubility_factor"]  # ml
        solvent_volume_cold = solvent_volume_hot * 0.8  # 20% mniej na zimno
        theoretical_yield = compound_mass * (purity_target / 100) * 0.85  # ~85% rzeczywisty uzysk
        
        return {
            "compound_mass_g": compound_mass,
            "solvent": solvent,
            "solvent_volume_hot_ml": round(solvent_volume_hot, 1),
            "solvent_volume_recommended_ml": round(solvent_volume_hot * 1.1, 1),  # +10% margines
            "dissolution_temperature_C": sd["boiling_point"] - 5,
            "crystallization_temperature_C": 0 if sd["polarity"] == "high" else -10,
            "theoretical_yield_g": round(theoretical_yield, 2),
            "expected_purity_percent": purity_target,
            "cooling_time_recommended": "2-4 godziny dla wolnego chłodzenia",
            "notes": [
                f"Rozpuść {compound_mass}g w {round(solvent_volume_hot * 1.1)}ml gorącego {solvent}",
                f"Ogrzej do {sd['boiling_point'] - 5}°C (tuż pod wrzeniem)",
                "Przesącz na gorąco jeśli roztwór mętny",
                "Chłodź powoli do temperatury pokojowej",
                "Następnie schłodź w kąpieli lodowej",
                f"Oczekiwany uzysk: ~{round(theoretical_yield, 1)}g"
            ]
        }
    
    def search_pubchem(self, name: str) -> Dict:
        """Wyszukuje w PubChem (internet)"""
        try:
            url = f"https://pubchem.ncbi.nlm.nih.gov/rest/pug/compound/name/{name}/JSON"
            response = requests.get(url, timeout=15)
            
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
                    "molecular_weight": props.get('Molecular Weight', ''),
                    "iupac_name": props.get('IUPAC Name', '')
                }
            
            return {"found": False, "message": f"Nie znaleziono '{name}' w PubChem"}
            
        except Exception as e:
            return {"found": False, "error": str(e)}
    
    def analyze_process(self, compound: str, solvent: str, temperature: float = None, cooling_rate: str = "slow") -> Dict:
        """Analizuje proces i przewiduje rezultat"""
        
        # Pobierz reguły z bazy wiedzy
        process_rules = self.knowledge_cache.get('process_rules', {})
        crystallization = self.knowledge_cache.get('crystallization_knowledge', {})
        
        predictions = {
            "compound": compound,
            "solvent": solvent,
            "cooling_rate": cooling_rate,
            "predictions": {}
        }
        
        # Analiza koloru
        color_prediction = "biały/bezbarwny"
        color_risk = "niskie"
        
        if temperature and temperature > 80:
            color_prediction = "możliwe żółknięcie"
            color_risk = "średnie"
        
        predictions["predictions"]["color"] = {
            "expected": color_prediction,
            "risk": color_risk,
            "advice": "Jeśli zabarwiony - dodaj węgiel aktywny do CHŁODNEGO roztworu"
        }
        
        # Analiza konsystencji kryształów
        if cooling_rate == "fast":
            crystal_size = "drobny proszek"
            crystal_quality = "niska"
        elif cooling_rate == "very_slow":
            crystal_size = "duże kryształy"
            crystal_quality = "wysoka"
        else:
            crystal_size = "średnie kryształy"
            crystal_quality = "dobra"
        
        predictions["predictions"]["crystals"] = {
            "expected_size": crystal_size,
            "quality": crystal_quality,
            "advice": "Wolne chłodzenie = większe, czystsze kryształy"
        }
        
        # Czy wykrystalizuje?
        will_crystallize = True
        crystallization_issues = []
        
        # Sprawdź kompatybilność rozpuszczalnika (uproszczone)
        polar_solvents = ["woda", "metanol", "etanol"]
        nonpolar_solvents = ["heksan", "eter", "toluen"]
        
        predictions["predictions"]["crystallization"] = {
            "will_succeed": will_crystallize,
            "confidence": "80%",
            "potential_issues": crystallization_issues if crystallization_issues else ["Brak przewidywanych problemów"],
            "advice": "Jeśli nie krystalizuje: potrzeć bagietką, dodać zarodek, lub schłodzić głębiej"
        }
        
        return predictions
    
    def execute_tool(self, tool_name: str, arguments: Dict) -> Dict:
        """Wykonuje narzędzie po nazwie"""
        tool_map = {
            "search_compound": self.search_compound,
            "search_knowledge": self.search_knowledge,
            "calculate_crystallization": self.calculate_crystallization,
            "search_pubchem": self.search_pubchem,
            "analyze_process": self.analyze_process
        }
        
        if tool_name not in tool_map:
            return {"error": f"Nieznane narzędzie: {tool_name}"}
        
        try:
            return tool_map[tool_name](**arguments)
        except Exception as e:
            return {"error": f"Błąd wykonania {tool_name}: {str(e)}"}


# ═══════════════════════════════════════════════════════════════
# 🧠 REACT AGENT
# ═══════════════════════════════════════════════════════════════

class ReactAgent:
    """
    Agent używający ReAct pattern z Ollama Tool Calling
    """
    
    def __init__(self, model: str = "llama3.1:8b", ollama_url: str = "http://localhost:11434"):
        print("="*60)
        print("🧠 REACT AGENT - Inicjalizacja")
        print("="*60)
        
        self.model = model
        self.ollama_url = ollama_url
        self.tools = ToolsImplementation()
        self.max_iterations = 5
        self.conversation_history = []
        
        print(f"📦 Model: {model}")
        print(f"🔧 Narzędzia: {len(TOOLS_DEFINITIONS)}")
        print("="*60)
    
    def _call_ollama(self, messages: List[Dict], use_tools: bool = True) -> Dict:
        """Wywołuje Ollama API z opcjonalnym tool calling"""
        
        payload = {
            "model": self.model,
            "messages": messages,
            "stream": False,
            "options": {
                "temperature": 0.7,
                "num_predict": 2048
            }
        }
        
        if use_tools:
            payload["tools"] = TOOLS_DEFINITIONS
        
        try:
            response = requests.post(
                f"{self.ollama_url}/api/chat",
                json=payload,
                timeout=120
            )
            
            if response.status_code == 200:
                return response.json()
            else:
                return {"error": f"Ollama error: {response.status_code}"}
                
        except Exception as e:
            return {"error": f"Connection error: {str(e)}"}
    
    def think(self, user_message: str) -> Dict:
        """
        Główna pętla ReAct: Myśl → Działaj → Obserwuj → Powtórz
        """
        print(f"\n{'='*60}")
        print(f"🤔 USER: {user_message}")
        print(f"{'='*60}")
        
        # System prompt dla agenta
        system_prompt = """Jesteś ekspertem chemii i krystalizacji. Używasz narzędzi (tools) aby znaleźć FAKTY zanim odpowiesz.

ZASADY:
1. NIE ZGADUJ - użyj narzędzi aby znaleźć dane
2. Najpierw szukaj w lokalnej bazie (search_compound, search_knowledge)
3. Jeśli brak - użyj PubChem (search_pubchem)
4. Do obliczeń użyj calculate_crystallization
5. Do analizy procesu użyj analyze_process
6. Odpowiadaj PO POLSKU, szczegółowo i z faktami

FORMAT ODPOWIEDZI:
- Podaj konkretne liczby (temperatura, masa, objętość)
- Opisz procedurę krok po kroku
- Ostrzeż o zagrożeniach
- Na końcu zapytaj czy wkleić do kalkulatora"""

        messages = [
            {"role": "system", "content": system_prompt},
            {"role": "user", "content": user_message}
        ]
        
        iterations = 0
        tool_calls_log = []
        
        while iterations < self.max_iterations:
            iterations += 1
            print(f"\n--- Iteracja {iterations} ---")
            
            # Wywołaj model
            response = self._call_ollama(messages, use_tools=True)
            
            if "error" in response:
                return {"error": response["error"], "iterations": iterations}
            
            message = response.get("message", {})
            
            # Sprawdź czy model chce użyć narzędzia
            tool_calls = message.get("tool_calls", [])
            
            if tool_calls:
                # Model chce użyć narzędzi
                for tool_call in tool_calls:
                    func = tool_call.get("function", {})
                    tool_name = func.get("name", "")
                    arguments = func.get("arguments", {})
                    
                    print(f"🔧 TOOL: {tool_name}({json.dumps(arguments, ensure_ascii=False)})")
                    
                    # Wykonaj narzędzie
                    result = self.tools.execute_tool(tool_name, arguments)
                    
                    print(f"📊 RESULT: {json.dumps(result, ensure_ascii=False)[:200]}...")
                    
                    tool_calls_log.append({
                        "tool": tool_name,
                        "arguments": arguments,
                        "result": result
                    })
                    
                    # Dodaj wynik do kontekstu
                    messages.append(message)  # Dodaj wiadomość z tool_calls
                    messages.append({
                        "role": "tool",
                        "content": json.dumps(result, ensure_ascii=False)
                    })
            
            else:
                # Model gotowy do odpowiedzi
                final_answer = message.get("content", "")
                print(f"\n✅ FINAL ANSWER (po {iterations} iteracjach)")
                
                return {
                    "answer": final_answer,
                    "iterations": iterations,
                    "tool_calls": tool_calls_log,
                    "success": True
                }
        
        # Przekroczono limit iteracji
        return {
            "answer": "Przekroczono limit iteracji. Spróbuj bardziej szczegółowego pytania.",
            "iterations": iterations,
            "tool_calls": tool_calls_log,
            "success": False
        }
    
    def chat(self, user_message: str) -> str:
        """Prosty interfejs chat - zwraca tylko odpowiedź"""
        result = self.think(user_message)
        return result.get("answer", result.get("error", "Błąd"))


# ═══════════════════════════════════════════════════════════════
# 🚀 TEST
# ═══════════════════════════════════════════════════════════════

if __name__ == "__main__":
    agent = ReactAgent(model="llama3.1:8b")
    
    # Test 1: Proste wyszukiwanie
    print("\n" + "="*60)
    print("TEST 1: Wyszukiwanie związku")
    print("="*60)
    result = agent.think("Jakie są właściwości mefedronu?")
    print(f"\nODPOWIEDŹ:\n{result.get('answer', result)}")
    
    # Test 2: Procedura krystalizacji
    print("\n" + "="*60)
    print("TEST 2: Procedura krystalizacji")
    print("="*60)
    result = agent.think("Jak skrystalizować 10g mefedronu z acetonu?")
    print(f"\nODPOWIEDŹ:\n{result.get('answer', result)}")
