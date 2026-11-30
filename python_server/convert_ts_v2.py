"""
Zaawansowany konwerter TypeScript do JSON dla BioLab
Parsuje struktury obiektów TS z zachowaniem wszystkich pól
"""
import re
import json
import os

def parse_ts_value(value_str: str):
    """Parsuje wartość TypeScript do Pythona"""
    value_str = value_str.strip()
    
    # Boolean
    if value_str == 'true':
        return True
    if value_str == 'false':
        return False
    
    # Null/undefined
    if value_str in ('null', 'undefined'):
        return None
    
    # Liczba
    if re.match(r'^-?\d+\.?\d*$', value_str):
        return float(value_str) if '.' in value_str else int(value_str)
    
    # String (usuwamy quotes)
    if (value_str.startswith("'") and value_str.endswith("'")) or \
       (value_str.startswith('"') and value_str.endswith('"')):
        return value_str[1:-1]
    
    # Template string
    if value_str.startswith('`') and value_str.endswith('`'):
        return value_str[1:-1]
    
    return value_str

def extract_array(content: str) -> list:
    """Wyciąga tablicę ze stringa"""
    result = []
    depth = 0
    current = ""
    in_string = False
    string_char = None
    
    for char in content:
        if char in '"\'`' and (not in_string or string_char == char):
            if in_string:
                in_string = False
                string_char = None
            else:
                in_string = True
                string_char = char
            current += char
        elif in_string:
            current += char
        elif char == '[':
            depth += 1
            if depth > 1:
                current += char
        elif char == ']':
            depth -= 1
            if depth > 0:
                current += char
            elif current.strip():
                result.append(parse_ts_value(current.strip()))
                current = ""
        elif char == ',' and depth == 1:
            if current.strip():
                result.append(parse_ts_value(current.strip()))
            current = ""
        else:
            current += char
    
    if current.strip():
        result.append(parse_ts_value(current.strip()))
    
    return result

def parse_ts_object(content: str) -> dict:
    """Parsuje obiekt TS do dict"""
    result = {}
    
    # Proste parsowanie - linia po linii
    lines = content.split('\n')
    current_key = None
    current_value = ""
    in_array = False
    array_depth = 0
    in_object = False
    object_depth = 0
    
    for line in lines:
        line = line.strip()
        if not line or line.startswith('//'):
            continue
        
        # Wykryj klucz: wartość
        if not in_array and not in_object:
            match = re.match(r"(\w+):\s*(.+)", line)
            if match:
                # Zapisz poprzedni klucz
                if current_key and current_value:
                    if current_value.strip().startswith('['):
                        result[current_key] = extract_array(current_value)
                    else:
                        result[current_key] = parse_ts_value(current_value.rstrip(','))
                
                current_key = match.group(1)
                current_value = match.group(2)
                
                # Sprawdź czy to tablica/obiekt wieloliniowy
                if '[' in current_value and ']' not in current_value:
                    in_array = True
                    array_depth = current_value.count('[') - current_value.count(']')
                elif '{' in current_value and '}' not in current_value:
                    in_object = True
                    object_depth = current_value.count('{') - current_value.count('}')
                continue
        
        # Kontynuacja tablicy
        if in_array:
            current_value += '\n' + line
            array_depth += line.count('[') - line.count(']')
            if array_depth <= 0:
                in_array = False
                result[current_key] = extract_array(current_value)
                current_key = None
                current_value = ""
        elif in_object:
            current_value += '\n' + line
            object_depth += line.count('{') - line.count('}')
            if object_depth <= 0:
                in_object = False
                # Dla obiektów zagnieżdżonych - zapisz jako string lub parsuj rekursywnie
                result[current_key] = current_value.rstrip(',')
                current_key = None
                current_value = ""
    
    # Ostatni klucz
    if current_key and current_value:
        if current_value.strip().startswith('['):
            result[current_key] = extract_array(current_value)
        else:
            result[current_key] = parse_ts_value(current_value.rstrip(','))
    
    return result

def extract_all_objects(content: str, export_name: str) -> list:
    """Wyciąga wszystkie obiekty z exportu"""
    # Znajdź sekcję export const NAME = { ... };
    pattern = rf"export const {export_name}.*?=\s*\{{(.*?)\n\}};?"
    match = re.search(pattern, content, re.DOTALL)
    
    if not match:
        return []
    
    section = match.group(1)
    results = []
    
    # Znajdź wszystkie definicje obiektów: 'key': { ... }
    obj_pattern = r"'([^']+)':\s*\{(.*?)\n  \}"
    objects = re.findall(obj_pattern, section, re.DOTALL)
    
    for obj_id, obj_content in objects:
        obj = parse_ts_object(obj_content)
        obj['id'] = obj_id
        results.append(obj)
    
    return results

def convert_file(input_path: str, exports: list, output_name: str):
    """Konwertuje plik TS do JSON"""
    print(f"\n[*] Converting: {os.path.basename(input_path)}")
    
    with open(input_path, 'r', encoding='utf-8') as f:
        content = f.read()
    
    all_records = []
    
    for export_name, record_type in exports:
        records = extract_all_objects(content, export_name)
        for r in records:
            r['_type'] = record_type
            r['_source'] = os.path.basename(input_path).replace('.ts', '')
        all_records.extend(records)
        print(f"    {export_name}: {len(records)} records")
    
    output_path = os.path.join(os.path.dirname(input_path), '..', 'databases', output_name)
    
    with open(output_path, 'w', encoding='utf-8') as f:
        json.dump(all_records, f, ensure_ascii=False, indent=2)
    
    print(f"    Saved: {output_path} ({len(all_records)} total)")
    return len(all_records)

if __name__ == '__main__':
    print("=" * 50)
    print("TS to JSON Converter v2")
    print("=" * 50)
    
    base_path = os.path.dirname(__file__)
    data_path = os.path.join(base_path, '..', 'data')
    
    total = 0
    
    # medicalKnowledgeDB.ts
    total += convert_file(
        os.path.join(data_path, 'medicalKnowledgeDB.ts'),
        [
            ('PATHOGENS', 'pathogen'),
            ('DISEASES', 'disease'),
        ],
        'medical_knowledge_full.json'
    )
    
    # naturalMedicineDB.ts
    total += convert_file(
        os.path.join(data_path, 'naturalMedicineDB.ts'),
        [
            ('ACTIVE_COMPOUNDS', 'compound'),
            ('MEDICINAL_PLANTS', 'plant'),
        ],
        'natural_medicine_full.json'
    )
    
    print("\n" + "=" * 50)
    print(f"TOTAL: {total} records converted")
    print("=" * 50)
