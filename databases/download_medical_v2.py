"""
=== POBIERANIE WIELKICH BAZ DANYCH MEDYCZNYCH ===
Bezpośrednie pliki danych (nie API)
"""

import json
import urllib.request
import os
import time
import gzip
import csv
from io import StringIO

os.makedirs('medical', exist_ok=True)

print("""
╔══════════════════════════════════════════════════════════════╗
║     🏥 WIELKIE BAZY DANYCH MEDYCZNYCH - POBIERANIE 🏥        ║
╚══════════════════════════════════════════════════════════════╝
""")

# ============================================================
# 1. OPEN FDA - WSZYSTKIE LEKI (duża baza)
# ============================================================
print("\n📦 1. OpenFDA - Pełna baza leków...")

drugs_all = []
try:
    # Pobierz w paczkach
    for skip in range(0, 10000, 1000):
        url = f"https://api.fda.gov/drug/drugsfda.json?limit=1000&skip={skip}"
        req = urllib.request.Request(url, headers={'User-Agent': 'Mozilla/5.0'})
        with urllib.request.urlopen(req, timeout=60) as response:
            data = json.loads(response.read().decode())
            results = data.get('results', [])
            if not results:
                break
            
            for result in results:
                for prod in result.get('products', []):
                    drug = {
                        'applicationNumber': result.get('application_number'),
                        'brandName': prod.get('brand_name'),
                        'genericName': result.get('openfda', {}).get('generic_name', [''])[0] if result.get('openfda') else '',
                        'activeIngredients': [ai.get('name') for ai in prod.get('active_ingredients', [])],
                        'route': prod.get('route'),
                        'dosageForm': prod.get('dosage_form'),
                        'marketingStatus': prod.get('marketing_status'),
                        'manufacturerName': result.get('openfda', {}).get('manufacturer_name', [''])[0] if result.get('openfda') else '',
                        'substanceName': result.get('openfda', {}).get('substance_name', []) if result.get('openfda') else [],
                        'pharmClass': result.get('openfda', {}).get('pharm_class_epc', []) if result.get('openfda') else [],
                    }
                    drugs_all.append(drug)
        
        print(f"   Pobrano {len(drugs_all):,} leków...")
        time.sleep(0.3)
        
except Exception as e:
    print(f"   Błąd: {e}")

with open('medical/fda_drugs_full.json', 'w', encoding='utf-8') as f:
    json.dump({'drugs': drugs_all, 'count': len(drugs_all), 'source': 'OpenFDA'}, f)
print(f"   ✅ Zapisano: {len(drugs_all):,} leków")

# ============================================================
# 2. RXNORM - WSZYSTKIE SKŁADNIKI AKTYWNE
# ============================================================
print("\n📦 2. RxNorm - Składniki aktywne i leki...")

rxnorm = []
try:
    # Ingredients (IN)
    url = "https://rxnav.nlm.nih.gov/REST/allconcepts.json?tty=IN"
    req = urllib.request.Request(url, headers={'User-Agent': 'Mozilla/5.0'})
    with urllib.request.urlopen(req, timeout=120) as response:
        data = json.loads(response.read().decode())
        for concept in data.get('minConceptGroup', {}).get('minConcept', []):
            rxnorm.append({
                'rxcui': concept.get('rxcui'),
                'name': concept.get('name'),
                'type': 'ingredient'
            })
    print(f"   Składniki: {len(rxnorm):,}")
    
    # Branded Drugs (BN)
    url = "https://rxnav.nlm.nih.gov/REST/allconcepts.json?tty=BN"
    req = urllib.request.Request(url, headers={'User-Agent': 'Mozilla/5.0'})
    with urllib.request.urlopen(req, timeout=120) as response:
        data = json.loads(response.read().decode())
        count_bn = 0
        for concept in data.get('minConceptGroup', {}).get('minConcept', []):
            rxnorm.append({
                'rxcui': concept.get('rxcui'),
                'name': concept.get('name'),
                'type': 'brand'
            })
            count_bn += 1
    print(f"   Marki: {count_bn:,}")
    
except Exception as e:
    print(f"   Błąd: {e}")

with open('medical/rxnorm_full.json', 'w', encoding='utf-8') as f:
    json.dump({'concepts': rxnorm, 'count': len(rxnorm), 'source': 'RxNorm'}, f)
print(f"   ✅ Zapisano: {len(rxnorm):,} pozycji")

# ============================================================
# 3. ICD-10-CM - PEŁNA KLASYFIKACJA CHORÓB
# ============================================================
print("\n📦 3. ICD-10-CM - Wszystkie kody chorób...")

icd10 = []
try:
    # CMS udostępnia pełną listę
    # Użyjemy NLM Clinical Tables API
    for letter in 'ABCDEFGHIJKLMNOPQRSTUVWXYZ':
        url = f"https://clinicaltables.nlm.nih.gov/api/icd10cm/v3/search?sf=code,name&terms={letter}&maxList=5000"
        try:
            req = urllib.request.Request(url, headers={'User-Agent': 'Mozilla/5.0'})
            with urllib.request.urlopen(req, timeout=30) as response:
                data = json.loads(response.read().decode())
                if len(data) >= 4:
                    for item in data[3]:
                        if len(item) >= 2:
                            icd10.append({
                                'code': item[0],
                                'name': item[1]
                            })
            time.sleep(0.1)
        except:
            pass
    
    print(f"   Pobrano {len(icd10):,} kodów ICD-10")
    
except Exception as e:
    print(f"   Błąd: {e}")

with open('medical/icd10_full.json', 'w', encoding='utf-8') as f:
    json.dump({'codes': icd10, 'count': len(icd10), 'source': 'ICD-10-CM'}, f)
print(f"   ✅ Zapisano: {len(icd10):,} diagnoz")

# ============================================================
# 4. PUBCHEM - BIOAKTYWNE ZWIĄZKI (antybakteryjna, przeciwwirusowe itd.)
# ============================================================
print("\n📦 4. PubChem - Związki bioaktywne...")

bioactive = []
activities = [
    ('antibacterial', 'przeciwbakteryjny'),
    ('antiviral', 'przeciwwirusowy'),
    ('antifungal', 'przeciwgrzybiczy'),
    ('antiparasitic', 'przeciwpasożytniczy'),
    ('anti-inflammatory', 'przeciwzapalny'),
    ('anticancer', 'przeciwnowotworowy'),
    ('antioxidant', 'przeciwutleniacz'),
    ('immunomodulator', 'immunomodulator'),
]

for activity, pl_name in activities:
    try:
        # Szukaj związków o danej aktywności
        search_url = f"https://pubchem.ncbi.nlm.nih.gov/rest/pug/compound/name/{activity}/cids/JSON?MaxRecords=500"
        req = urllib.request.Request(search_url, headers={'User-Agent': 'Mozilla/5.0'})
        with urllib.request.urlopen(req, timeout=30) as response:
            data = json.loads(response.read().decode())
            cids = data.get('IdentifierList', {}).get('CID', [])
            
            if cids:
                # Pobierz właściwości dla max 100
                cids_str = ','.join(map(str, cids[:100]))
                prop_url = f"https://pubchem.ncbi.nlm.nih.gov/rest/pug/compound/cid/{cids_str}/property/MolecularFormula,MolecularWeight,IUPACName,CanonicalSMILES/JSON"
                req2 = urllib.request.Request(prop_url, headers={'User-Agent': 'Mozilla/5.0'})
                with urllib.request.urlopen(req2, timeout=30) as response2:
                    props = json.loads(response2.read().decode())
                    
                    for prop in props.get('PropertyTable', {}).get('Properties', []):
                        bioactive.append({
                            'cid': prop.get('CID'),
                            'name': prop.get('IUPACName', ''),
                            'formula': prop.get('MolecularFormula', ''),
                            'smiles': prop.get('CanonicalSMILES', ''),
                            'mw': prop.get('MolecularWeight'),
                            'activity': activity,
                            'activityPL': pl_name
                        })
        
        print(f"   {activity}: {len([b for b in bioactive if b['activity'] == activity])}")
        time.sleep(0.5)
        
    except Exception as e:
        print(f"   {activity}: błąd - {e}")

with open('medical/pubchem_bioactive.json', 'w', encoding='utf-8') as f:
    json.dump({'compounds': bioactive, 'count': len(bioactive), 'source': 'PubChem'}, f)
print(f"   ✅ Zapisano: {len(bioactive):,} związków bioaktywnych")

# ============================================================
# 5. NCBI PATHOGENS
# ============================================================
print("\n📦 5. NCBI - Patogeny (bakterie, wirusy, grzyby)...")

pathogens = []

# Lista znanych patogenów ludzkich
human_pathogens = [
    # Bakterie
    ('Staphylococcus aureus', 'bacteria', 'Gronkowiec złocisty'),
    ('Streptococcus pyogenes', 'bacteria', 'Paciorkowiec ropotwórczy'),
    ('Streptococcus pneumoniae', 'bacteria', 'Pneumokok'),
    ('Escherichia coli', 'bacteria', 'Pałeczka okrężnicy'),
    ('Salmonella enterica', 'bacteria', 'Salmonella'),
    ('Helicobacter pylori', 'bacteria', 'Helicobacter'),
    ('Mycobacterium tuberculosis', 'bacteria', 'Prątek gruźlicy'),
    ('Clostridioides difficile', 'bacteria', 'C. difficile'),
    ('Klebsiella pneumoniae', 'bacteria', 'Klebsiella'),
    ('Pseudomonas aeruginosa', 'bacteria', 'Pałeczka ropy błękitnej'),
    ('Neisseria gonorrhoeae', 'bacteria', 'Dwoinka rzeżączki'),
    ('Neisseria meningitidis', 'bacteria', 'Meningokok'),
    ('Haemophilus influenzae', 'bacteria', 'Haemophilus'),
    ('Bordetella pertussis', 'bacteria', 'Pałeczka krztuśca'),
    ('Borrelia burgdorferi', 'bacteria', 'Borrelia'),
    ('Treponema pallidum', 'bacteria', 'Krętek blady'),
    ('Chlamydia trachomatis', 'bacteria', 'Chlamydia'),
    ('Legionella pneumophila', 'bacteria', 'Legionella'),
    ('Listeria monocytogenes', 'bacteria', 'Listeria'),
    ('Campylobacter jejuni', 'bacteria', 'Campylobacter'),
    ('Vibrio cholerae', 'bacteria', 'Przecinkowiec cholery'),
    ('Yersinia pestis', 'bacteria', 'Pałeczka dżumy'),
    ('Bacillus anthracis', 'bacteria', 'Laseczka wąglika'),
    ('Corynebacterium diphtheriae', 'bacteria', 'Maczugowiec błonicy'),
    ('Enterococcus faecalis', 'bacteria', 'Enterococcus'),
    ('Acinetobacter baumannii', 'bacteria', 'Acinetobacter'),
    ('Proteus mirabilis', 'bacteria', 'Proteus'),
    ('Serratia marcescens', 'bacteria', 'Serratia'),
    ('Shigella dysenteriae', 'bacteria', 'Shigella'),
    
    # Wirusy
    ('SARS-CoV-2', 'virus', 'Koronawirus COVID-19'),
    ('Influenza A virus', 'virus', 'Wirus grypy A'),
    ('Influenza B virus', 'virus', 'Wirus grypy B'),
    ('Human immunodeficiency virus 1', 'virus', 'HIV-1'),
    ('Hepatitis B virus', 'virus', 'Wirus zapalenia wątroby B'),
    ('Hepatitis C virus', 'virus', 'Wirus zapalenia wątroby C'),
    ('Human papillomavirus', 'virus', 'Wirus brodawczaka ludzkiego'),
    ('Herpes simplex virus 1', 'virus', 'Wirus opryszczki HSV-1'),
    ('Herpes simplex virus 2', 'virus', 'Wirus opryszczki HSV-2'),
    ('Varicella-zoster virus', 'virus', 'Wirus ospy wietrznej'),
    ('Epstein-Barr virus', 'virus', 'Wirus Epsteina-Barr'),
    ('Cytomegalovirus', 'virus', 'Cytomegalowirus'),
    ('Respiratory syncytial virus', 'virus', 'RSV'),
    ('Measles morbillivirus', 'virus', 'Wirus odry'),
    ('Mumps orthorubulavirus', 'virus', 'Wirus świnki'),
    ('Rubella virus', 'virus', 'Wirus różyczki'),
    ('Rabies lyssavirus', 'virus', 'Wirus wścieklizny'),
    ('Dengue virus', 'virus', 'Wirus dengi'),
    ('Zika virus', 'virus', 'Wirus Zika'),
    ('Yellow fever virus', 'virus', 'Wirus żółtej gorączki'),
    ('Ebola virus', 'virus', 'Wirus Ebola'),
    ('Norovirus', 'virus', 'Norowirus'),
    ('Rotavirus', 'virus', 'Rotawirus'),
    ('Adenovirus', 'virus', 'Adenowirus'),
    ('Rhinovirus', 'virus', 'Rinowirus'),
    ('Poliovirus', 'virus', 'Wirus polio'),
    
    # Grzyby
    ('Candida albicans', 'fungus', 'Candida'),
    ('Candida auris', 'fungus', 'Candida auris'),
    ('Aspergillus fumigatus', 'fungus', 'Aspergillus'),
    ('Cryptococcus neoformans', 'fungus', 'Cryptococcus'),
    ('Pneumocystis jirovecii', 'fungus', 'Pneumocystis'),
    ('Histoplasma capsulatum', 'fungus', 'Histoplasma'),
    ('Coccidioides immitis', 'fungus', 'Coccidioides'),
    ('Blastomyces dermatitidis', 'fungus', 'Blastomyces'),
    ('Trichophyton rubrum', 'fungus', 'Trichophyton'),
    ('Microsporum canis', 'fungus', 'Microsporum'),
    ('Malassezia furfur', 'fungus', 'Malassezia'),
    
    # Pasożyty
    ('Plasmodium falciparum', 'parasite', 'Zarodziec malarii'),
    ('Plasmodium vivax', 'parasite', 'Zarodziec malarii'),
    ('Toxoplasma gondii', 'parasite', 'Toxoplasma'),
    ('Giardia lamblia', 'parasite', 'Lamblia'),
    ('Entamoeba histolytica', 'parasite', 'Pełzak czerwonki'),
    ('Cryptosporidium parvum', 'parasite', 'Cryptosporidium'),
    ('Trichomonas vaginalis', 'parasite', 'Rzęsistek pochwowy'),
    ('Leishmania donovani', 'parasite', 'Leishmania'),
    ('Trypanosoma cruzi', 'parasite', 'Trypanosoma'),
    ('Schistosoma mansoni', 'parasite', 'Przywra krwi'),
    ('Ascaris lumbricoides', 'parasite', 'Glista ludzka'),
    ('Enterobius vermicularis', 'parasite', 'Owsik'),
    ('Taenia solium', 'parasite', 'Tasiemiec uzbrojony'),
    ('Echinococcus granulosus', 'parasite', 'Bąblowiec'),
]

for latin, ptype, polish in human_pathogens:
    try:
        # Pobierz z NCBI Taxonomy
        search_url = f"https://eutils.ncbi.nlm.nih.gov/entrez/eutils/esearch.fcgi?db=taxonomy&term={latin.replace(' ', '+')}&retmode=json"
        req = urllib.request.Request(search_url, headers={'User-Agent': 'Mozilla/5.0'})
        with urllib.request.urlopen(req, timeout=10) as response:
            data = json.loads(response.read().decode())
            ids = data.get('esearchresult', {}).get('idlist', [])
            tax_id = ids[0] if ids else None
        
        pathogens.append({
            'nameLatin': latin,
            'namePL': polish,
            'type': ptype,
            'taxId': tax_id,
            'source': 'NCBI Taxonomy'
        })
        time.sleep(0.1)
        
    except:
        pathogens.append({
            'nameLatin': latin,
            'namePL': polish,
            'type': ptype,
            'source': 'Manual'
        })

print(f"   Bakterie: {len([p for p in pathogens if p['type'] == 'bacteria'])}")
print(f"   Wirusy: {len([p for p in pathogens if p['type'] == 'virus'])}")
print(f"   Grzyby: {len([p for p in pathogens if p['type'] == 'fungus'])}")
print(f"   Pasożyty: {len([p for p in pathogens if p['type'] == 'parasite'])}")

with open('medical/human_pathogens.json', 'w', encoding='utf-8') as f:
    json.dump({'pathogens': pathogens, 'count': len(pathogens), 'source': 'NCBI + Manual'}, f, indent=2)
print(f"   ✅ Zapisano: {len(pathogens)} patogenów")

# ============================================================
# 6. BADANIA KLINICZNE - ClinicalTrials.gov (więcej)
# ============================================================
print("\n📦 6. ClinicalTrials.gov - Badania kliniczne...")

trials = []
try:
    for page in range(1, 6):  # 5 stron po 1000
        url = f"https://clinicaltrials.gov/api/v2/studies?pageSize=1000&pageToken={page}&format=json" if page > 1 else "https://clinicaltrials.gov/api/v2/studies?pageSize=1000&format=json"
        req = urllib.request.Request(url, headers={'User-Agent': 'Mozilla/5.0'})
        with urllib.request.urlopen(req, timeout=120) as response:
            data = json.loads(response.read().decode())
            
            for study in data.get('studies', []):
                protocol = study.get('protocolSection', {})
                ident = protocol.get('identificationModule', {})
                status = protocol.get('statusModule', {})
                conditions = protocol.get('conditionsModule', {})
                interventions = protocol.get('armsInterventionsModule', {})
                
                trials.append({
                    'nctId': ident.get('nctId'),
                    'title': ident.get('briefTitle'),
                    'status': status.get('overallStatus'),
                    'conditions': conditions.get('conditions', []),
                    'interventions': [i.get('name') for i in interventions.get('interventions', [])],
                })
        
        print(f"   Pobrano {len(trials):,} badań...")
        time.sleep(0.5)
        
except Exception as e:
    print(f"   Błąd: {e}")

with open('medical/clinical_trials_full.json', 'w', encoding='utf-8') as f:
    json.dump({'trials': trials, 'count': len(trials), 'source': 'ClinicalTrials.gov'}, f)
print(f"   ✅ Zapisano: {len(trials):,} badań klinicznych")

# ============================================================
# 7. ANTYBIOTYKI - PEŁNA LISTA
# ============================================================
print("\n📦 7. Antybiotyki - pełna baza...")

antibiotics = []
antibiotic_names = [
    # Penicyliny
    'penicillin G', 'penicillin V', 'amoxicillin', 'ampicillin', 'piperacillin',
    'ticarcillin', 'mezlocillin', 'oxacillin', 'nafcillin', 'dicloxacillin',
    'amoxicillin clavulanate', 'ampicillin sulbactam', 'piperacillin tazobactam',
    
    # Cefalosporyny
    'cefazolin', 'cephalexin', 'cefuroxime', 'cefaclor', 'cefotaxime',
    'ceftriaxone', 'ceftazidime', 'cefepime', 'cefixime', 'cefpodoxime',
    'ceftaroline', 'ceftolozane',
    
    # Karbapenemy
    'imipenem', 'meropenem', 'ertapenem', 'doripenem',
    
    # Makrolidy
    'erythromycin', 'azithromycin', 'clarithromycin', 'telithromycin', 'fidaxomicin',
    
    # Tetracykliny
    'tetracycline', 'doxycycline', 'minocycline', 'tigecycline', 'eravacycline',
    
    # Aminoglikozydy
    'gentamicin', 'tobramycin', 'amikacin', 'streptomycin', 'neomycin', 'kanamycin',
    
    # Fluorochinolony
    'ciprofloxacin', 'levofloxacin', 'moxifloxacin', 'ofloxacin', 'norfloxacin',
    'gemifloxacin', 'delafloxacin',
    
    # Glikopeptydy
    'vancomycin', 'teicoplanin', 'dalbavancin', 'oritavancin', 'telavancin',
    
    # Linkozamidy
    'clindamycin', 'lincomycin',
    
    # Oksazolidynony
    'linezolid', 'tedizolid',
    
    # Sulfonamidy
    'sulfamethoxazole', 'trimethoprim', 'sulfadiazine',
    
    # Inne
    'metronidazole', 'nitrofurantoin', 'fosfomycin', 'colistin', 'polymyxin B',
    'rifampin', 'rifabutin', 'rifaximin', 'daptomycin', 'quinupristin',
    'chloramphenicol', 'mupirocin', 'bacitracin', 'fusidic acid',
]

for ab_name in antibiotic_names:
    try:
        url = f"https://pubchem.ncbi.nlm.nih.gov/rest/pug/compound/name/{ab_name.replace(' ', '%20')}/property/MolecularFormula,MolecularWeight,IUPACName,CanonicalSMILES/JSON"
        req = urllib.request.Request(url, headers={'User-Agent': 'Mozilla/5.0'})
        with urllib.request.urlopen(req, timeout=15) as response:
            data = json.loads(response.read().decode())
            
            for prop in data.get('PropertyTable', {}).get('Properties', []):
                antibiotics.append({
                    'name': ab_name.title(),
                    'cid': prop.get('CID'),
                    'iupacName': prop.get('IUPACName', ''),
                    'formula': prop.get('MolecularFormula', ''),
                    'smiles': prop.get('CanonicalSMILES', ''),
                    'mw': prop.get('MolecularWeight'),
                    'source': 'PubChem'
                })
        time.sleep(0.15)
    except:
        antibiotics.append({
            'name': ab_name.title(),
            'source': 'Manual'
        })

print(f"   ✅ Antybiotyki: {len(antibiotics)}")

with open('medical/antibiotics_full.json', 'w', encoding='utf-8') as f:
    json.dump({'antibiotics': antibiotics, 'count': len(antibiotics), 'source': 'PubChem'}, f, indent=2)
print(f"   ✅ Zapisano: {len(antibiotics)} antybiotyków")

# ============================================================
# PODSUMOWANIE
# ============================================================
print("\n" + "="*60)
print("📊 PODSUMOWANIE BAZY MEDYCZNEJ")
print("="*60)

totals = {
    'fda_drugs': len(drugs_all),
    'rxnorm': len(rxnorm),
    'icd10': len(icd10),
    'bioactive': len(bioactive),
    'pathogens': len(pathogens),
    'trials': len(trials),
    'antibiotics': len(antibiotics),
}

total = sum(totals.values())
for name, count in totals.items():
    print(f"   {name}: {count:,}")
print("="*60)
print(f"   🏆 RAZEM: {total:,} rekordów!")
print("="*60)

# Zapisz podsumowanie
with open('medical/summary.json', 'w', encoding='utf-8') as f:
    json.dump({
        'databases': totals,
        'total': total,
        'downloaded': time.strftime('%Y-%m-%d %H:%M:%S'),
        'sources': ['FDA', 'RxNorm', 'ICD-10-CM', 'PubChem', 'NCBI', 'ClinicalTrials.gov']
    }, f, indent=2)

print(f"\n✅ Bazy zapisane w: databases/medical/")
