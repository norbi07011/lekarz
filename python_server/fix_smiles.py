"""
SZYBKI SKRYPT - Pobierz SMILES dla wszystkich CID (format TXT)
"""

import requests
import json
import time

# Wczytaj poprzednie wyniki
with open("E:/chemlab-ai-studio/databases/reagents_complete.json", 'r', encoding='utf-8') as f:
    data = json.load(f)

print(f"📊 Wczytano {len(data)} związków")
print("="*60)

fixed = 0
total = len([k for k,v in data.items() if v.get('smiles') == ''])
current = 0

for key, compound in data.items():
    if compound.get('smiles') == '' and compound.get('pubchem_cid'):
        cid = compound['pubchem_cid']
        current += 1
        print(f"  [{current}/{total}] {key}: ", end="", flush=True)
        
        try:
            # Format TXT zamiast JSON
            url = f"https://pubchem.ncbi.nlm.nih.gov/rest/pug/compound/cid/{cid}/property/CanonicalSMILES/TXT"
            response = requests.get(url, timeout=10)
            
            if response.status_code == 200:
                smiles = response.text.strip()
                if smiles:
                    compound['smiles'] = smiles
                    print(f"✅ {smiles[:40]}")
                    fixed += 1
                else:
                    print("❌ pusty")
            else:
                print(f"❌ HTTP {response.status_code}")
        except Exception as e:
            print(f"❌ {e}")
        
        time.sleep(0.15)  # Nie przeciążaj API

print("="*60)
print(f"✅ Naprawiono {fixed}/{total} SMILES")

# Zapisz
with open("E:/chemlab-ai-studio/databases/reagents_complete.json", 'w', encoding='utf-8') as f:
    json.dump(data, f, indent=2, ensure_ascii=False)

# Wygeneruj TypeScript
print("\n📝 Generuję TypeScript...")
with open("E:/chemlab-ai-studio/databases/reagents_typescript.ts", 'w', encoding='utf-8') as f:
    f.write("// AUTO-GENERATED - Pełna baza odczynników\n")
    f.write("// 184 związków z PubChem API\n\n")
    f.write("export const COMPLETE_REAGENTS: Record<string, {\n")
    f.write("  smiles: string;\n")
    f.write("  formula: string;\n")
    f.write("  description: string;\n")
    f.write("  category: string;\n")
    f.write("  molarMass?: number;\n")
    f.write("}> = {\n")
    
    for key, d in data.items():
        smiles_escaped = d.get('smiles', '').replace("\\", "\\\\").replace("'", "\\'")
        desc_escaped = d.get('description', '').replace("\\", "\\\\").replace("'", "\\'")
        f.write(f"  '{key}': {{\n")
        f.write(f"    smiles: '{smiles_escaped}',\n")
        f.write(f"    formula: '{d.get('formula', '')}',\n")
        f.write(f"    description: '{desc_escaped}',\n")
        f.write(f"    category: '{d.get('category', '')}',\n")
        if d.get('molarMass'):
            f.write(f"    molarMass: {d.get('molarMass')},\n")
        f.write(f"  }},\n")
    
    f.write("};\n")

print("📄 TypeScript: E:/chemlab-ai-studio/databases/reagents_typescript.ts")
print("✅ GOTOWE!")
