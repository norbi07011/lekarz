"""
RDKit Chemistry Server - PREMIUM EDITION
========================================
Serwer Flask z:
- Wizualizacja molekuł 2D/3D
- Precyzyjny kalkulator chemiczny
- Wsparcie dla function calling
- Auto-walidacja obliczeń
"""

from flask import Flask, request, jsonify, send_file
from flask_cors import CORS
from rdkit import Chem
from rdkit.Chem import Draw, Descriptors, AllChem, rdMolDescriptors
from rdkit.Chem.Draw import rdMolDraw2D
from rdkit.Chem.rdchem import GetPeriodicTable  # 🆕 Poprawny import!
import io
import base64
import math
import re
from decimal import Decimal, ROUND_HALF_UP

app = Flask(__name__)
CORS(app)  # Pozwól na requesty z frontend

# ========================
# 🆕 MASY ATOMOWE Z RDKIT (PRECYZYJNE!)
# ========================
# RDKit ma wbudowaną tablicę okresową z dokładnymi masami atomowymi
_pt = GetPeriodicTable()

def get_atomic_mass(symbol: str) -> float:
    """Pobierz masę atomową z wbudowanej tablicy RDKit"""
    try:
        atomic_num = _pt.GetAtomicNumber(symbol)
        return _pt.GetAtomicWeight(atomic_num)
    except:
        return None

# Fallback dla starych funkcji - teraz używa RDKit!
ATOMIC_MASSES = {}
for symbol in ['H', 'He', 'Li', 'Be', 'B', 'C', 'N', 'O', 'F', 'Ne', 
               'Na', 'Mg', 'Al', 'Si', 'P', 'S', 'Cl', 'Ar', 'K', 'Ca',
               'Sc', 'Ti', 'V', 'Cr', 'Mn', 'Fe', 'Co', 'Ni', 'Cu', 'Zn',
               'Ga', 'Ge', 'As', 'Se', 'Br', 'Kr', 'Rb', 'Sr', 'Y', 'Zr',
               'Nb', 'Mo', 'Tc', 'Ru', 'Rh', 'Pd', 'Ag', 'Cd', 'In', 'Sn',
               'Sb', 'Te', 'I', 'Xe', 'Cs', 'Ba', 'La', 'Ce', 'Pr', 'Nd',
               'Pm', 'Sm', 'Eu', 'Gd', 'Tb', 'Dy', 'Ho', 'Er', 'Tm', 'Yb',
               'Lu', 'Hf', 'Ta', 'W', 'Re', 'Os', 'Ir', 'Pt', 'Au', 'Hg',
               'Tl', 'Pb', 'Bi', 'Po', 'At', 'Rn', 'Fr', 'Ra', 'Ac', 'Th',
               'Pa', 'U']:
    mass = get_atomic_mass(symbol)
    if mass:
        ATOMIC_MASSES[symbol] = mass

CONSTANTS = {
    'avogadro': 6.02214076e23,  # mol⁻¹
    'R': 8.314462618,  # J/(mol·K)
    'R_atm': 0.08205746,  # L·atm/(mol·K)
    'faraday': 96485.33212,  # C/mol
    'boltzmann': 1.380649e-23,  # J/K
    'planck': 6.62607015e-34,  # J·s
    'c': 299792458,  # m/s
}

def parse_formula(formula):
    """Parsuj wzór chemiczny i zwróć słownik {pierwiastek: liczba}"""
    pattern = r'([A-Z][a-z]?)(\d*)'
    matches = re.findall(pattern, formula)
    result = {}
    for element, count in matches:
        if element:
            count = int(count) if count else 1
            result[element] = result.get(element, 0) + count
    return result

def calculate_molar_mass(formula):
    """
    Oblicz masę molową - PREFERUJ RDKit!
    
    Próbuje:
    1. Najpierw jako SMILES (najdokładniejsze!)
    2. Potem parsuje wzór sumaryczny
    """
    # Spróbuj jako SMILES - RDKit obliczy dokładną masę
    mol = Chem.MolFromSmiles(formula)
    if mol:
        mass = Descriptors.MolWt(mol)
        return round(mass, 4), None
    
    # Spróbuj jako wzór sumaryczny
    elements = parse_formula(formula)
    if not elements:
        return None, f"Nie można sparsować: {formula}"
    
    mass = Decimal('0')
    for element, count in elements.items():
        atomic_mass = get_atomic_mass(element)  # 🆕 Użyj RDKit!
        if atomic_mass is None:
            return None, f"Nieznany pierwiastek: {element}"
        mass += Decimal(str(atomic_mass)) * Decimal(str(count))
    
    return float(mass.quantize(Decimal('0.0001'), rounding=ROUND_HALF_UP)), None

def calculate_exact_mass_from_smiles(smiles):
    """
    🆕 Oblicz DOKŁADNĄ masę z SMILES używając RDKit
    (uwzględnia izotopy!)
    """
    mol = Chem.MolFromSmiles(smiles)
    if not mol:
        return None
    
    # Masa molowa (średnia ważona izotopów)
    mol_weight = Descriptors.MolWt(mol)
    
    # Masa dokładna (najliczniejszy izotop)
    exact_mass = Descriptors.ExactMolWt(mol)
    
    # Wzór sumaryczny
    formula = rdMolDescriptors.CalcMolFormula(mol)
    
    return {
        'molecularWeight': round(mol_weight, 4),
        'exactMass': round(exact_mass, 4),
        'formula': formula
    }

# ========================
# KALKULATOR CHEMICZNY
# ========================
@app.route('/api/calculator/molar-mass', methods=['POST'])
def calc_molar_mass():
    """
    Oblicz masę molową ze wzoru chemicznego lub SMILES
    
    🆕 Teraz preferuje SMILES (dokładniejsze!)
    """
    data = request.json
    formula = data.get('formula', '')
    
    if not formula:
        return jsonify({'error': 'Brak wzoru chemicznego'}), 400
    
    # 🆕 Spróbuj najpierw jako SMILES - najdokładniejsze!
    smiles_result = calculate_exact_mass_from_smiles(formula)
    if smiles_result:
        return jsonify({
            'formula': smiles_result['formula'],
            'molarMass': smiles_result['molecularWeight'],
            'exactMass': smiles_result['exactMass'],
            'unit': 'g/mol',
            'method': 'RDKit SMILES',
            'breakdown': None  # SMILES nie ma prostego breakdown
        })
    
    # Fallback: parsuj jako wzór sumaryczny
    mass, error = calculate_molar_mass(formula)
    if error:
        return jsonify({'error': error}), 400
    
    elements = parse_formula(formula)
    breakdown = {}
    for el, count in elements.items():
        atomic_mass = get_atomic_mass(el)
        if atomic_mass:
            breakdown[el] = {'count': count, 'mass': round(atomic_mass * count, 4)}
    
    return jsonify({
        'formula': formula,
        'molarMass': mass,
        'unit': 'g/mol',
        'breakdown': breakdown
    })

@app.route('/api/calculator/concentration', methods=['POST'])
def calc_concentration():
    """Oblicz stężenie (molowe, procentowe, mg/mL)"""
    data = request.json
    calc_type = data.get('type', 'molarity')
    
    if calc_type == 'molarity':
        # C = n/V lub C = m/(M*V)
        mass = data.get('mass')  # gramy
        molar_mass = data.get('molarMass')  # g/mol
        volume = data.get('volume')  # litry
        
        if mass and molar_mass and volume:
            moles = float(mass) / float(molar_mass)
            molarity = moles / float(volume)
            return jsonify({
                'type': 'molarity',
                'moles': round(moles, 6),
                'molarity': round(molarity, 6),
                'unit': 'mol/L (M)',
                'calculation': f'{mass} g ÷ {molar_mass} g/mol ÷ {volume} L = {round(molarity, 6)} M'
            })
    
    elif calc_type == 'percent':
        # % = (masa_substancji / masa_roztworu) * 100
        solute_mass = data.get('soluteMass')  # gramy substancji
        solution_mass = data.get('solutionMass')  # gramy roztworu
        
        if solute_mass and solution_mass:
            percent = (float(solute_mass) / float(solution_mass)) * 100
            return jsonify({
                'type': 'mass_percent',
                'percent': round(percent, 4),
                'unit': '% (w/w)',
                'calculation': f'({solute_mass} g ÷ {solution_mass} g) × 100 = {round(percent, 4)}%'
            })
    
    elif calc_type == 'mg_ml':
        # mg/mL = masa(mg) / objętość(mL)
        mass_mg = data.get('massMg')
        volume_ml = data.get('volumeMl')
        
        if mass_mg and volume_ml:
            conc = float(mass_mg) / float(volume_ml)
            return jsonify({
                'type': 'mg_ml',
                'concentration': round(conc, 4),
                'unit': 'mg/mL',
                'calculation': f'{mass_mg} mg ÷ {volume_ml} mL = {round(conc, 4)} mg/mL'
            })
    
    return jsonify({'error': 'Nieprawidłowe parametry'}), 400

@app.route('/api/calculator/dilution', methods=['POST'])
def calc_dilution():
    """C1*V1 = C2*V2 (rozcieńczanie)"""
    data = request.json
    c1 = data.get('c1')  # stężenie początkowe
    v1 = data.get('v1')  # objętość początkowa
    c2 = data.get('c2')  # stężenie końcowe
    v2 = data.get('v2')  # objętość końcowa
    
    # Oblicz brakującą wartość
    if c1 and v1 and c2:
        v2 = (float(c1) * float(v1)) / float(c2)
        return jsonify({
            'c1': float(c1), 'v1': float(v1), 'c2': float(c2), 'v2': round(v2, 6),
            'calculated': 'v2',
            'formula': 'C₁V₁ = C₂V₂',
            'calculation': f'{c1} × {v1} = {c2} × V₂ → V₂ = {round(v2, 6)}'
        })
    elif c1 and v1 and v2:
        c2 = (float(c1) * float(v1)) / float(v2)
        return jsonify({
            'c1': float(c1), 'v1': float(v1), 'c2': round(c2, 6), 'v2': float(v2),
            'calculated': 'c2',
            'formula': 'C₁V₁ = C₂V₂',
            'calculation': f'{c1} × {v1} = C₂ × {v2} → C₂ = {round(c2, 6)}'
        })
    elif c1 and c2 and v2:
        v1 = (float(c2) * float(v2)) / float(c1)
        return jsonify({
            'c1': float(c1), 'v1': round(v1, 6), 'c2': float(c2), 'v2': float(v2),
            'calculated': 'v1',
            'formula': 'C₁V₁ = C₂V₂',
            'calculation': f'{c1} × V₁ = {c2} × {v2} → V₁ = {round(v1, 6)}'
        })
    elif v1 and c2 and v2:
        c1 = (float(c2) * float(v2)) / float(v1)
        return jsonify({
            'c1': round(c1, 6), 'v1': float(v1), 'c2': float(c2), 'v2': float(v2),
            'calculated': 'c1',
            'formula': 'C₁V₁ = C₂V₂',
            'calculation': f'C₁ × {v1} = {c2} × {v2} → C₁ = {round(c1, 6)}'
        })
    
    return jsonify({'error': 'Podaj 3 z 4 wartości'}), 400

@app.route('/api/calculator/stoichiometry', methods=['POST'])
def calc_stoichiometry():
    """Obliczenia stechiometryczne"""
    data = request.json
    
    # Przykład: A + B → C
    mass_a = data.get('massA')  # masa substratu A
    molar_mass_a = data.get('molarMassA')  # masa molowa A
    molar_mass_product = data.get('molarMassProduct')  # masa molowa produktu
    ratio_a = data.get('ratioA', 1)  # współczynnik stechiometryczny A
    ratio_product = data.get('ratioProduct', 1)  # współczynnik produktu
    
    if mass_a and molar_mass_a and molar_mass_product:
        moles_a = float(mass_a) / float(molar_mass_a)
        moles_product = moles_a * (float(ratio_product) / float(ratio_a))
        mass_product = moles_product * float(molar_mass_product)
        
        return jsonify({
            'molesReactant': round(moles_a, 6),
            'molesProduct': round(moles_product, 6),
            'theoreticalYield': round(mass_product, 4),
            'unit': 'g',
            'calculation': f'''
Krok 1: n(A) = {mass_a} g ÷ {molar_mass_a} g/mol = {round(moles_a, 6)} mol
Krok 2: n(produkt) = {round(moles_a, 6)} mol × ({ratio_product}/{ratio_a}) = {round(moles_product, 6)} mol
Krok 3: m(produkt) = {round(moles_product, 6)} mol × {molar_mass_product} g/mol = {round(mass_product, 4)} g
            '''.strip()
        })
    
    return jsonify({'error': 'Nieprawidłowe parametry'}), 400

@app.route('/api/calculator/ph', methods=['POST'])
def calc_ph():
    """Obliczenia pH"""
    data = request.json
    calc_type = data.get('type')
    
    if calc_type == 'strong_acid':
        # Mocny kwas: pH = -log[H+]
        concentration = data.get('concentration')  # mol/L
        if concentration and float(concentration) > 0:
            ph = -math.log10(float(concentration))
            return jsonify({
                'type': 'strong_acid',
                'concentration': float(concentration),
                'pH': round(ph, 4),
                'pOH': round(14 - ph, 4),
                'calculation': f'pH = -log₁₀({concentration}) = {round(ph, 4)}'
            })
    
    elif calc_type == 'strong_base':
        # Mocna zasada: pOH = -log[OH-], pH = 14 - pOH
        concentration = data.get('concentration')
        if concentration and float(concentration) > 0:
            poh = -math.log10(float(concentration))
            ph = 14 - poh
            return jsonify({
                'type': 'strong_base',
                'concentration': float(concentration),
                'pH': round(ph, 4),
                'pOH': round(poh, 4),
                'calculation': f'pOH = -log₁₀({concentration}) = {round(poh, 4)}, pH = 14 - {round(poh, 4)} = {round(ph, 4)}'
            })
    
    elif calc_type == 'weak_acid':
        # Słaby kwas: pH = 0.5 * (pKa - log[C])
        concentration = data.get('concentration')
        pka = data.get('pKa')
        if concentration and pka and float(concentration) > 0:
            ph = 0.5 * (float(pka) - math.log10(float(concentration)))
            return jsonify({
                'type': 'weak_acid',
                'concentration': float(concentration),
                'pKa': float(pka),
                'pH': round(ph, 4),
                'calculation': f'pH = ½ × ({pka} - log₁₀({concentration})) = {round(ph, 4)}'
            })
    
    elif calc_type == 'buffer':
        # Henderson-Hasselbalch: pH = pKa + log([A-]/[HA])
        pka = data.get('pKa')
        conc_acid = data.get('concAcid')  # [HA]
        conc_base = data.get('concBase')  # [A-]
        if pka and conc_acid and conc_base and float(conc_acid) > 0:
            ph = float(pka) + math.log10(float(conc_base) / float(conc_acid))
            return jsonify({
                'type': 'buffer',
                'pKa': float(pka),
                'concAcid': float(conc_acid),
                'concBase': float(conc_base),
                'pH': round(ph, 4),
                'calculation': f'pH = {pka} + log₁₀({conc_base}/{conc_acid}) = {round(ph, 4)}'
            })
    
    return jsonify({'error': 'Nieprawidłowe parametry'}), 400

@app.route('/api/calculator/ideal-gas', methods=['POST'])
def calc_ideal_gas():
    """PV = nRT - prawo gazów doskonałych"""
    data = request.json
    
    P = data.get('pressure')  # atm
    V = data.get('volume')  # litry
    n = data.get('moles')  # mole
    T = data.get('temperature')  # Kelvin
    R = 0.08205746  # L·atm/(mol·K)
    
    # Oblicz brakującą wartość
    if V and n and T:
        P = (float(n) * R * float(T)) / float(V)
        return jsonify({'pressure': round(P, 6), 'volume': float(V), 'moles': float(n), 'temperature': float(T), 
                       'calculated': 'pressure', 'unit': 'atm',
                       'calculation': f'P = ({n} mol × {R} × {T} K) ÷ {V} L = {round(P, 6)} atm'})
    elif P and n and T:
        V = (float(n) * R * float(T)) / float(P)
        return jsonify({'pressure': float(P), 'volume': round(V, 6), 'moles': float(n), 'temperature': float(T),
                       'calculated': 'volume', 'unit': 'L',
                       'calculation': f'V = ({n} mol × {R} × {T} K) ÷ {P} atm = {round(V, 6)} L'})
    elif P and V and T:
        n = (float(P) * float(V)) / (R * float(T))
        return jsonify({'pressure': float(P), 'volume': float(V), 'moles': round(n, 6), 'temperature': float(T),
                       'calculated': 'moles', 'unit': 'mol',
                       'calculation': f'n = ({P} atm × {V} L) ÷ ({R} × {T} K) = {round(n, 6)} mol'})
    elif P and V and n:
        T = (float(P) * float(V)) / (float(n) * R)
        return jsonify({'pressure': float(P), 'volume': float(V), 'moles': float(n), 'temperature': round(T, 2),
                       'calculated': 'temperature', 'unit': 'K',
                       'calculation': f'T = ({P} atm × {V} L) ÷ ({n} mol × {R}) = {round(T, 2)} K'})
    
    return jsonify({'error': 'Podaj 3 z 4 wartości'}), 400

@app.route('/api/calculator/validate', methods=['POST'])
def validate_calculation():
    """Waliduj obliczenie AI - porównaj z precyzyjnym wynikiem"""
    data = request.json
    calc_type = data.get('type')
    ai_result = data.get('aiResult')  # wynik podany przez AI
    tolerance = data.get('tolerance', 0.01)  # domyślna tolerancja 1%
    
    # Oblicz poprawny wynik
    correct_result = None
    
    if calc_type == 'molar_mass':
        formula = data.get('formula')
        if formula:
            correct_result, error = calculate_molar_mass(formula)
            if error:
                return jsonify({'error': error}), 400
    
    elif calc_type == 'molarity':
        mass = data.get('mass')
        molar_mass = data.get('molarMass')
        volume = data.get('volume')
        if mass and molar_mass and volume:
            correct_result = (float(mass) / float(molar_mass)) / float(volume)
    
    elif calc_type == 'ph_strong_acid':
        concentration = data.get('concentration')
        if concentration and float(concentration) > 0:
            correct_result = -math.log10(float(concentration))
    
    elif calc_type == 'dilution':
        c1, v1, c2 = data.get('c1'), data.get('v1'), data.get('c2')
        if c1 and v1 and c2:
            correct_result = (float(c1) * float(v1)) / float(c2)
    
    if correct_result is None:
        return jsonify({'error': 'Nie można zwalidować tego typu obliczeń'}), 400
    
    if ai_result is None:
        return jsonify({'error': 'Brak wyniku AI do walidacji'}), 400
    
    # Porównaj wyniki
    ai_value = float(ai_result)
    diff = abs(ai_value - correct_result)
    relative_error = (diff / correct_result) * 100 if correct_result != 0 else float('inf')
    
    is_valid = relative_error <= (float(tolerance) * 100)
    
    return jsonify({
        'aiResult': ai_value,
        'correctResult': round(correct_result, 6),
        'difference': round(diff, 6),
        'relativeError': round(relative_error, 4),
        'tolerance': float(tolerance) * 100,
        'isValid': is_valid,
        'verdict': '✅ POPRAWNE' if is_valid else '❌ BŁĄD - wynik odbiega od poprawnego'
    })

# ========================
# FUNCTION CALLING - NARZĘDZIA DLA AI
# ========================
@app.route('/api/tools', methods=['GET'])
def list_tools():
    """Lista dostępnych narzędzi dla function calling"""
    return jsonify({
        'tools': [
            {
                'name': 'calculate_molar_mass',
                'description': 'Oblicz masę molową ze wzoru chemicznego',
                'parameters': {'formula': 'string - wzór chemiczny np. H2SO4'}
            },
            {
                'name': 'calculate_concentration',
                'description': 'Oblicz stężenie molowe',
                'parameters': {'mass': 'float - masa w gramach', 'molarMass': 'float - masa molowa', 'volume': 'float - objętość w litrach'}
            },
            {
                'name': 'calculate_dilution',
                'description': 'Oblicz rozcieńczenie C1V1=C2V2',
                'parameters': {'c1': 'float', 'v1': 'float', 'c2': 'float', 'v2': 'float - podaj 3 z 4'}
            },
            {
                'name': 'calculate_ph',
                'description': 'Oblicz pH roztworu',
                'parameters': {'type': 'strong_acid|strong_base|weak_acid|buffer', 'concentration': 'float', 'pKa': 'float (dla słabych)'}
            },
            {
                'name': 'analyze_molecule',
                'description': 'Pełna analiza molekuły z SMILES',
                'parameters': {'smiles': 'string - notacja SMILES'}
            },
            {
                'name': 'calculate_ideal_gas',
                'description': 'PV=nRT prawo gazów doskonałych',
                'parameters': {'pressure': 'float atm', 'volume': 'float L', 'moles': 'float mol', 'temperature': 'float K - podaj 3 z 4'}
            },
            {
                'name': 'calculate_stoichiometry',
                'description': 'Obliczenia stechiometryczne',
                'parameters': {'massA': 'float', 'molarMassA': 'float', 'molarMassProduct': 'float', 'ratioA': 'int', 'ratioProduct': 'int'}
            }
        ]
    })

@app.route('/api/tools/execute', methods=['POST'])
def execute_tool():
    """Wykonaj narzędzie (dla function calling)"""
    data = request.json
    tool_name = data.get('tool')
    params = data.get('parameters', {})
    
    if tool_name == 'calculate_molar_mass':
        mass, error = calculate_molar_mass(params.get('formula', ''))
        if error:
            return jsonify({'error': error}), 400
        return jsonify({'result': mass, 'unit': 'g/mol'})
    
    elif tool_name == 'calculate_concentration':
        mass = params.get('mass')
        molar_mass = params.get('molarMass')
        volume = params.get('volume')
        if mass and molar_mass and volume:
            molarity = (float(mass) / float(molar_mass)) / float(volume)
            return jsonify({'result': round(molarity, 6), 'unit': 'mol/L'})
    
    elif tool_name == 'calculate_dilution':
        # Przekieruj do endpointu dilution
        return calc_dilution()
    
    elif tool_name == 'calculate_ph':
        # Przekieruj do endpointu pH
        return calc_ph()
    
    elif tool_name == 'analyze_molecule':
        smiles = params.get('smiles')
        if smiles:
            # Przekieruj do analizy
            request.json = {'smiles': smiles}
            return analyze_molecule()
    
    elif tool_name == 'calculate_ideal_gas':
        return calc_ideal_gas()
    
    elif tool_name == 'calculate_stoichiometry':
        return calc_stoichiometry()
    
    return jsonify({'error': f'Nieznane narzędzie: {tool_name}'}), 400

@app.route('/health', methods=['GET'])
def health():
    """Sprawdź czy serwer działa"""
    return jsonify({'status': 'ok', 'service': 'RDKit Visualization Server'})

@app.route('/api/molecule/image', methods=['POST'])
def generate_image():
    """Generuj obraz 2D molekuły z SMILES"""
    data = request.json
    smiles = data.get('smiles')
    width = data.get('width', 400)
    height = data.get('height', 300)
    
    if not smiles:
        return jsonify({'error': 'Brak SMILES'}), 400
    
    try:
        mol = Chem.MolFromSmiles(smiles)
        if mol is None:
            return jsonify({'error': 'Nieprawidłowy SMILES'}), 400
        
        # Generuj 2D koordynaty
        AllChem.Compute2DCoords(mol)
        
        # Rysuj molekułę
        drawer = rdMolDraw2D.MolDraw2DCairo(width, height)
        drawer.DrawMolecule(mol)
        drawer.FinishDrawing()
        
        # Zwróć jako base64
        img_data = drawer.GetDrawingText()
        img_base64 = base64.b64encode(img_data).decode('utf-8')
        
        return jsonify({
            'image': f'data:image/png;base64,{img_base64}',
            'format': 'png'
        })
    except Exception as e:
        return jsonify({'error': str(e)}), 500

@app.route('/api/molecule/image/svg', methods=['POST'])
def generate_svg():
    """Generuj SVG molekuły (lepsza jakość)"""
    data = request.json
    smiles = data.get('smiles')
    width = data.get('width', 400)
    height = data.get('height', 300)
    
    if not smiles:
        return jsonify({'error': 'Brak SMILES'}), 400
    
    try:
        mol = Chem.MolFromSmiles(smiles)
        if mol is None:
            return jsonify({'error': 'Nieprawidłowy SMILES'}), 400
        
        AllChem.Compute2DCoords(mol)
        
        drawer = rdMolDraw2D.MolDraw2DSVG(width, height)
        drawer.DrawMolecule(mol)
        drawer.FinishDrawing()
        
        svg = drawer.GetDrawingText()
        
        return jsonify({
            'svg': svg,
            'format': 'svg'
        })
    except Exception as e:
        return jsonify({'error': str(e)}), 500

@app.route('/api/molecule/analyze', methods=['POST'])
def analyze_molecule():
    """Pełna analiza molekuły"""
    data = request.json
    smiles = data.get('smiles')
    
    if not smiles:
        return jsonify({'error': 'Brak SMILES'}), 400
    
    try:
        mol = Chem.MolFromSmiles(smiles)
        if mol is None:
            return jsonify({'error': 'Nieprawidłowy SMILES'}), 400
        
        # Oblicz właściwości
        result = {
            'smiles': smiles,
            'formula': rdMolDescriptors.CalcMolFormula(mol),
            'molecularWeight': round(Descriptors.MolWt(mol), 2),
            'exactMass': round(Descriptors.ExactMolWt(mol), 4),
            'logP': round(Descriptors.MolLogP(mol), 2),
            'tpsa': round(Descriptors.TPSA(mol), 2),
            'hbdCount': Descriptors.NumHDonors(mol),
            'hbaCount': Descriptors.NumHAcceptors(mol),
            'rotatableBonds': Descriptors.NumRotatableBonds(mol),
            'rings': Descriptors.RingCount(mol),
            'aromaticRings': Descriptors.NumAromaticRings(mol),
            'heavyAtoms': Descriptors.HeavyAtomCount(mol),
            'atoms': mol.GetNumAtoms(),
            'bonds': mol.GetNumBonds(),
            'fractionCSP3': round(Descriptors.FractionCSP3(mol), 2),
            # Reguła Lipińskiego
            'lipinski': {
                'mw_ok': Descriptors.MolWt(mol) <= 500,
                'logp_ok': Descriptors.MolLogP(mol) <= 5,
                'hbd_ok': Descriptors.NumHDonors(mol) <= 5,
                'hba_ok': Descriptors.NumHAcceptors(mol) <= 10,
                'violations': sum([
                    Descriptors.MolWt(mol) > 500,
                    Descriptors.MolLogP(mol) > 5,
                    Descriptors.NumHDonors(mol) > 5,
                    Descriptors.NumHAcceptors(mol) > 10
                ]),
                'drugLike': sum([
                    Descriptors.MolWt(mol) > 500,
                    Descriptors.MolLogP(mol) > 5,
                    Descriptors.NumHDonors(mol) > 5,
                    Descriptors.NumHAcceptors(mol) > 10
                ]) <= 1
            }
        }
        
        # Generuj obraz
        AllChem.Compute2DCoords(mol)
        drawer = rdMolDraw2D.MolDraw2DCairo(400, 300)
        drawer.DrawMolecule(mol)
        drawer.FinishDrawing()
        img_data = drawer.GetDrawingText()
        result['image'] = f'data:image/png;base64,{base64.b64encode(img_data).decode("utf-8")}'
        
        return jsonify(result)
    except Exception as e:
        return jsonify({'error': str(e)}), 500

@app.route('/api/molecule/compare', methods=['POST'])
def compare_molecules():
    """Porównaj wiele molekuł"""
    data = request.json
    smiles_list = data.get('smiles', [])
    
    if not smiles_list:
        return jsonify({'error': 'Brak listy SMILES'}), 400
    
    results = []
    for smi in smiles_list[:10]:  # Max 10 molekuł
        mol = Chem.MolFromSmiles(smi)
        if mol:
            results.append({
                'smiles': smi,
                'formula': rdMolDescriptors.CalcMolFormula(mol),
                'mw': round(Descriptors.MolWt(mol), 2),
                'logP': round(Descriptors.MolLogP(mol), 2),
                'tpsa': round(Descriptors.TPSA(mol), 2)
            })
    
    return jsonify({'molecules': results})

@app.route('/api/molecule/3d', methods=['POST'])
def generate_3d():
    """Generuj koordynaty 3D (format MOL)"""
    data = request.json
    smiles = data.get('smiles')
    
    if not smiles:
        return jsonify({'error': 'Brak SMILES'}), 400
    
    try:
        mol = Chem.MolFromSmiles(smiles)
        if mol is None:
            return jsonify({'error': 'Nieprawidłowy SMILES'}), 400
        
        # Dodaj wodory i wygeneruj 3D
        mol = Chem.AddHs(mol)
        AllChem.EmbedMolecule(mol, randomSeed=42)
        AllChem.MMFFOptimizeMolecule(mol)
        
        # Eksportuj do MOL
        mol_block = Chem.MolToMolBlock(mol)
        
        return jsonify({
            'molBlock': mol_block,
            'format': 'mol'
        })
    except Exception as e:
        return jsonify({'error': str(e)}), 500

@app.route('/api/convert', methods=['POST'])
def convert_format():
    """Konwertuj między formatami (SMILES, InChI, MOL)"""
    data = request.json
    input_data = data.get('input')
    input_format = data.get('inputFormat', 'smiles')
    output_format = data.get('outputFormat', 'smiles')
    
    try:
        # Parse input
        if input_format == 'smiles':
            mol = Chem.MolFromSmiles(input_data)
        elif input_format == 'inchi':
            mol = Chem.MolFromInchi(input_data)
        elif input_format == 'mol':
            mol = Chem.MolFromMolBlock(input_data)
        else:
            return jsonify({'error': f'Nieznany format wejściowy: {input_format}'}), 400
        
        if mol is None:
            return jsonify({'error': 'Nie udało się sparsować molekuły'}), 400
        
        # Convert to output format
        if output_format == 'smiles':
            result = Chem.MolToSmiles(mol)
        elif output_format == 'inchi':
            result = Chem.MolToInchi(mol)
        elif output_format == 'inchikey':
            result = Chem.MolToInchiKey(mol)
        elif output_format == 'mol':
            result = Chem.MolToMolBlock(mol)
        else:
            return jsonify({'error': f'Nieznany format wyjściowy: {output_format}'}), 400
        
        return jsonify({
            'result': result,
            'inputFormat': input_format,
            'outputFormat': output_format
        })
    except Exception as e:
        return jsonify({'error': str(e)}), 500

if __name__ == '__main__':
    print('=' * 60)
    print('🧪 RDKit Chemistry Server - PREMIUM EDITION')
    print('=' * 60)
    print('📍 http://localhost:5003')
    print('')
    print('📊 WIZUALIZACJA:')
    print('  POST /api/molecule/image     - Obraz 2D (PNG)')
    print('  POST /api/molecule/image/svg - Obraz 2D (SVG)')
    print('  POST /api/molecule/analyze   - Pełna analiza')
    print('  POST /api/molecule/3d        - Struktura 3D')
    print('  POST /api/convert            - Konwersja formatów')
    print('')
    print('🔢 KALKULATOR CHEMICZNY:')
    print('  POST /api/calculator/molar-mass    - Masa molowa')
    print('  POST /api/calculator/concentration - Stężenia')
    print('  POST /api/calculator/dilution      - Rozcieńczanie C1V1=C2V2')
    print('  POST /api/calculator/stoichiometry - Stechiometria')
    print('  POST /api/calculator/ph            - Obliczenia pH')
    print('  POST /api/calculator/ideal-gas     - PV=nRT')
    print('  POST /api/calculator/validate      - Walidacja obliczeń AI')
    print('')
    print('🤖 FUNCTION CALLING:')
    print('  GET  /api/tools         - Lista narzędzi')
    print('  POST /api/tools/execute - Wykonaj narzędzie')
    print('=' * 60)
    app.run(host='0.0.0.0', port=5003, debug=False, threaded=True)
