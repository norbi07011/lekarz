"""
Konwertuje pliki TypeScript z data/ do JSON dla BioLab Server
"""
import re
import json
import os

def extract_ts_objects(content: str) -> list:
    """Wyciąga obiekty z pliku TypeScript"""
    records = []
    
    # Znajdź wszystkie obiekty w formacie 'key': { ... }
    pattern = r"'([^']+)':\s*\{([^}]+(?:\{[^}]*\}[^}]*)*)\}"
    
    matches = re.findall(pattern, content, re.DOTALL)
    
    for key, obj_content in matches:
        record = {'id': key}
        
        # Wyciągnij pola
        field_pattern = r"(\w+):\s*(?:'([^']*)'|\"([^\"]*)\"|(\[.*?\])|([\d.]+)|(\w+))"
        fields = re.findall(field_pattern, obj_content, re.DOTALL)
        
        for field in fields:
            name = field[0]
            # Znajdź wartość (pierwsza niepusta)
            value = next((v for v in field[1:] if v), None)
            
            if value:
                # Parsuj tablice
                if value.startswith('['):
                    try:
                        value = json.loads(value.replace("'", '"'))
                    except:
                        value = value
                # Parsuj liczby
                elif value.replace('.', '').isdigit():
                    value = float(value) if '.' in value else int(value)
                    
                record[name] = value
        
        if len(record) > 1:  # Więcej niż sam ID
            records.append(record)
    
    return records

def convert_medical_knowledge():
    """Konwertuje medicalKnowledgeDB.ts"""
    input_path = os.path.join(os.path.dirname(__file__), '..', 'data', 'medicalKnowledgeDB.ts')
    output_path = os.path.join(os.path.dirname(__file__), '..', 'databases', 'medical_knowledge_converted.json')
    
    with open(input_path, 'r', encoding='utf-8') as f:
        content = f.read()
    
    # Znajdź DISEASES
    diseases_match = re.search(r'export const DISEASES.*?=\s*\{(.*?)\};\s*(?:export|$)', content, re.DOTALL)
    # Znajdź PATHOGENS  
    pathogens_match = re.search(r'export const PATHOGENS.*?=\s*\{(.*?)\};\s*(?:export|$)', content, re.DOTALL)
    
    records = []
    
    if diseases_match:
        diseases = extract_ts_objects(diseases_match.group(1))
        for d in diseases:
            d['type'] = 'disease'
            d['source'] = 'medicalKnowledgeDB'
        records.extend(diseases)
        print(f"  Diseases: {len(diseases)}")
    
    if pathogens_match:
        pathogens = extract_ts_objects(pathogens_match.group(1))
        for p in pathogens:
            p['type'] = 'pathogen'
            p['source'] = 'medicalKnowledgeDB'
        records.extend(pathogens)
        print(f"  Pathogens: {len(pathogens)}")
    
    with open(output_path, 'w', encoding='utf-8') as f:
        json.dump(records, f, ensure_ascii=False, indent=2)
    
    print(f"  Saved: {output_path}")
    return len(records)

def convert_natural_medicine():
    """Konwertuje naturalMedicineDB.ts"""
    input_path = os.path.join(os.path.dirname(__file__), '..', 'data', 'naturalMedicineDB.ts')
    output_path = os.path.join(os.path.dirname(__file__), '..', 'databases', 'natural_medicine_converted.json')
    
    with open(input_path, 'r', encoding='utf-8') as f:
        content = f.read()
    
    # Znajdź ACTIVE_COMPOUNDS
    compounds_match = re.search(r'export const ACTIVE_COMPOUNDS.*?=\s*\{(.*?)\};\s*(?:export|//|$)', content, re.DOTALL)
    # Znajdź MEDICINAL_PLANTS
    plants_match = re.search(r'export const MEDICINAL_PLANTS.*?=\s*\{(.*?)\};\s*(?:export|//|$)', content, re.DOTALL)
    
    records = []
    
    if compounds_match:
        compounds = extract_ts_objects(compounds_match.group(1))
        for c in compounds:
            c['category'] = 'natural_compound'
            c['source'] = 'naturalMedicineDB'
        records.extend(compounds)
        print(f"  Compounds: {len(compounds)}")
    
    if plants_match:
        plants = extract_ts_objects(plants_match.group(1))
        for p in plants:
            p['type'] = 'medicinal_plant'
            p['source'] = 'naturalMedicineDB'
        records.extend(plants)
        print(f"  Plants: {len(plants)}")
    
    with open(output_path, 'w', encoding='utf-8') as f:
        json.dump(records, f, ensure_ascii=False, indent=2)
    
    print(f"  Saved: {output_path}")
    return len(records)

if __name__ == '__main__':
    print("=== Converting TypeScript to JSON ===")
    
    print("\n[1] medicalKnowledgeDB.ts:")
    count1 = convert_medical_knowledge()
    
    print("\n[2] naturalMedicineDB.ts:")
    count2 = convert_natural_medicine()
    
    print(f"\n=== TOTAL: {count1 + count2} records ===")
