#!/usr/bin/env python3
"""
PEŁNE POBIERANIE BAZ PSYCHOAKTYWNYCH - DZIESIĄTKI TYSIĘCY ZWIĄZKÓW
"""

import json
import urllib.request
import time
import os
import ssl

ssl._create_default_https_context = ssl._create_unverified_context

def download_pubchem_by_classification(classification, filename, description):
    """Pobiera WSZYSTKIE związki z PubChem dla danej klasyfikacji"""
    print(f"\n{'='*70}")
    print(f"📥 {description}")
    print(f"{'='*70}")
    
    all_compounds = []
    
    # Pobierz listę CID dla klasyfikacji
    url = f"https://pubchem.ncbi.nlm.nih.gov/rest/pug/compound/name/{classification}/cids/JSON"
    
    try:
        req = urllib.request.Request(url, headers={'User-Agent': 'Mozilla/5.0'})
        with urllib.request.urlopen(req, timeout=60) as response:
            data = json.loads(response.read().decode())
            cids = data.get('IdentifierList', {}).get('CID', [])
            print(f"  Znaleziono {len(cids)} CID dla '{classification}'")
    except Exception as e:
        print(f"  Błąd pobierania CID: {e}")
        cids = []
    
    return cids

def download_pubchem_bulk(cids, filename, category):
    """Pobiera dane dla listy CID w paczkach"""
    print(f"  Pobieranie danych dla {len(cids)} CID...")
    
    all_compounds = []
    batch_size = 100
    
    for i in range(0, len(cids), batch_size):
        batch = cids[i:i+batch_size]
        cid_str = ','.join(map(str, batch))
        
        url = f"https://pubchem.ncbi.nlm.nih.gov/rest/pug/compound/cid/{cid_str}/property/MolecularFormula,MolecularWeight,CanonicalSMILES,IUPACName,Title/JSON"
        
        try:
            req = urllib.request.Request(url, headers={'User-Agent': 'Mozilla/5.0'})
            with urllib.request.urlopen(req, timeout=60) as response:
                data = json.loads(response.read().decode())
                props = data.get('PropertyTable', {}).get('Properties', [])
                
                for p in props:
                    compound = {
                        'id': f"pubchem_{p.get('CID')}",
                        'cid': p.get('CID'),
                        'name': p.get('Title') or p.get('IUPACName') or f"CID_{p.get('CID')}",
                        'iupacName': p.get('IUPACName'),
                        'formula': p.get('MolecularFormula', ''),
                        'molecularWeight': p.get('MolecularWeight'),
                        'smiles': p.get('CanonicalSMILES', ''),
                        'category': category,
                        'source': 'PubChem'
                    }
                    all_compounds.append(compound)
                    
        except Exception as e:
            pass
        
        if (i + batch_size) % 500 == 0:
            print(f"    Pobrano {len(all_compounds):,}...")
        time.sleep(0.3)
    
    return all_compounds

def download_chembl_psychoactive():
    """Pobiera WSZYSTKIE związki psychoaktywne z ChEMBL"""
    print(f"\n{'='*70}")
    print("🧪 CHEMBL - ZWIĄZKI PSYCHOAKTYWNE (CNS drugs)")
    print(f"{'='*70}")
    
    all_compounds = []
    
    # Pobierz leki działające na CNS
    targets = [
        ('CHEMBL224', 'Dopamine receptor'),
        ('CHEMBL217', 'Serotonin receptor'),
        ('CHEMBL229', 'GABA receptor'),
        ('CHEMBL233', 'Opioid receptor'),
        ('CHEMBL218', 'Cannabinoid receptor'),
        ('CHEMBL240', 'Histamine receptor'),
        ('CHEMBL251', 'Muscarinic receptor'),
        ('CHEMBL214', 'Adrenergic receptor'),
        ('CHEMBL1908', 'Glutamate receptor'),
    ]
    
    for target_id, target_name in targets:
        print(f"\n  📍 Pobieranie dla: {target_name}...")
        offset = 0
        limit = 1000
        target_compounds = []
        
        while True:
            url = f"https://www.ebi.ac.uk/chembl/api/data/activity.json?target_chembl_id={target_id}&limit={limit}&offset={offset}"
            
            try:
                req = urllib.request.Request(url, headers={'User-Agent': 'Mozilla/5.0'})
                with urllib.request.urlopen(req, timeout=60) as response:
                    data = json.loads(response.read().decode())
                    activities = data.get('activities', [])
                    
                    if not activities:
                        break
                    
                    for act in activities:
                        mol_id = act.get('molecule_chembl_id')
                        if mol_id and not any(c['chemblId'] == mol_id for c in target_compounds):
                            compound = {
                                'id': f"chembl_{mol_id}",
                                'chemblId': mol_id,
                                'name': act.get('molecule_pref_name') or mol_id,
                                'targetName': target_name,
                                'activityType': act.get('standard_type'),
                                'activityValue': act.get('standard_value'),
                                'activityUnit': act.get('standard_units'),
                                'category': 'CNS_active',
                                'source': 'ChEMBL'
                            }
                            target_compounds.append(compound)
                    
                    offset += limit
                    if offset >= 5000:  # Limit per target
                        break
                    time.sleep(0.3)
                    
            except Exception as e:
                print(f"    Błąd: {e}")
                break
        
        print(f"    ✓ {target_name}: {len(target_compounds):,} związków")
        all_compounds.extend(target_compounds)
    
    return all_compounds

def download_drugbank_psychoactive():
    """Pobiera leki psychoaktywne z DrugBank (open data)"""
    print(f"\n{'='*70}")
    print("💊 DRUGBANK - LEKI PSYCHOAKTYWNE")
    print(f"{'='*70}")
    
    # Kategorie psychoaktywne
    psychoactive_categories = [
        'antidepressants', 'antipsychotics', 'anxiolytics', 'hypnotics',
        'opioid analgesics', 'sedatives', 'anticonvulsants', 'stimulants',
        'mood stabilizers', 'anesthetics', 'muscle relaxants'
    ]
    
    all_drugs = []
    
    for category in psychoactive_categories:
        url = f"https://go.drugbank.com/releases/latest/downloads/all-open-structures"
        # DrugBank wymaga rejestracji, więc używamy alternatywnego źródła
        
    # Alternatywnie - pobieramy z PubChem Substance
    print("  Pobieranie z PubChem Substance (DrugBank links)...")
    
    drugbank_sources = [
        ('opioid', 'Opioids'),
        ('benzodiazepine', 'Benzodiazepines'),
        ('antidepressant', 'Antidepressants'),
        ('antipsychotic', 'Antipsychotics'),
        ('barbiturate', 'Barbiturates'),
        ('amphetamine', 'Amphetamines'),
        ('cannabinoid', 'Cannabinoids'),
    ]
    
    for term, category in drugbank_sources:
        url = f"https://pubchem.ncbi.nlm.nih.gov/rest/pug/compound/name/{term}/cids/JSON?name_type=word"
        try:
            req = urllib.request.Request(url, headers={'User-Agent': 'Mozilla/5.0'})
            with urllib.request.urlopen(req, timeout=30) as response:
                data = json.loads(response.read().decode())
                cids = data.get('IdentifierList', {}).get('CID', [])[:200]
                
                for cid in cids:
                    all_drugs.append({
                        'id': f'drugbank_pubchem_{cid}',
                        'cid': cid,
                        'category': category,
                        'source': 'DrugBank/PubChem'
                    })
                print(f"    ✓ {category}: {len(cids)} CID")
        except:
            pass
        time.sleep(0.5)
    
    return all_drugs

def download_dea_scheduled():
    """Pobiera substancje kontrolowane DEA (Schedule I-V)"""
    print(f"\n{'='*70}")
    print("⚠️ DEA SCHEDULED SUBSTANCES (I-V)")
    print(f"{'='*70}")
    
    # Lista substancji kontrolowanych wg DEA
    scheduled = {
        'Schedule_I': [
            'Heroin', 'LSD', 'MDMA', 'Psilocybin', 'Mescaline', 'DMT', 'GHB',
            'Marijuana', 'Methaqualone', 'Cathinone', 'MDPV', 'Mephedrone',
            '2C-B', '2C-I', 'DOB', 'DOI', 'Ibogaine', 'MDA', 'PCP analog',
            'Synthetic cannabinoid', 'Bath salts', 'Flakka', 'Spice'
        ],
        'Schedule_II': [
            'Morphine', 'Oxycodone', 'Hydrocodone', 'Fentanyl', 'Methadone',
            'Meperidine', 'Codeine', 'Hydromorphone', 'Oxymorphone',
            'Amphetamine', 'Methamphetamine', 'Methylphenidate', 'Cocaine',
            'Pentobarbital', 'Secobarbital', 'Alfentanil', 'Sufentanil',
            'Carfentanil', 'Remifentanil', 'Tapentadol', 'Lisdexamfetamine'
        ],
        'Schedule_III': [
            'Ketamine', 'Buprenorphine', 'Anabolic steroids', 'Testosterone',
            'Nandrolone', 'Stanozolol', 'Butalbital', 'Benzphetamine',
            'Phendimetrazine', 'Marinol', 'Dronabinol', 'Tiletamine'
        ],
        'Schedule_IV': [
            'Alprazolam', 'Diazepam', 'Lorazepam', 'Clonazepam', 'Temazepam',
            'Triazolam', 'Midazolam', 'Zolpidem', 'Zaleplon', 'Eszopiclone',
            'Carisoprodol', 'Tramadol', 'Modafinil', 'Armodafinil', 
            'Phenobarbital', 'Chlordiazepoxide', 'Clorazepate', 'Flurazepam',
            'Oxazepam', 'Quazepam', 'Estazolam', 'Halazepam'
        ],
        'Schedule_V': [
            'Pregabalin', 'Lacosamide', 'Brivaracetam', 'Cenobamate',
            'Codeine preparations', 'Diphenoxylate', 'Ezogabine'
        ]
    }
    
    all_scheduled = []
    
    for schedule, substances in scheduled.items():
        print(f"\n  📋 {schedule}:")
        for substance in substances:
            # Pobierz z PubChem
            url = f"https://pubchem.ncbi.nlm.nih.gov/rest/pug/compound/name/{urllib.parse.quote(substance)}/property/MolecularFormula,MolecularWeight,CanonicalSMILES,IUPACName/JSON"
            
            try:
                req = urllib.request.Request(url, headers={'User-Agent': 'Mozilla/5.0'})
                with urllib.request.urlopen(req, timeout=15) as response:
                    data = json.loads(response.read().decode())
                    props = data.get('PropertyTable', {}).get('Properties', [])
                    
                    if props:
                        p = props[0]
                        compound = {
                            'id': f"dea_{p.get('CID')}",
                            'cid': p.get('CID'),
                            'name': substance,
                            'iupacName': p.get('IUPACName'),
                            'formula': p.get('MolecularFormula', ''),
                            'molecularWeight': p.get('MolecularWeight'),
                            'smiles': p.get('CanonicalSMILES', ''),
                            'schedule': schedule,
                            'source': 'DEA/PubChem'
                        }
                        all_scheduled.append(compound)
            except:
                pass
            time.sleep(0.2)
        
        print(f"    ✓ Pobrano {sum(1 for c in all_scheduled if c['schedule'] == schedule)} z {len(substances)}")
    
    return all_scheduled

def download_pubchem_pharmacology_classes():
    """Pobiera WSZYSTKIE klasy farmakologiczne z PubChem"""
    print(f"\n{'='*70}")
    print("💊 PUBCHEM - KLASY FARMAKOLOGICZNE (DZIESIĄTKI TYSIĘCY)")
    print(f"{'='*70}")
    
    # Klasy farmakologiczne psychoaktywne
    pharm_classes = [
        ('opioid agonist', 'Opioid_Agonists'),
        ('opioid antagonist', 'Opioid_Antagonists'),
        ('benzodiazepine', 'Benzodiazepines'),
        ('GABA agonist', 'GABA_Agonists'),
        ('dopamine agonist', 'Dopamine_Agonists'),
        ('dopamine antagonist', 'Dopamine_Antagonists'),
        ('serotonin reuptake inhibitor', 'SSRIs'),
        ('norepinephrine reuptake inhibitor', 'SNRIs'),
        ('monoamine oxidase inhibitor', 'MAOIs'),
        ('tricyclic antidepressant', 'TCAs'),
        ('anticonvulsant', 'Anticonvulsants'),
        ('antipsychotic', 'Antipsychotics'),
        ('anxiolytic', 'Anxiolytics'),
        ('hypnotic', 'Hypnotics'),
        ('stimulant', 'Stimulants'),
        ('hallucinogen', 'Hallucinogens'),
        ('dissociative', 'Dissociatives'),
        ('cannabinoid', 'Cannabinoids'),
        ('barbiturate', 'Barbiturates'),
        ('muscle relaxant', 'Muscle_Relaxants'),
        ('local anesthetic', 'Local_Anesthetics'),
        ('general anesthetic', 'General_Anesthetics'),
        ('analgesic', 'Analgesics'),
        ('sedative', 'Sedatives'),
        ('psychedelic', 'Psychedelics'),
        ('empathogen', 'Empathogens'),
        ('entactogen', 'Entactogens'),
        ('deliriant', 'Deliriants'),
        ('nootropic', 'Nootropics'),
    ]
    
    all_compounds = []
    
    for term, category in pharm_classes:
        print(f"\n  🔍 {category}...")
        
        # Szukaj w PubChem
        search_url = f"https://pubchem.ncbi.nlm.nih.gov/rest/pug/compound/name/{urllib.parse.quote(term)}/cids/JSON?name_type=word"
        
        try:
            req = urllib.request.Request(search_url, headers={'User-Agent': 'Mozilla/5.0'})
            with urllib.request.urlopen(req, timeout=30) as response:
                data = json.loads(response.read().decode())
                cids = data.get('IdentifierList', {}).get('CID', [])[:500]  # Max 500 per category
                
                if cids:
                    # Pobierz właściwości
                    compounds = download_pubchem_bulk(cids, None, category)
                    all_compounds.extend(compounds)
                    print(f"    ✓ {len(compounds)} związków")
        except Exception as e:
            print(f"    ✗ Błąd: {e}")
        
        time.sleep(0.5)
    
    return all_compounds

def download_binding_db_full():
    """Pobiera dane wiązań z BindingDB"""
    print(f"\n{'='*70}")
    print("🔬 BINDING DB - PEŁNE DANE WIĄZAŃ RECEPTOR-LIGAND")
    print(f"{'='*70}")
    
    # Główne receptory psychoaktywne
    receptors = {
        'MOR': ('mu opioid receptor', 'Opioid'),
        'DOR': ('delta opioid receptor', 'Opioid'),
        'KOR': ('kappa opioid receptor', 'Opioid'),
        'GABA-A': ('GABA-A receptor', 'GABAergic'),
        'GABA-B': ('GABA-B receptor', 'GABAergic'),
        'D1': ('dopamine D1 receptor', 'Dopaminergic'),
        'D2': ('dopamine D2 receptor', 'Dopaminergic'),
        'D3': ('dopamine D3 receptor', 'Dopaminergic'),
        'D4': ('dopamine D4 receptor', 'Dopaminergic'),
        '5-HT1A': ('serotonin 5-HT1A receptor', 'Serotonergic'),
        '5-HT2A': ('serotonin 5-HT2A receptor', 'Serotonergic'),
        '5-HT2B': ('serotonin 5-HT2B receptor', 'Serotonergic'),
        '5-HT2C': ('serotonin 5-HT2C receptor', 'Serotonergic'),
        'CB1': ('cannabinoid CB1 receptor', 'Cannabinoid'),
        'CB2': ('cannabinoid CB2 receptor', 'Cannabinoid'),
        'NMDA': ('NMDA receptor', 'Glutamatergic'),
        'AMPA': ('AMPA receptor', 'Glutamatergic'),
        'nACh': ('nicotinic acetylcholine receptor', 'Cholinergic'),
        'mACh': ('muscarinic acetylcholine receptor', 'Cholinergic'),
        'H1': ('histamine H1 receptor', 'Histaminergic'),
        'H3': ('histamine H3 receptor', 'Histaminergic'),
        'Alpha-2': ('adrenergic alpha-2 receptor', 'Adrenergic'),
        'Sigma-1': ('sigma-1 receptor', 'Sigma'),
        'Sigma-2': ('sigma-2 receptor', 'Sigma'),
    }
    
    all_bindings = []
    
    for receptor_id, (receptor_name, system) in receptors.items():
        print(f"\n  🎯 {receptor_id} ({system})...")
        
        # Szukaj w PubChem BioAssay
        url = f"https://pubchem.ncbi.nlm.nih.gov/rest/pug/assay/target/name/{urllib.parse.quote(receptor_name)}/aids/JSON"
        
        try:
            req = urllib.request.Request(url, headers={'User-Agent': 'Mozilla/5.0'})
            with urllib.request.urlopen(req, timeout=30) as response:
                data = json.loads(response.read().decode())
                aids = data.get('IdentifierList', {}).get('AID', [])[:10]  # Top 10 assays
                
                for aid in aids:
                    # Pobierz aktywne związki z assay
                    assay_url = f"https://pubchem.ncbi.nlm.nih.gov/rest/pug/assay/aid/{aid}/cids/JSON?cids_type=active"
                    
                    try:
                        req2 = urllib.request.Request(assay_url, headers={'User-Agent': 'Mozilla/5.0'})
                        with urllib.request.urlopen(req2, timeout=30) as resp2:
                            assay_data = json.loads(resp2.read().decode())
                            cids = assay_data.get('IdentifierList', {}).get('CID', [])[:100]
                            
                            for cid in cids:
                                binding = {
                                    'id': f"binding_{receptor_id}_{cid}",
                                    'receptorId': receptor_id,
                                    'receptorName': receptor_name,
                                    'system': system,
                                    'ligandCID': cid,
                                    'assayId': aid,
                                    'activity': 'Active',
                                    'source': 'PubChem_BioAssay'
                                }
                                if not any(b['ligandCID'] == cid and b['receptorId'] == receptor_id for b in all_bindings):
                                    all_bindings.append(binding)
                    except:
                        pass
                    time.sleep(0.2)
                
                print(f"    ✓ {sum(1 for b in all_bindings if b['receptorId'] == receptor_id)} aktywnych ligandów")
        except Exception as e:
            print(f"    ✗ Błąd: {e}")
        
        time.sleep(0.3)
    
    return all_bindings

def download_chembl_bioactive_full():
    """Pobiera pełną bazę bioaktywnych związków z ChEMBL"""
    print(f"\n{'='*70}")
    print("🧬 CHEMBL - PEŁNA BAZA BIOAKTYWNYCH (50,000+)")
    print(f"{'='*70}")
    
    all_compounds = []
    offset = 0
    limit = 1000
    target_count = 50000
    
    while len(all_compounds) < target_count:
        url = f"https://www.ebi.ac.uk/chembl/api/data/molecule.json?limit={limit}&offset={offset}"
        
        try:
            req = urllib.request.Request(url, headers={'User-Agent': 'Mozilla/5.0'})
            with urllib.request.urlopen(req, timeout=60) as response:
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
                        'alogp': props.get('alogp'),
                        'hba': props.get('hba'),
                        'hbd': props.get('hbd'),
                        'psa': props.get('psa'),
                        'source': 'ChEMBL'
                    }
                    all_compounds.append(compound)
                
                offset += limit
                
                if len(all_compounds) % 5000 == 0:
                    print(f"  ✓ Pobrano {len(all_compounds):,}/{target_count:,}...")
                
                time.sleep(0.3)
                
        except Exception as e:
            print(f"  ⚠️ Błąd przy offset {offset}: {e}")
            time.sleep(2)
            continue
    
    return all_compounds[:target_count]

def main():
    print("=" * 70)
    print("🧠 PEŁNE POBIERANIE BAZ ZWIĄZKÓW PSYCHOAKTYWNYCH")
    print("=" * 70)
    
    import urllib.parse
    
    # 1. Substancje kontrolowane DEA
    print("\n" + "🔴" * 35)
    print("CZĘŚĆ 1: SUBSTANCJE KONTROLOWANE DEA")
    print("🔴" * 35)
    
    dea_scheduled = download_dea_scheduled()
    with open('dea_scheduled_substances.json', 'w', encoding='utf-8') as f:
        json.dump({
            'compounds': dea_scheduled,
            'count': len(dea_scheduled),
            'source': 'DEA/PubChem',
            'description': 'DEA Scheduled Substances (I-V)'
        }, f, indent=2, ensure_ascii=False)
    print(f"\n✅ DEA Scheduled: {len(dea_scheduled)} substancji")
    
    # 2. Klasy farmakologiczne psychoaktywne
    print("\n" + "🟠" * 35)
    print("CZĘŚĆ 2: KLASY FARMAKOLOGICZNE")
    print("🟠" * 35)
    
    pharm_classes = download_pubchem_pharmacology_classes()
    with open('pharmacology_classes_full.json', 'w', encoding='utf-8') as f:
        json.dump({
            'compounds': pharm_classes,
            'count': len(pharm_classes),
            'source': 'PubChem',
            'description': 'Pharmacological Classes (Psychoactive)'
        }, f, indent=2, ensure_ascii=False)
    print(f"\n✅ Klasy farmakologiczne: {len(pharm_classes)} związków")
    
    # 3. Dane wiązań receptor-ligand
    print("\n" + "🟡" * 35)
    print("CZĘŚĆ 3: WIĄZANIA RECEPTOR-LIGAND")
    print("🟡" * 35)
    
    bindings = download_binding_db_full()
    with open('receptor_bindings_full.json', 'w', encoding='utf-8') as f:
        json.dump({
            'bindings': bindings,
            'count': len(bindings),
            'source': 'PubChem_BioAssay',
            'description': 'Receptor-Ligand Binding Data'
        }, f, indent=2, ensure_ascii=False)
    print(f"\n✅ Wiązania receptor-ligand: {len(bindings)} rekordów")
    
    # 4. ChEMBL CNS active
    print("\n" + "🟢" * 35)
    print("CZĘŚĆ 4: CHEMBL CNS ACTIVE")
    print("🟢" * 35)
    
    chembl_cns = download_chembl_psychoactive()
    with open('chembl_cns_active.json', 'w', encoding='utf-8') as f:
        json.dump({
            'compounds': chembl_cns,
            'count': len(chembl_cns),
            'source': 'ChEMBL',
            'description': 'CNS Active Compounds'
        }, f, indent=2, ensure_ascii=False)
    print(f"\n✅ ChEMBL CNS: {len(chembl_cns)} związków")
    
    # 5. ChEMBL pełna baza bioaktywnych
    print("\n" + "🔵" * 35)
    print("CZĘŚĆ 5: CHEMBL BIOACTIVE FULL (50K)")
    print("🔵" * 35)
    
    chembl_full = download_chembl_bioactive_full()
    with open('chembl_bioactive_50k.json', 'w', encoding='utf-8') as f:
        json.dump({
            'compounds': chembl_full,
            'count': len(chembl_full),
            'source': 'ChEMBL',
            'description': 'Bioactive Compounds (50K)'
        }, f, indent=2, ensure_ascii=False)
    print(f"\n✅ ChEMBL Bioactive: {len(chembl_full):,} związków")
    
    # Podsumowanie
    total = len(dea_scheduled) + len(pharm_classes) + len(bindings) + len(chembl_cns) + len(chembl_full)
    
    print("\n" + "=" * 70)
    print("🎉 PODSUMOWANIE POBIERANIA")
    print("=" * 70)
    print(f"  📁 dea_scheduled_substances.json: {len(dea_scheduled):,}")
    print(f"  📁 pharmacology_classes_full.json: {len(pharm_classes):,}")
    print(f"  📁 receptor_bindings_full.json: {len(bindings):,}")
    print(f"  📁 chembl_cns_active.json: {len(chembl_cns):,}")
    print(f"  📁 chembl_bioactive_50k.json: {len(chembl_full):,}")
    print("=" * 70)
    print(f"  🧪 ŁĄCZNIE NOWYCH: {total:,} rekordów!")
    print("=" * 70)

if __name__ == "__main__":
    main()
