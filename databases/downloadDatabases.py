"""
Skrypt do pobierania dużych zbiorów danych chemicznych
Źródła:
- PubChem: 116+ milionów związków
- ChEMBL: 2.4 miliona związków, 15k leków
- ZINC: 230 milionów związków (do screeningu)
"""

import json
import urllib.request
import time
import os

DATABASE_DIR = os.path.dirname(os.path.abspath(__file__))

def download_pubchem_compounds(start_cid=1, count=10000, output_file="pubchem_compounds.json"):
    """
    Pobiera związki z PubChem przez REST API
    PubChem ma 116+ milionów związków!
    """
    compounds = []
    batch_size = 100  # PubChem limit
    
    print(f"📥 Pobieranie {count} związków z PubChem (CID {start_cid} - {start_cid + count})...")
    
    for i in range(0, count, batch_size):
        cid_start = start_cid + i
        cid_end = min(cid_start + batch_size - 1, start_cid + count - 1)
        cid_range = f"{cid_start}-{cid_end}"
        
        url = f"https://pubchem.ncbi.nlm.nih.gov/rest/pug/compound/cid/{cid_range}/property/MolecularFormula,MolecularWeight,CanonicalSMILES,IUPACName,XLogP,TPSA,InChI,InChIKey/JSON"
        
        try:
            with urllib.request.urlopen(url, timeout=30) as response:
                data = json.loads(response.read().decode())
                if 'PropertyTable' in data and 'Properties' in data['PropertyTable']:
                    for prop in data['PropertyTable']['Properties']:
                        compound = {
                            'id': f"pubchem_{prop.get('CID')}",
                            'cid': prop.get('CID'),
                            'name': prop.get('IUPACName', f"CID-{prop.get('CID')}"),
                            'formula': prop.get('MolecularFormula', ''),
                            'smiles': prop.get('CanonicalSMILES', ''),
                            'molecularWeight': prop.get('MolecularWeight'),
                            'logP': prop.get('XLogP'),
                            'tpsa': prop.get('TPSA'),
                            'inchi': prop.get('InChI', ''),
                            'inchiKey': prop.get('InChIKey', ''),
                            'source': 'pubchem'
                        }
                        compounds.append(compound)
                    
                    print(f"  ✓ Pobrano CID {cid_start}-{cid_end} ({len(compounds)} łącznie)")
            
            time.sleep(0.2)  # Rate limiting
            
        except Exception as e:
            print(f"  ⚠ Błąd dla CID {cid_range}: {e}")
            continue
    
    # Zapisz do pliku
    output_path = os.path.join(DATABASE_DIR, output_file)
    with open(output_path, 'w', encoding='utf-8') as f:
        json.dump({'compounds': compounds, 'count': len(compounds), 'source': 'PubChem'}, f, indent=2)
    
    print(f"\n✅ Zapisano {len(compounds)} związków do {output_file}")
    return compounds


def download_chembl_drugs(limit=2000, output_file="chembl_drugs.json"):
    """
    Pobiera zatwierdzone leki z ChEMBL
    max_phase=4 = zatwierdzone przez FDA
    """
    print(f"📥 Pobieranie {limit} zatwierdzonych leków z ChEMBL...")
    
    url = f"https://www.ebi.ac.uk/chembl/api/data/molecule.json?max_phase=4&limit={limit}"
    
    try:
        with urllib.request.urlopen(url, timeout=60) as response:
            data = json.loads(response.read().decode())
            
            drugs = []
            for mol in data.get('molecules', []):
                struct = mol.get('molecule_structures') or {}
                props = mol.get('molecule_properties') or {}
                
                drug = {
                    'id': f"chembl_{mol.get('molecule_chembl_id')}",
                    'chemblId': mol.get('molecule_chembl_id'),
                    'name': mol.get('pref_name') or mol.get('molecule_chembl_id'),
                    'formula': props.get('full_molformula', ''),
                    'smiles': struct.get('canonical_smiles', ''),
                    'molecularWeight': props.get('full_mwt'),
                    'logP': props.get('alogp'),
                    'tpsa': props.get('psa'),
                    'inchi': struct.get('standard_inchi', ''),
                    'inchiKey': struct.get('standard_inchi_key', ''),
                    'maxPhase': mol.get('max_phase'),
                    'moleculeType': mol.get('molecule_type'),
                    'source': 'chembl'
                }
                drugs.append(drug)
            
            output_path = os.path.join(DATABASE_DIR, output_file)
            with open(output_path, 'w', encoding='utf-8') as f:
                json.dump({'drugs': drugs, 'count': len(drugs), 'source': 'ChEMBL'}, f, indent=2)
            
            print(f"✅ Zapisano {len(drugs)} leków do {output_file}")
            return drugs
            
    except Exception as e:
        print(f"❌ Błąd pobierania z ChEMBL: {e}")
        return []


def download_natural_products(limit=5000, output_file="natural_products.json"):
    """
    Pobiera produkty naturalne z COCONUT przez ich API
    COCONUT ma 400,000+ związków naturalnych
    """
    print(f"📥 Próba pobierania produktów naturalnych...")
    
    # COCONUT REST API
    url = f"https://coconut.naturalproducts.net/api/search/simple?query=*&limit={limit}"
    
    try:
        req = urllib.request.Request(url, headers={'Accept': 'application/json'})
        with urllib.request.urlopen(req, timeout=60) as response:
            data = json.loads(response.read().decode())
            
            products = []
            for item in data.get('naturalProducts', data.get('content', [])):
                product = {
                    'id': f"coconut_{item.get('coconut_id', item.get('id'))}",
                    'coconutId': item.get('coconut_id', item.get('id')),
                    'name': item.get('name', item.get('iupac_name', '')),
                    'formula': item.get('molecular_formula', ''),
                    'smiles': item.get('smiles', item.get('canonical_smiles', '')),
                    'molecularWeight': item.get('molecular_weight'),
                    'source': 'coconut',
                    'organisms': item.get('organisms', []),
                    'npClassification': item.get('np_classification', '')
                }
                products.append(product)
            
            output_path = os.path.join(DATABASE_DIR, output_file)
            with open(output_path, 'w', encoding='utf-8') as f:
                json.dump({'products': products, 'count': len(products), 'source': 'COCONUT'}, f, indent=2)
            
            print(f"✅ Zapisano {len(products)} produktów naturalnych")
            return products
            
    except Exception as e:
        print(f"⚠ COCONUT API niedostępne: {e}")
        print("  Próbuję alternatywne źródło (NP Atlas)...")
        
        # Alternatywa: Natural Products Atlas API
        try:
            np_url = "https://www.npatlas.org/api/v1/compounds?limit=1000"
            with urllib.request.urlopen(np_url, timeout=30) as response:
                data = json.loads(response.read().decode())
                print(f"✅ Pobrano {len(data)} z Natural Products Atlas")
        except:
            print("  NP Atlas też niedostępny")
        
        return []


def get_database_stats():
    """Statystyki pobranych baz"""
    stats = {}
    
    for filename in ['pubchem_compounds.json', 'chembl_drugs.json', 'natural_products.json']:
        filepath = os.path.join(DATABASE_DIR, filename)
        if os.path.exists(filepath):
            with open(filepath, 'r', encoding='utf-8') as f:
                data = json.load(f)
                stats[filename] = data.get('count', len(data.get('compounds', data.get('drugs', data.get('products', [])))))
    
    return stats


if __name__ == "__main__":
    print("=" * 60)
    print("🧪 CHEMLAB DATABASE DOWNLOADER")
    print("=" * 60)
    
    # Pobierz dane
    print("\n1️⃣ PubChem (10,000 związków)...")
    download_pubchem_compounds(start_cid=1, count=10000)
    
    print("\n2️⃣ ChEMBL (zatwierdzone leki)...")
    download_chembl_drugs(limit=2000)
    
    print("\n3️⃣ Produkty naturalne...")
    download_natural_products(limit=5000)
    
    print("\n" + "=" * 60)
    print("📊 STATYSTYKI BAZY DANYCH:")
    stats = get_database_stats()
    total = 0
    for name, count in stats.items():
        print(f"   {name}: {count:,} związków")
        total += count
    print(f"\n   RAZEM: {total:,} związków")
    print("=" * 60)
