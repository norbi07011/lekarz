"""
Pobieranie baz danych chemicznych - naprawiony skrypt
"""

import json
import urllib.request
import time
import os

DATABASE_DIR = os.path.dirname(os.path.abspath(__file__))

def download_pubchem_by_name(compounds_list, output_file="pubchem_common.json"):
    """
    Pobiera związki z PubChem po nazwie (bardziej niezawodne)
    """
    print(f"📥 Pobieranie {len(compounds_list)} znanych związków z PubChem...")
    
    results = []
    
    for i, name in enumerate(compounds_list):
        try:
            # URL encode
            encoded_name = urllib.parse.quote(name)
            url = f"https://pubchem.ncbi.nlm.nih.gov/rest/pug/compound/name/{encoded_name}/property/MolecularFormula,MolecularWeight,CanonicalSMILES,IUPACName,XLogP,TPSA,InChI,InChIKey/JSON"
            
            with urllib.request.urlopen(url, timeout=10) as response:
                data = json.loads(response.read().decode())
                if 'PropertyTable' in data:
                    for prop in data['PropertyTable']['Properties']:
                        compound = {
                            'id': f"pubchem_{prop.get('CID')}",
                            'cid': prop.get('CID'),
                            'name': name,
                            'iupacName': prop.get('IUPACName', ''),
                            'formula': prop.get('MolecularFormula', ''),
                            'smiles': prop.get('CanonicalSMILES', ''),
                            'molecularWeight': prop.get('MolecularWeight'),
                            'logP': prop.get('XLogP'),
                            'tpsa': prop.get('TPSA'),
                            'inchi': prop.get('InChI', ''),
                            'inchiKey': prop.get('InChIKey', ''),
                            'source': 'pubchem'
                        }
                        results.append(compound)
                        
            if (i + 1) % 50 == 0:
                print(f"  ✓ Pobrano {i + 1}/{len(compounds_list)}...")
                
            time.sleep(0.2)  # Rate limiting
            
        except Exception as e:
            continue
    
    output_path = os.path.join(DATABASE_DIR, output_file)
    with open(output_path, 'w', encoding='utf-8') as f:
        json.dump({'compounds': results, 'count': len(results), 'source': 'PubChem'}, f, indent=2)
    
    print(f"✅ Zapisano {len(results)} związków z PubChem")
    return results


def download_chembl_all_drugs(output_file="chembl_all_drugs.json"):
    """
    Pobiera WSZYSTKIE zatwierdzone leki z ChEMBL (strona po stronie)
    """
    print("📥 Pobieranie WSZYSTKICH zatwierdzonych leków z ChEMBL...")
    
    all_drugs = []
    offset = 0
    limit = 1000
    
    while True:
        url = f"https://www.ebi.ac.uk/chembl/api/data/molecule.json?max_phase=4&limit={limit}&offset={offset}"
        
        try:
            with urllib.request.urlopen(url, timeout=60) as response:
                data = json.loads(response.read().decode())
                molecules = data.get('molecules', [])
                
                if not molecules:
                    break
                
                for mol in molecules:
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
                    all_drugs.append(drug)
                
                print(f"  ✓ Pobrano {len(all_drugs)} leków...")
                offset += limit
                
                # Sprawdź czy są następne
                if 'page_meta' in data and not data['page_meta'].get('next'):
                    break
                    
                time.sleep(0.5)
                
        except Exception as e:
            print(f"  ⚠ Błąd: {e}")
            break
    
    output_path = os.path.join(DATABASE_DIR, output_file)
    with open(output_path, 'w', encoding='utf-8') as f:
        json.dump({'drugs': all_drugs, 'count': len(all_drugs), 'source': 'ChEMBL'}, f, indent=2)
    
    print(f"✅ Zapisano {len(all_drugs)} zatwierdzonych leków z ChEMBL")
    return all_drugs


def download_chembl_bioactive(limit=10000, output_file="chembl_bioactive.json"):
    """
    Pobiera związki bioaktywne z ChEMBL (nie tylko zatwierdzone leki)
    """
    print(f"📥 Pobieranie {limit} związków bioaktywnych z ChEMBL...")
    
    all_compounds = []
    offset = 0
    batch = 1000
    
    while len(all_compounds) < limit:
        url = f"https://www.ebi.ac.uk/chembl/api/data/molecule.json?limit={batch}&offset={offset}"
        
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
                        'hbd': props.get('hbd'),
                        'hba': props.get('hba'),
                        'rotatableBonds': props.get('rtb'),
                        'aromaticRings': props.get('aromatic_rings'),
                        'maxPhase': mol.get('max_phase'),
                        'source': 'chembl'
                    }
                    all_compounds.append(compound)
                
                print(f"  ✓ Pobrano {len(all_compounds)}/{limit}...")
                offset += batch
                time.sleep(0.3)
                
        except Exception as e:
            print(f"  ⚠ Błąd: {e}")
            break
    
    output_path = os.path.join(DATABASE_DIR, output_file)
    with open(output_path, 'w', encoding='utf-8') as f:
        json.dump({'compounds': all_compounds[:limit], 'count': len(all_compounds[:limit]), 'source': 'ChEMBL'}, f, indent=2)
    
    print(f"✅ Zapisano {len(all_compounds[:limit])} związków bioaktywnych")
    return all_compounds[:limit]


# Lista popularnych związków chemicznych do pobrania z PubChem
COMMON_COMPOUNDS = [
    # Leki popularne
    "aspirin", "ibuprofen", "acetaminophen", "caffeine", "nicotine",
    "morphine", "codeine", "fentanyl", "tramadol", "oxycodone",
    "diazepam", "alprazolam", "lorazepam", "clonazepam", "midazolam",
    "fluoxetine", "sertraline", "paroxetine", "citalopram", "escitalopram",
    "amitriptyline", "nortriptyline", "doxepin", "imipramine", "clomipramine",
    "haloperidol", "risperidone", "olanzapine", "quetiapine", "aripiprazole",
    "lithium carbonate", "valproic acid", "carbamazepine", "lamotrigine", "gabapentin",
    "metformin", "glipizide", "glyburide", "pioglitazone", "sitagliptin",
    "atorvastatin", "simvastatin", "rosuvastatin", "pravastatin", "lovastatin",
    "lisinopril", "enalapril", "ramipril", "captopril", "benazepril",
    "losartan", "valsartan", "irbesartan", "olmesartan", "candesartan",
    "amlodipine", "nifedipine", "diltiazem", "verapamil", "felodipine",
    "metoprolol", "atenolol", "propranolol", "carvedilol", "bisoprolol",
    "furosemide", "hydrochlorothiazide", "spironolactone", "chlorthalidone",
    "warfarin", "heparin", "rivaroxaban", "apixaban", "dabigatran",
    "omeprazole", "pantoprazole", "esomeprazole", "lansoprazole", "rabeprazole",
    "ranitidine", "famotidine", "cimetidine",
    "metoclopramide", "ondansetron", "prochlorperazine", "promethazine",
    "diphenhydramine", "loratadine", "cetirizine", "fexofenadine", "chlorpheniramine",
    "pseudoephedrine", "phenylephrine", "oxymetazoline",
    "albuterol", "salmeterol", "formoterol", "tiotropium", "ipratropium",
    "fluticasone", "budesonide", "beclomethasone", "mometasone",
    "montelukast", "zafirlukast", "zileuton",
    "amoxicillin", "ampicillin", "penicillin", "cephalexin", "cefuroxime",
    "azithromycin", "clarithromycin", "erythromycin", "doxycycline", "tetracycline",
    "ciprofloxacin", "levofloxacin", "moxifloxacin", "norfloxacin",
    "metronidazole", "clindamycin", "vancomycin", "linezolid",
    "fluconazole", "itraconazole", "ketoconazole", "terbinafine", "nystatin",
    "acyclovir", "valacyclovir", "oseltamivir", "remdesivir",
    "prednisone", "prednisolone", "dexamethasone", "hydrocortisone", "methylprednisolone",
    "levothyroxine", "methimazole", "propylthiouracil",
    "sildenafil", "tadalafil", "vardenafil",
    "tamsulosin", "finasteride", "dutasteride",
    "estradiol", "progesterone", "testosterone", "medroxyprogesterone",
    "methotrexate", "cyclophosphamide", "doxorubicin", "paclitaxel", "cisplatin",
    
    # Witaminy i suplementy
    "vitamin a", "vitamin c", "vitamin d", "vitamin e", "vitamin k",
    "thiamine", "riboflavin", "niacin", "pyridoxine", "cobalamin",
    "folic acid", "biotin", "pantothenic acid",
    "calcium", "magnesium", "zinc", "iron", "selenium",
    "omega-3", "coenzyme q10", "melatonin", "glucosamine",
    
    # Związki naturalne
    "curcumin", "resveratrol", "quercetin", "epigallocatechin", "capsaicin",
    "piperine", "gingerol", "allicin", "sulforaphane", "lycopene",
    "beta-carotene", "lutein", "zeaxanthin", "astaxanthin",
    "theobromine", "theophylline", "catechin", "epicatechin",
    "rosmarinic acid", "chlorogenic acid", "ferulic acid", "gallic acid",
    "ursolic acid", "oleanolic acid", "betulinic acid",
    "limonene", "linalool", "pinene", "myrcene", "caryophyllene",
    "menthol", "eucalyptol", "camphor", "thymol", "carvacrol",
    
    # Aminokwasy
    "glycine", "alanine", "valine", "leucine", "isoleucine",
    "proline", "phenylalanine", "tyrosine", "tryptophan", "methionine",
    "cysteine", "serine", "threonine", "asparagine", "glutamine",
    "aspartic acid", "glutamic acid", "lysine", "arginine", "histidine",
    
    # Neuroprzekaźniki
    "dopamine", "serotonin", "norepinephrine", "epinephrine", "acetylcholine",
    "gaba", "glutamate", "glycine", "histamine", "melatonin",
    
    # Hormony
    "insulin", "glucagon", "cortisol", "adrenaline", "thyroxine",
    "oxytocin", "vasopressin", "growth hormone", "prolactin",
    
    # Rozpuszczalniki i chemikalia przemysłowe
    "ethanol", "methanol", "acetone", "benzene", "toluene",
    "chloroform", "dichloromethane", "dimethyl sulfoxide", "acetonitrile",
    "ethyl acetate", "diethyl ether", "tetrahydrofuran", "hexane",
    "formaldehyde", "acetic acid", "formic acid", "hydrochloric acid",
    
    # Substancje toksyczne (do celów edukacyjnych)
    "arsenic", "lead", "mercury", "cadmium", "cyanide",
    "carbon monoxide", "hydrogen sulfide", "ammonia", "chlorine",
    
    # Narkotyki (do celów edukacyjnych/naukowych)
    "thc", "cbd", "cocaine", "heroin", "methamphetamine", "mdma", "lsd", "psilocybin",
]


if __name__ == "__main__":
    import urllib.parse
    
    print("=" * 60)
    print("🧪 CHEMLAB DATABASE DOWNLOADER v2")
    print("=" * 60)
    
    # 1. Pobierz wszystkie zatwierdzone leki z ChEMBL
    print("\n1️⃣ Zatwierdzone leki (ChEMBL)...")
    download_chembl_all_drugs()
    
    # 2. Pobierz związki bioaktywne z ChEMBL
    print("\n2️⃣ Związki bioaktywne (ChEMBL, 10000)...")
    download_chembl_bioactive(limit=10000)
    
    # 3. Pobierz popularne związki z PubChem
    print("\n3️⃣ Popularne związki (PubChem)...")
    download_pubchem_by_name(COMMON_COMPOUNDS)
    
    # Podsumowanie
    print("\n" + "=" * 60)
    print("📊 PODSUMOWANIE:")
    
    total = 0
    for filename in os.listdir(DATABASE_DIR):
        if filename.endswith('.json'):
            filepath = os.path.join(DATABASE_DIR, filename)
            try:
                with open(filepath, 'r', encoding='utf-8') as f:
                    data = json.load(f)
                    count = data.get('count', 0)
                    total += count
                    print(f"   {filename}: {count:,} związków")
            except:
                pass
    
    print(f"\n   RAZEM: {total:,} związków")
    print("=" * 60)
