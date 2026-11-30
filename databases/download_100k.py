"""
Pobieranie dużej bazy związków chemicznych z ChEMBL
"""

import json
import urllib.request
import time

print('📥 Pobieranie 100,000 związków z ChEMBL...')

all_compounds = []
offset = 0
target = 100000
batch = 1000

while len(all_compounds) < target:
    url = f'https://www.ebi.ac.uk/chembl/api/data/molecule.json?limit={batch}&offset={offset}'
    
    try:
        with urllib.request.urlopen(url, timeout=60) as response:
            data = json.loads(response.read().decode())
            molecules = data.get('molecules', [])
            
            if not molecules:
                break
            
            for mol in molecules:
                struct = mol.get('molecule_structures') or {}
                props = mol.get('molecule_properties') or {}
                
                if not struct.get('canonical_smiles'):
                    continue
                
                compound = {
                    'id': f"chembl_{mol.get('molecule_chembl_id')}",
                    'chemblId': mol.get('molecule_chembl_id'),
                    'name': mol.get('pref_name') or mol.get('molecule_chembl_id'),
                    'formula': props.get('full_molformula', ''),
                    'smiles': struct.get('canonical_smiles', ''),
                    'molecularWeight': props.get('full_mwt'),
                    'logP': props.get('alogp'),
                    'tpsa': props.get('psa'),
                    'source': 'chembl'
                }
                all_compounds.append(compound)
            
            print(f'  ✓ Pobrano {len(all_compounds):,}/{target:,}...')
            offset += batch
            time.sleep(0.2)
            
    except Exception as e:
        print(f'  ⚠ Błąd: {e}')
        break

with open('chembl_100k.json', 'w', encoding='utf-8') as f:
    json.dump({'compounds': all_compounds[:target], 'count': len(all_compounds[:target]), 'source': 'ChEMBL'}, f)

print(f'✅ Zapisano {len(all_compounds[:target]):,} związków do chembl_100k.json')
