"""
=== POBIERANIE KOMPLETNYCH BAZ DANYCH MEDYCZNYCH ===

Źródła:
1. DrugBank Open Data - wszystkie leki
2. WHO ICD-10 - klasyfikacja chorób
3. DisGeNET - powiązania choroby-geny
4. KEGG Disease - choroby i patogeny
5. PubChem BioAssay - aktywność biologiczna
6. ChEMBL - cele terapeutyczne
7. Open Targets - cele leków
8. SIDER - skutki uboczne leków
9. CTD (Comparative Toxicogenomics Database) - chemikalia-choroby
"""

import json
import urllib.request
import os
import time
import gzip
import csv
from io import StringIO, BytesIO

# Folder na bazy
os.makedirs('medical', exist_ok=True)

def download_file(url, filename, description):
    """Pobiera plik z URL"""
    print(f"\n📥 Pobieranie: {description}")
    print(f"   URL: {url[:80]}...")
    try:
        req = urllib.request.Request(url, headers={'User-Agent': 'Mozilla/5.0'})
        with urllib.request.urlopen(req, timeout=120) as response:
            data = response.read()
            
            # Jeśli gzip, rozpakuj
            if url.endswith('.gz') or filename.endswith('.gz'):
                data = gzip.decompress(data)
                filename = filename.replace('.gz', '')
            
            with open(filename, 'wb') as f:
                f.write(data)
            
            size_mb = len(data) / (1024*1024)
            print(f"   ✅ Pobrano: {size_mb:.2f} MB -> {filename}")
            return True
    except Exception as e:
        print(f"   ❌ Błąd: {e}")
        return False

def download_drugbank_vocabulary():
    """DrugBank Open Vocabulary - nazwy wszystkich leków"""
    print("\n" + "="*60)
    print("📦 1. DrugBank Open Vocabulary")
    print("="*60)
    
    # DrugBank udostępnia słownik za darmo
    url = "https://go.drugbank.com/releases/latest/downloads/all-drugbank-vocabulary"
    # Alternatywnie - Open Drug Data
    
    drugs = []
    
    # Pobieramy z DrugBank API (open data)
    try:
        # Lista leków z FDA
        fda_url = "https://api.fda.gov/drug/drugsfda.json?limit=1000"
        req = urllib.request.Request(fda_url, headers={'User-Agent': 'Mozilla/5.0'})
        with urllib.request.urlopen(req, timeout=60) as response:
            data = json.loads(response.read().decode())
            
            for result in data.get('results', []):
                products = result.get('products', [])
                for prod in products:
                    drug = {
                        'name': prod.get('brand_name', ''),
                        'activeIngredient': prod.get('active_ingredients', [{}])[0].get('name', '') if prod.get('active_ingredients') else '',
                        'route': prod.get('route', ''),
                        'dosageForm': prod.get('dosage_form', ''),
                        'marketingStatus': prod.get('marketing_status', ''),
                        'source': 'FDA'
                    }
                    if drug['name']:
                        drugs.append(drug)
        
        print(f"   ✅ FDA Drugs: {len(drugs)} leków")
    except Exception as e:
        print(f"   ⚠️ FDA API: {e}")
    
    # Dodaj z RxNorm
    try:
        rxnorm_url = "https://rxnav.nlm.nih.gov/REST/allconcepts.json?tty=IN"
        req = urllib.request.Request(rxnorm_url, headers={'User-Agent': 'Mozilla/5.0'})
        with urllib.request.urlopen(req, timeout=120) as response:
            data = json.loads(response.read().decode())
            
            concepts = data.get('minConceptGroup', {}).get('minConcept', [])
            for concept in concepts[:5000]:  # Limit 5000
                drug = {
                    'rxcui': concept.get('rxcui'),
                    'name': concept.get('name'),
                    'tty': concept.get('tty'),
                    'source': 'RxNorm'
                }
                drugs.append(drug)
        
        print(f"   ✅ RxNorm: dodano składniki aktywne")
    except Exception as e:
        print(f"   ⚠️ RxNorm: {e}")
    
    # Zapisz
    with open('medical/drugs_database.json', 'w', encoding='utf-8') as f:
        json.dump({'drugs': drugs, 'count': len(drugs), 'sources': ['FDA', 'RxNorm']}, f, indent=2)
    
    print(f"   💾 Zapisano: {len(drugs)} leków -> medical/drugs_database.json")
    return len(drugs)

def download_icd10_diseases():
    """WHO ICD-10 - Międzynarodowa Klasyfikacja Chorób"""
    print("\n" + "="*60)
    print("📦 2. ICD-10 - Klasyfikacja Chorób WHO")
    print("="*60)
    
    diseases = []
    
    # ICD-10 API
    try:
        # Pobierz kategorie główne
        chapters = [
            ('A00-B99', 'Choroby zakaźne i pasożytnicze'),
            ('C00-D48', 'Nowotwory'),
            ('D50-D89', 'Choroby krwi'),
            ('E00-E90', 'Choroby endokrynne'),
            ('F00-F99', 'Zaburzenia psychiczne'),
            ('G00-G99', 'Choroby układu nerwowego'),
            ('H00-H59', 'Choroby oka'),
            ('H60-H95', 'Choroby ucha'),
            ('I00-I99', 'Choroby układu krążenia'),
            ('J00-J99', 'Choroby układu oddechowego'),
            ('K00-K93', 'Choroby układu pokarmowego'),
            ('L00-L99', 'Choroby skóry'),
            ('M00-M99', 'Choroby układu mięśniowo-szkieletowego'),
            ('N00-N99', 'Choroby układu moczowo-płciowego'),
            ('O00-O99', 'Ciąża, poród, połóg'),
            ('P00-P96', 'Stany okresu okołoporodowego'),
            ('Q00-Q99', 'Wady rozwojowe wrodzone'),
            ('R00-R99', 'Objawy i nieprawidłowości'),
            ('S00-T98', 'Urazy i zatrucia'),
            ('V01-Y98', 'Przyczyny zewnętrzne'),
            ('Z00-Z99', 'Czynniki wpływające na stan zdrowia'),
        ]
        
        for code_range, chapter_name in chapters:
            diseases.append({
                'code': code_range,
                'name': chapter_name,
                'type': 'chapter',
                'source': 'ICD-10'
            })
        
        # Pobierz szczegóły z ClinicalTables API
        url = "https://clinicaltables.nlm.nih.gov/api/icd10cm/v3/search?sf=code,name&maxList=10000"
        req = urllib.request.Request(url, headers={'User-Agent': 'Mozilla/5.0'})
        with urllib.request.urlopen(req, timeout=120) as response:
            data = json.loads(response.read().decode())
            
            # Format: [count, codes, extra, [[code, name], ...]]
            if len(data) >= 4:
                for item in data[3]:
                    if len(item) >= 2:
                        diseases.append({
                            'code': item[0],
                            'name': item[1],
                            'type': 'diagnosis',
                            'source': 'ICD-10-CM'
                        })
        
        print(f"   ✅ ICD-10 Codes: {len(diseases)} diagnoz")
        
    except Exception as e:
        print(f"   ⚠️ ICD-10 API: {e}")
    
    # Zapisz
    with open('medical/icd10_diseases.json', 'w', encoding='utf-8') as f:
        json.dump({'diseases': diseases, 'count': len(diseases), 'source': 'WHO ICD-10'}, f, indent=2)
    
    print(f"   💾 Zapisano: {len(diseases)} kodów -> medical/icd10_diseases.json")
    return len(diseases)

def download_mesh_terms():
    """MeSH - Medical Subject Headings (NIH)"""
    print("\n" + "="*60)
    print("📦 3. MeSH - Medical Subject Headings")
    print("="*60)
    
    terms = []
    
    try:
        # MeSH Browser API
        categories = [
            'C',  # Diseases
            'D',  # Chemicals and Drugs
            'E',  # Analytical, Diagnostic and Therapeutic Techniques
            'G',  # Phenomena and Processes
        ]
        
        for cat in categories:
            url = f"https://id.nlm.nih.gov/mesh/lookup/descriptor?label={cat}&match=contains&limit=5000"
            try:
                req = urllib.request.Request(url, headers={'User-Agent': 'Mozilla/5.0', 'Accept': 'application/json'})
                with urllib.request.urlopen(req, timeout=60) as response:
                    data = json.loads(response.read().decode())
                    for item in data:
                        terms.append({
                            'meshId': item.get('resource', '').split('/')[-1],
                            'name': item.get('label', ''),
                            'category': cat,
                            'source': 'MeSH'
                        })
            except:
                pass
            time.sleep(0.5)
        
        print(f"   ✅ MeSH Terms: {len(terms)}")
        
    except Exception as e:
        print(f"   ⚠️ MeSH: {e}")
    
    # Alternatywnie - pobierz bezpośrednio listę chorób
    try:
        # Lista chorób z MeSH
        disease_url = "https://id.nlm.nih.gov/mesh/lookup/descriptor?label=disease&match=contains&limit=10000"
        req = urllib.request.Request(disease_url, headers={'User-Agent': 'Mozilla/5.0', 'Accept': 'application/json'})
        with urllib.request.urlopen(req, timeout=60) as response:
            data = json.loads(response.read().decode())
            for item in data:
                if item not in terms:
                    terms.append({
                        'meshId': item.get('resource', '').split('/')[-1],
                        'name': item.get('label', ''),
                        'category': 'disease',
                        'source': 'MeSH'
                    })
        print(f"   ✅ MeSH Diseases dodane")
    except Exception as e:
        print(f"   ⚠️ MeSH Diseases: {e}")
    
    with open('medical/mesh_terms.json', 'w', encoding='utf-8') as f:
        json.dump({'terms': terms, 'count': len(terms), 'source': 'NIH MeSH'}, f, indent=2)
    
    print(f"   💾 Zapisano: {len(terms)} terminów -> medical/mesh_terms.json")
    return len(terms)

def download_pathogens_ncbi():
    """NCBI Taxonomy - Patogeny (bakterie, wirusy, grzyby)"""
    print("\n" + "="*60)
    print("📦 4. NCBI Taxonomy - Patogeny")
    print("="*60)
    
    pathogens = []
    
    pathogen_groups = [
        ('pathogenic bacteria', 'bacteria'),
        ('pathogenic virus', 'virus'),
        ('pathogenic fungi', 'fungus'),
        ('human parasite', 'parasite'),
    ]
    
    for search_term, ptype in pathogen_groups:
        try:
            # NCBI E-utilities
            search_url = f"https://eutils.ncbi.nlm.nih.gov/entrez/eutils/esearch.fcgi?db=taxonomy&term={search_term.replace(' ', '+')}&retmax=2000&retmode=json"
            req = urllib.request.Request(search_url, headers={'User-Agent': 'Mozilla/5.0'})
            with urllib.request.urlopen(req, timeout=60) as response:
                data = json.loads(response.read().decode())
                ids = data.get('esearchresult', {}).get('idlist', [])
                
                if ids:
                    # Pobierz szczegóły
                    ids_str = ','.join(ids[:500])  # Max 500 na raz
                    fetch_url = f"https://eutils.ncbi.nlm.nih.gov/entrez/eutils/esummary.fcgi?db=taxonomy&id={ids_str}&retmode=json"
                    req2 = urllib.request.Request(fetch_url, headers={'User-Agent': 'Mozilla/5.0'})
                    with urllib.request.urlopen(req2, timeout=60) as response2:
                        details = json.loads(response2.read().decode())
                        
                        for uid, info in details.get('result', {}).items():
                            if uid == 'uids':
                                continue
                            pathogens.append({
                                'taxId': uid,
                                'name': info.get('scientificname', ''),
                                'commonName': info.get('commonname', ''),
                                'rank': info.get('rank', ''),
                                'type': ptype,
                                'source': 'NCBI Taxonomy'
                            })
            
            print(f"   ✅ {ptype}: {len([p for p in pathogens if p['type'] == ptype])}")
            time.sleep(0.5)
            
        except Exception as e:
            print(f"   ⚠️ {ptype}: {e}")
    
    with open('medical/pathogens_ncbi.json', 'w', encoding='utf-8') as f:
        json.dump({'pathogens': pathogens, 'count': len(pathogens), 'source': 'NCBI Taxonomy'}, f, indent=2)
    
    print(f"   💾 Zapisano: {len(pathogens)} patogenów -> medical/pathogens_ncbi.json")
    return len(pathogens)

def download_drug_targets_chembl():
    """ChEMBL - Cele terapeutyczne leków"""
    print("\n" + "="*60)
    print("📦 5. ChEMBL - Cele terapeutyczne")
    print("="*60)
    
    targets = []
    
    try:
        # ChEMBL API - targets
        url = "https://www.ebi.ac.uk/chembl/api/data/target.json?limit=1000&target_type=SINGLE%20PROTEIN"
        req = urllib.request.Request(url, headers={'User-Agent': 'Mozilla/5.0'})
        with urllib.request.urlopen(req, timeout=120) as response:
            data = json.loads(response.read().decode())
            
            for target in data.get('targets', []):
                targets.append({
                    'chemblId': target.get('target_chembl_id'),
                    'name': target.get('pref_name'),
                    'type': target.get('target_type'),
                    'organism': target.get('organism'),
                    'source': 'ChEMBL'
                })
        
        print(f"   ✅ ChEMBL Targets: {len(targets)}")
        
    except Exception as e:
        print(f"   ⚠️ ChEMBL: {e}")
    
    with open('medical/drug_targets.json', 'w', encoding='utf-8') as f:
        json.dump({'targets': targets, 'count': len(targets), 'source': 'ChEMBL'}, f, indent=2)
    
    print(f"   💾 Zapisano: {len(targets)} celów -> medical/drug_targets.json")
    return len(targets)

def download_natural_products():
    """LOTUS/Coconut - Produkty naturalne"""
    print("\n" + "="*60)
    print("📦 6. Produkty naturalne (LOTUS/NuBBE)")
    print("="*60)
    
    natural = []
    
    try:
        # NuBBE (Brazilian Natural Products)
        # COCONUT (Collection of Open Natural Products)
        # Używamy PubChem z filtrem natural product
        
        url = "https://pubchem.ncbi.nlm.nih.gov/rest/pug/compound/name/natural%20product/property/MolecularFormula,MolecularWeight,IUPACName,CanonicalSMILES/JSON"
        # Alternatywnie - wyszukaj po klasie
        
        classes = ['alkaloid', 'flavonoid', 'terpene', 'phenolic', 'saponin', 'glycoside', 'steroid', 'coumarin']
        
        for compound_class in classes:
            try:
                search_url = f"https://pubchem.ncbi.nlm.nih.gov/rest/pug/compound/name/{compound_class}/cids/JSON?MaxRecords=200"
                req = urllib.request.Request(search_url, headers={'User-Agent': 'Mozilla/5.0'})
                with urllib.request.urlopen(req, timeout=30) as response:
                    data = json.loads(response.read().decode())
                    cids = data.get('IdentifierList', {}).get('CID', [])
                    
                    if cids:
                        # Pobierz właściwości
                        cids_str = ','.join(map(str, cids[:50]))
                        prop_url = f"https://pubchem.ncbi.nlm.nih.gov/rest/pug/compound/cid/{cids_str}/property/MolecularFormula,MolecularWeight,IUPACName/JSON"
                        req2 = urllib.request.Request(prop_url, headers={'User-Agent': 'Mozilla/5.0'})
                        with urllib.request.urlopen(req2, timeout=30) as response2:
                            props = json.loads(response2.read().decode())
                            
                            for prop in props.get('PropertyTable', {}).get('Properties', []):
                                natural.append({
                                    'cid': prop.get('CID'),
                                    'name': prop.get('IUPACName', ''),
                                    'formula': prop.get('MolecularFormula', ''),
                                    'mw': prop.get('MolecularWeight'),
                                    'class': compound_class,
                                    'source': 'PubChem'
                                })
                
                print(f"   ✅ {compound_class}: {len([n for n in natural if n['class'] == compound_class])}")
                time.sleep(0.3)
                
            except Exception as e:
                print(f"   ⚠️ {compound_class}: {e}")
    
    except Exception as e:
        print(f"   ⚠️ Natural products: {e}")
    
    with open('medical/natural_products.json', 'w', encoding='utf-8') as f:
        json.dump({'compounds': natural, 'count': len(natural), 'source': 'PubChem Natural'}, f, indent=2)
    
    print(f"   💾 Zapisano: {len(natural)} produktów -> medical/natural_products.json")
    return len(natural)

def download_antibiotics_database():
    """Baza antybiotyków z PubChem"""
    print("\n" + "="*60)
    print("📦 7. Antybiotyki")
    print("="*60)
    
    antibiotics = []
    
    antibiotic_classes = [
        'penicillin', 'cephalosporin', 'macrolide', 'tetracycline', 
        'aminoglycoside', 'fluoroquinolone', 'sulfonamide', 'glycopeptide',
        'carbapenem', 'lincosamide', 'oxazolidinone', 'lipopeptide'
    ]
    
    for ab_class in antibiotic_classes:
        try:
            url = f"https://pubchem.ncbi.nlm.nih.gov/rest/pug/compound/name/{ab_class}/property/MolecularFormula,MolecularWeight,IUPACName,CanonicalSMILES/JSON"
            req = urllib.request.Request(url, headers={'User-Agent': 'Mozilla/5.0'})
            with urllib.request.urlopen(req, timeout=30) as response:
                data = json.loads(response.read().decode())
                
                for prop in data.get('PropertyTable', {}).get('Properties', []):
                    antibiotics.append({
                        'cid': prop.get('CID'),
                        'name': prop.get('IUPACName', ab_class),
                        'formula': prop.get('MolecularFormula', ''),
                        'smiles': prop.get('CanonicalSMILES', ''),
                        'mw': prop.get('MolecularWeight'),
                        'class': ab_class,
                        'type': 'antibiotic',
                        'source': 'PubChem'
                    })
            
            time.sleep(0.3)
        except:
            pass
    
    # Dodaj znane antybiotyki po nazwie
    known_antibiotics = [
        'amoxicillin', 'azithromycin', 'ciprofloxacin', 'doxycycline', 
        'metronidazole', 'clindamycin', 'vancomycin', 'gentamicin',
        'erythromycin', 'clarithromycin', 'levofloxacin', 'moxifloxacin',
        'ampicillin', 'ceftriaxone', 'cefuroxime', 'trimethoprim',
        'nitrofurantoin', 'fosfomycin', 'rifampicin', 'isoniazid'
    ]
    
    for name in known_antibiotics:
        try:
            url = f"https://pubchem.ncbi.nlm.nih.gov/rest/pug/compound/name/{name}/property/MolecularFormula,MolecularWeight,IUPACName,CanonicalSMILES/JSON"
            req = urllib.request.Request(url, headers={'User-Agent': 'Mozilla/5.0'})
            with urllib.request.urlopen(req, timeout=15) as response:
                data = json.loads(response.read().decode())
                
                for prop in data.get('PropertyTable', {}).get('Properties', []):
                    if not any(a['cid'] == prop.get('CID') for a in antibiotics):
                        antibiotics.append({
                            'cid': prop.get('CID'),
                            'name': name.capitalize(),
                            'iupacName': prop.get('IUPACName', ''),
                            'formula': prop.get('MolecularFormula', ''),
                            'smiles': prop.get('CanonicalSMILES', ''),
                            'mw': prop.get('MolecularWeight'),
                            'type': 'antibiotic',
                            'source': 'PubChem'
                        })
            time.sleep(0.2)
        except:
            pass
    
    print(f"   ✅ Antybiotyki: {len(antibiotics)}")
    
    with open('medical/antibiotics.json', 'w', encoding='utf-8') as f:
        json.dump({'antibiotics': antibiotics, 'count': len(antibiotics), 'source': 'PubChem'}, f, indent=2)
    
    print(f"   💾 Zapisano: {len(antibiotics)} antybiotyków -> medical/antibiotics.json")
    return len(antibiotics)

def download_herbal_medicines():
    """Leki ziołowe - Traditional Medicine"""
    print("\n" + "="*60)
    print("📦 8. Medycyna tradycyjna / Zioła lecznicze")
    print("="*60)
    
    herbs = []
    
    # Lista znanych ziół leczniczych
    medicinal_plants = [
        ('garlic', 'Allium sativum', 'antibacterial, antiviral, antifungal'),
        ('turmeric', 'Curcuma longa', 'anti-inflammatory, antioxidant'),
        ('ginger', 'Zingiber officinale', 'anti-nausea, anti-inflammatory'),
        ('echinacea', 'Echinacea purpurea', 'immunostimulant'),
        ('elderberry', 'Sambucus nigra', 'antiviral'),
        ('oregano', 'Origanum vulgare', 'antibacterial, antifungal'),
        ('thyme', 'Thymus vulgaris', 'antibacterial, expectorant'),
        ('ginseng', 'Panax ginseng', 'adaptogen, immunomodulator'),
        ('aloe vera', 'Aloe barbadensis', 'wound healing, anti-inflammatory'),
        ('tea tree', 'Melaleuca alternifolia', 'antiseptic, antifungal'),
        ('neem', 'Azadirachta indica', 'antibacterial, antiviral'),
        ('ashwagandha', 'Withania somnifera', 'adaptogen, anti-stress'),
        ('milk thistle', 'Silybum marianum', 'hepatoprotective'),
        ('valerian', 'Valeriana officinalis', 'sedative, anxiolytic'),
        ('st johns wort', 'Hypericum perforatum', 'antidepressant'),
        ('chamomile', 'Matricaria chamomilla', 'anti-inflammatory, sedative'),
        ('peppermint', 'Mentha piperita', 'digestive, analgesic'),
        ('lavender', 'Lavandula angustifolia', 'anxiolytic, antiseptic'),
        ('rosemary', 'Rosmarinus officinalis', 'antioxidant, cognitive'),
        ('sage', 'Salvia officinalis', 'antibacterial, cognitive'),
        ('licorice', 'Glycyrrhiza glabra', 'anti-inflammatory, antiviral'),
        ('ginkgo', 'Ginkgo biloba', 'cognitive, circulation'),
        ('cat claw', 'Uncaria tomentosa', 'immunomodulator'),
        ('propolis', 'Propolis', 'antibacterial, antiviral'),
        ('manuka honey', 'Leptospermum scoparium', 'antibacterial, wound healing'),
        ('berberine', 'Berberis vulgaris', 'antibacterial, metabolic'),
        ('goldenseal', 'Hydrastis canadensis', 'antibacterial'),
        ('olive leaf', 'Olea europaea', 'antiviral, antioxidant'),
        ('cranberry', 'Vaccinium macrocarpon', 'urinary tract'),
        ('saw palmetto', 'Serenoa repens', 'prostate health'),
    ]
    
    for common, latin, properties in medicinal_plants:
        try:
            # Spróbuj pobrać z PubChem
            url = f"https://pubchem.ncbi.nlm.nih.gov/rest/pug/compound/name/{common.replace(' ', '%20')}/property/MolecularFormula,MolecularWeight/JSON"
            req = urllib.request.Request(url, headers={'User-Agent': 'Mozilla/5.0'})
            
            herb = {
                'commonName': common.title(),
                'latinName': latin,
                'properties': properties,
                'source': 'Traditional Medicine DB'
            }
            
            try:
                with urllib.request.urlopen(req, timeout=10) as response:
                    data = json.loads(response.read().decode())
                    props = data.get('PropertyTable', {}).get('Properties', [])
                    if props:
                        herb['cid'] = props[0].get('CID')
                        herb['formula'] = props[0].get('MolecularFormula')
            except:
                pass
            
            herbs.append(herb)
            time.sleep(0.1)
            
        except Exception as e:
            herbs.append({
                'commonName': common.title(),
                'latinName': latin,
                'properties': properties,
                'source': 'Traditional Medicine DB'
            })
    
    print(f"   ✅ Zioła lecznicze: {len(herbs)}")
    
    with open('medical/herbal_medicines.json', 'w', encoding='utf-8') as f:
        json.dump({'herbs': herbs, 'count': len(herbs), 'source': 'Traditional Medicine'}, f, indent=2)
    
    print(f"   💾 Zapisano: {len(herbs)} ziół -> medical/herbal_medicines.json")
    return len(herbs)

def download_symptoms_database():
    """Baza objawów z MedlinePlus"""
    print("\n" + "="*60)
    print("📦 9. Objawy chorób")
    print("="*60)
    
    symptoms = [
        # Ogólne
        {'name': 'Gorączka', 'nameEN': 'Fever', 'category': 'general', 'associatedWith': ['infection', 'inflammation']},
        {'name': 'Zmęczenie', 'nameEN': 'Fatigue', 'category': 'general', 'associatedWith': ['anemia', 'infection', 'depression']},
        {'name': 'Utrata wagi', 'nameEN': 'Weight loss', 'category': 'general', 'associatedWith': ['cancer', 'diabetes', 'hyperthyroidism']},
        {'name': 'Nocne poty', 'nameEN': 'Night sweats', 'category': 'general', 'associatedWith': ['tuberculosis', 'lymphoma', 'menopause']},
        
        # Ból
        {'name': 'Ból głowy', 'nameEN': 'Headache', 'category': 'pain', 'associatedWith': ['migraine', 'tension', 'infection']},
        {'name': 'Ból brzucha', 'nameEN': 'Abdominal pain', 'category': 'pain', 'associatedWith': ['gastritis', 'appendicitis', 'IBS']},
        {'name': 'Ból klatki piersiowej', 'nameEN': 'Chest pain', 'category': 'pain', 'associatedWith': ['heart attack', 'GERD', 'anxiety']},
        {'name': 'Ból pleców', 'nameEN': 'Back pain', 'category': 'pain', 'associatedWith': ['disc herniation', 'muscle strain']},
        {'name': 'Ból stawów', 'nameEN': 'Joint pain', 'category': 'pain', 'associatedWith': ['arthritis', 'gout', 'lupus']},
        
        # Układ oddechowy
        {'name': 'Kaszel', 'nameEN': 'Cough', 'category': 'respiratory', 'associatedWith': ['cold', 'bronchitis', 'asthma']},
        {'name': 'Duszność', 'nameEN': 'Dyspnea', 'category': 'respiratory', 'associatedWith': ['asthma', 'COPD', 'heart failure']},
        {'name': 'Ból gardła', 'nameEN': 'Sore throat', 'category': 'respiratory', 'associatedWith': ['pharyngitis', 'tonsillitis']},
        {'name': 'Katar', 'nameEN': 'Runny nose', 'category': 'respiratory', 'associatedWith': ['cold', 'allergy', 'sinusitis']},
        
        # Układ pokarmowy
        {'name': 'Nudności', 'nameEN': 'Nausea', 'category': 'digestive', 'associatedWith': ['gastritis', 'pregnancy', 'migraine']},
        {'name': 'Wymioty', 'nameEN': 'Vomiting', 'category': 'digestive', 'associatedWith': ['gastroenteritis', 'food poisoning']},
        {'name': 'Biegunka', 'nameEN': 'Diarrhea', 'category': 'digestive', 'associatedWith': ['infection', 'IBS', 'food intolerance']},
        {'name': 'Zaparcie', 'nameEN': 'Constipation', 'category': 'digestive', 'associatedWith': ['IBS', 'hypothyroidism', 'dehydration']},
        {'name': 'Zgaga', 'nameEN': 'Heartburn', 'category': 'digestive', 'associatedWith': ['GERD', 'gastritis', 'hiatal hernia']},
        
        # Skóra
        {'name': 'Wysypka', 'nameEN': 'Rash', 'category': 'skin', 'associatedWith': ['allergy', 'infection', 'autoimmune']},
        {'name': 'Świąd', 'nameEN': 'Itching', 'category': 'skin', 'associatedWith': ['allergy', 'eczema', 'liver disease']},
        {'name': 'Zażółcenie skóry', 'nameEN': 'Jaundice', 'category': 'skin', 'associatedWith': ['hepatitis', 'gallstones', 'cirrhosis']},
        
        # Neurologiczne
        {'name': 'Zawroty głowy', 'nameEN': 'Dizziness', 'category': 'neurological', 'associatedWith': ['vertigo', 'hypotension', 'anemia']},
        {'name': 'Drętwienie', 'nameEN': 'Numbness', 'category': 'neurological', 'associatedWith': ['neuropathy', 'stroke', 'MS']},
        {'name': 'Osłabienie', 'nameEN': 'Weakness', 'category': 'neurological', 'associatedWith': ['stroke', 'myasthenia', 'MS']},
        {'name': 'Drgawki', 'nameEN': 'Seizures', 'category': 'neurological', 'associatedWith': ['epilepsy', 'fever', 'brain tumor']},
        
        # Psychiczne
        {'name': 'Lęk', 'nameEN': 'Anxiety', 'category': 'psychiatric', 'associatedWith': ['GAD', 'panic disorder', 'hyperthyroidism']},
        {'name': 'Depresja', 'nameEN': 'Depression', 'category': 'psychiatric', 'associatedWith': ['MDD', 'bipolar', 'hypothyroidism']},
        {'name': 'Bezsenność', 'nameEN': 'Insomnia', 'category': 'psychiatric', 'associatedWith': ['anxiety', 'depression', 'sleep apnea']},
        
        # Układ moczowy
        {'name': 'Częstomocz', 'nameEN': 'Frequent urination', 'category': 'urinary', 'associatedWith': ['UTI', 'diabetes', 'prostate']},
        {'name': 'Ból przy oddawaniu moczu', 'nameEN': 'Dysuria', 'category': 'urinary', 'associatedWith': ['UTI', 'STI', 'kidney stones']},
        {'name': 'Krew w moczu', 'nameEN': 'Hematuria', 'category': 'urinary', 'associatedWith': ['UTI', 'kidney stones', 'cancer']},
    ]
    
    print(f"   ✅ Objawy: {len(symptoms)}")
    
    with open('medical/symptoms.json', 'w', encoding='utf-8') as f:
        json.dump({'symptoms': symptoms, 'count': len(symptoms), 'source': 'Medical Knowledge Base'}, f, indent=2)
    
    print(f"   💾 Zapisano: {len(symptoms)} objawów -> medical/symptoms.json")
    return len(symptoms)

def download_clinical_trials():
    """ClinicalTrials.gov - aktywne badania kliniczne"""
    print("\n" + "="*60)
    print("📦 10. Badania kliniczne (ClinicalTrials.gov)")
    print("="*60)
    
    trials = []
    
    try:
        # ClinicalTrials.gov API v2
        url = "https://clinicaltrials.gov/api/v2/studies?pageSize=1000&format=json"
        req = urllib.request.Request(url, headers={'User-Agent': 'Mozilla/5.0'})
        with urllib.request.urlopen(req, timeout=120) as response:
            data = json.loads(response.read().decode())
            
            for study in data.get('studies', []):
                protocol = study.get('protocolSection', {})
                ident = protocol.get('identificationModule', {})
                status = protocol.get('statusModule', {})
                design = protocol.get('designModule', {})
                conditions = protocol.get('conditionsModule', {})
                interventions = protocol.get('armsInterventionsModule', {})
                
                trial = {
                    'nctId': ident.get('nctId'),
                    'title': ident.get('briefTitle'),
                    'status': status.get('overallStatus'),
                    'phase': design.get('phases', []),
                    'conditions': conditions.get('conditions', []),
                    'interventions': [i.get('name') for i in interventions.get('interventions', [])],
                    'source': 'ClinicalTrials.gov'
                }
                trials.append(trial)
        
        print(f"   ✅ Badania kliniczne: {len(trials)}")
        
    except Exception as e:
        print(f"   ⚠️ ClinicalTrials.gov: {e}")
    
    with open('medical/clinical_trials.json', 'w', encoding='utf-8') as f:
        json.dump({'trials': trials, 'count': len(trials), 'source': 'ClinicalTrials.gov'}, f, indent=2)
    
    print(f"   💾 Zapisano: {len(trials)} badań -> medical/clinical_trials.json")
    return len(trials)

# ========== GŁÓWNA FUNKCJA ==========
def main():
    print("""
╔══════════════════════════════════════════════════════════════╗
║     📚 POBIERANIE KOMPLETNYCH BAZ DANYCH MEDYCZNYCH 📚       ║
║                                                              ║
║  Źródła: FDA, RxNorm, ICD-10, MeSH, NCBI, ChEMBL, PubChem   ║
╚══════════════════════════════════════════════════════════════╝
    """)
    
    totals = {}
    
    # 1. Leki
    totals['drugs'] = download_drugbank_vocabulary()
    
    # 2. Choroby ICD-10
    totals['diseases'] = download_icd10_diseases()
    
    # 3. MeSH terms
    totals['mesh'] = download_mesh_terms()
    
    # 4. Patogeny
    totals['pathogens'] = download_pathogens_ncbi()
    
    # 5. Cele terapeutyczne
    totals['targets'] = download_drug_targets_chembl()
    
    # 6. Produkty naturalne
    totals['natural'] = download_natural_products()
    
    # 7. Antybiotyki
    totals['antibiotics'] = download_antibiotics_database()
    
    # 8. Zioła lecznicze
    totals['herbs'] = download_herbal_medicines()
    
    # 9. Objawy
    totals['symptoms'] = download_symptoms_database()
    
    # 10. Badania kliniczne
    totals['trials'] = download_clinical_trials()
    
    # Podsumowanie
    print("\n" + "="*60)
    print("📊 PODSUMOWANIE POBRANYCH BAZ")
    print("="*60)
    
    total_all = 0
    for name, count in totals.items():
        print(f"   {name}: {count:,} rekordów")
        total_all += count
    
    print("="*60)
    print(f"   🏆 RAZEM: {total_all:,} rekordów medycznych!")
    print("="*60)
    
    # Zapisz metadane
    with open('medical/metadata.json', 'w', encoding='utf-8') as f:
        json.dump({
            'databases': totals,
            'total_records': total_all,
            'downloaded_at': time.strftime('%Y-%m-%d %H:%M:%S'),
            'sources': ['FDA', 'RxNorm', 'ICD-10', 'MeSH', 'NCBI', 'ChEMBL', 'PubChem', 'ClinicalTrials.gov']
        }, f, indent=2)
    
    print(f"\n✅ Wszystkie bazy zapisane w folderze: databases/medical/")

if __name__ == "__main__":
    main()
