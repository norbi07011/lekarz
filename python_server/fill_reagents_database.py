"""
╔══════════════════════════════════════════════════════════════════════════════╗
║           SKRYPT UZUPEŁNIAJĄCY BAZĘ ODCZYNNIKÓW                              ║
║           Używa PubChem API do pobrania wszystkich danych                    ║
╚══════════════════════════════════════════════════════════════════════════════╝

Uruchom: python fill_reagents_database.py
Wygeneruje: reagents_complete.json z wszystkimi odczynnikami
"""

import requests
import json
import time
import sys

# ═══════════════════════════════════════════════════════════════
# LISTA ZWIĄZKÓW DO POBRANIA
# ═══════════════════════════════════════════════════════════════

COMPOUNDS_TO_FETCH = {
    # ===== KWASY =====
    "Kwasy": [
        ("HF", "hydrogen fluoride", "Kwas fluorowodorowy - żrący!"),
        ("HBr", "hydrogen bromide", "Kwas bromowodorowy"),
        ("HI", "hydrogen iodide", "Kwas jodowodorowy"),
        ("H2S", "hydrogen sulfide", "Kwas siarkowodorowy - trujący!"),
        ("HClO", "hypochlorous acid", "Kwas chlorowy(I)"),
        ("HClO4", "perchloric acid", "Kwas chlorowy(VII) - silny utleniacz!"),
        ("H2CO3", "carbonic acid", "Kwas węglowy"),
        ("kwas_mrowkowy", "formic acid", "Kwas mrówkowy (metanowy)"),
        ("kwas_cytrynowy", "citric acid", "Kwas cytrynowy - z cytrusów"),
        ("kwas_benzoesowy", "benzoic acid", "Kwas benzoesowy - konserwant"),
        ("kwas_salicylowy", "salicylic acid", "Kwas salicylowy - z wierzby"),
        ("kwas_mlekowy", "lactic acid", "Kwas mlekowy - z fermentacji"),
        ("kwas_winowy", "tartaric acid", "Kwas winowy - z winogron"),
        ("kwas_szczawiowy", "oxalic acid", "Kwas szczawiowy - trujący!"),
        ("kwas_siarkowy_4", "sulfurous acid", "Kwas siarkowy(IV)"),
        ("kwas_azotowy_3", "nitrous acid", "Kwas azotowy(III)"),
        ("kwas_borowy", "boric acid", "Kwas borowy - antyseptyk"),
        ("kwas_chromowy", "chromic acid", "Kwas chromowy - utleniacz"),
        ("kwas_nadchlorowy", "perchloric acid", "Kwas nadchlorowy"),
    ],
    
    # ===== ZASADY =====
    "Zasady": [
        ("LiOH", "lithium hydroxide", "Wodorotlenek litu"),
        ("Ba(OH)2", "barium hydroxide", "Wodorotlenek baru"),
        ("Mg(OH)2", "magnesium hydroxide", "Wodorotlenek magnezu - mleczko magnezowe"),
        ("Al(OH)3", "aluminum hydroxide", "Wodorotlenek glinu"),
        ("Fe(OH)2", "iron(II) hydroxide", "Wodorotlenek żelaza(II) - zielony"),
        ("Fe(OH)3", "iron(III) hydroxide", "Wodorotlenek żelaza(III) - rdzawy"),
        ("Cu(OH)2", "copper(II) hydroxide", "Wodorotlenek miedzi(II) - niebieski"),
        ("Zn(OH)2", "zinc hydroxide", "Wodorotlenek cynku"),
        ("Sr(OH)2", "strontium hydroxide", "Wodorotlenek strontu"),
        ("Pb(OH)2", "lead(II) hydroxide", "Wodorotlenek ołowiu(II) - trujący!"),
        ("amoniak_wodny", "ammonium hydroxide", "Amoniak wodny (woda amoniakalna)"),
    ],
    
    # ===== METALE =====
    "Metale": [
        ("Li", "lithium", "Lit - najlżejszy metal"),
        ("Ca", "calcium", "Wapń"),
        ("Ba", "barium", "Bar"),
        ("Sr", "strontium", "Stront"),
        ("Pb", "lead", "Ołów - trujący!"),
        ("Sn", "tin", "Cyna"),
        ("Ag", "silver", "Srebro"),
        ("Au", "gold", "Złoto"),
        ("Pt", "platinum", "Platyna - katalizator"),
        ("Cr", "chromium", "Chrom"),
        ("Mn", "manganese", "Mangan"),
        ("Co", "cobalt", "Kobalt"),
        ("Ni", "nickel", "Nikiel"),
        ("Ti", "titanium", "Tytan"),
        ("W", "tungsten", "Wolfram"),
        ("Mo", "molybdenum", "Molibden"),
        ("V", "vanadium", "Wanad"),
        ("Hg", "mercury", "Rtęć - trująca!"),
        ("Cd", "cadmium", "Kadm - trujący!"),
        ("Bi", "bismuth", "Bizmut"),
    ],
    
    # ===== SOLE =====
    "Sole": [
        ("KCl", "potassium chloride", "Chlorek potasu"),
        ("NaBr", "sodium bromide", "Bromek sodu"),
        ("KBr", "potassium bromide", "Bromek potasu"),
        ("NaI", "sodium iodide", "Jodek sodu"),
        ("KI", "potassium iodide", "Jodek potasu"),
        ("CaCO3", "calcium carbonate", "Węglan wapnia - kreda, marmur"),
        ("Na2CO3", "sodium carbonate", "Węglan sodu - soda"),
        ("NaHCO3", "sodium bicarbonate", "Wodorowęglan sodu - soda oczyszczona"),
        ("K2CO3", "potassium carbonate", "Węglan potasu - potaż"),
        ("Na2SO4", "sodium sulfate", "Siarczan sodu"),
        ("MgSO4", "magnesium sulfate", "Siarczan magnezu - sól Epsom"),
        ("ZnSO4", "zinc sulfate", "Siarczan cynku"),
        ("FeSO4", "iron(II) sulfate", "Siarczan żelaza(II) - zielony"),
        ("Fe2(SO4)3", "iron(III) sulfate", "Siarczan żelaza(III)"),
        ("KNO3", "potassium nitrate", "Azotan potasu - saletra"),
        ("Ca(NO3)2", "calcium nitrate", "Azotan wapnia"),
        ("Pb(NO3)2", "lead(II) nitrate", "Azotan ołowiu(II) - trujący!"),
        ("CaCl2", "calcium chloride", "Chlorek wapnia - osuszacz"),
        ("MgCl2", "magnesium chloride", "Chlorek magnezu"),
        ("BaCl2", "barium chloride", "Chlorek baru - trujący!"),
        ("ZnCl2", "zinc chloride", "Chlorek cynku"),
        ("SnCl2", "tin(II) chloride", "Chlorek cyny(II)"),
        ("AlCl3", "aluminum chloride", "Chlorek glinu"),
        ("CuCl2", "copper(II) chloride", "Chlorek miedzi(II) - zielony"),
        ("HgCl2", "mercury(II) chloride", "Chlorek rtęci(II) - bardzo trujący!"),
        ("AgCl", "silver chloride", "Chlorek srebra - światłoczuły"),
        ("Na2S", "sodium sulfide", "Siarczek sodu - śmierdzi!"),
        ("FeS", "iron(II) sulfide", "Siarczek żelaza(II)"),
        ("CuS", "copper(II) sulfide", "Siarczek miedzi(II) - czarny"),
        ("PbS", "lead(II) sulfide", "Siarczek ołowiu(II) - galena"),
        ("ZnS", "zinc sulfide", "Siarczek cynku - luminofor"),
        ("Na3PO4", "sodium phosphate", "Fosforan sodu"),
        ("Ca3(PO4)2", "calcium phosphate", "Fosforan wapnia - kości"),
        ("KMnO4", "potassium permanganate", "Nadmanganian potasu - fioletowy"),
        ("K2Cr2O7", "potassium dichromate", "Dichromian potasu - pomarańczowy"),
        ("Na2Cr2O7", "sodium dichromate", "Dichromian sodu"),
        ("CrO3", "chromium trioxide", "Trójtlenek chromu"),
        ("boraks", "borax", "Boraks - czteroboran sodu"),
        ("alaun", "alum", "Ałun potasowy"),
    ],
    
    # ===== GAZY =====
    "Gazy": [
        ("SO2", "sulfur dioxide", "Dwutlenek siarki - drażniący"),
        ("SO3", "sulfur trioxide", "Trójtlenek siarki"),
        ("NO", "nitric oxide", "Tlenek azotu(II)"),
        ("NO2", "nitrogen dioxide", "Dwutlenek azotu - brązowy"),
        ("N2O", "nitrous oxide", "Podtlenek azotu - gaz rozweselający"),
        ("CO", "carbon monoxide", "Tlenek węgla - bardzo trujący!"),
        ("H2S_gaz", "hydrogen sulfide", "Siarkowodór - trujący, śmierdzi!"),
        ("HCl_gaz", "hydrogen chloride", "Chlorowodór gazowy"),
        ("HBr_gaz", "hydrogen bromide", "Bromowodór gazowy"),
        ("F2", "fluorine", "Fluor - bardzo reaktywny!"),
        ("Br2", "bromine", "Brom - brunatna ciecz/para"),
        ("I2", "iodine", "Jod - fioletowe pary"),
        ("O3", "ozone", "Ozon - silny utleniacz"),
        ("Ar", "argon", "Argon - gaz szlachetny"),
        ("He", "helium", "Hel - gaz szlachetny"),
        ("Ne", "neon", "Neon - gaz szlachetny"),
        ("Kr", "krypton", "Krypton - gaz szlachetny"),
        ("Xe", "xenon", "Ksenon - gaz szlachetny"),
        ("PH3", "phosphine", "Fosfina - trująca!"),
        ("AsH3", "arsine", "Arsyna - bardzo trująca!"),
        ("SiH4", "silane", "Silan - palna!"),
        ("CH4", "methane", "Metan - gaz ziemny"),
        ("C2H2", "acetylene", "Acetylen - spawanie"),
        ("C2H4", "ethylene", "Etylen - dojrzewanie owoców"),
        ("C3H8", "propane", "Propan"),
        ("C4H10", "butane", "Butan"),
    ],
    
    # ===== ROZPUSZCZALNIKI =====
    "Rozpuszczalniki": [
        ("woda", "water", "Woda - uniwersalny rozpuszczalnik"),
        ("etanol", "ethanol", "Etanol - alkohol etylowy"),
        ("metanol", "methanol", "Metanol - trujący!"),
        ("propanol", "propanol", "Propanol"),
        ("izopropanol", "isopropanol", "Izopropanol - alkohol izopropylowy"),
        ("butanol", "butanol", "Butanol"),
        ("aceton", "acetone", "Aceton - zmywacz"),
        ("eter_dietylowy", "diethyl ether", "Eter dietylowy - anestetyk"),
        ("THF", "tetrahydrofuran", "Tetrahydrofuran"),
        ("DCM", "dichloromethane", "Dichlorometan"),
        ("chloroform", "chloroform", "Chloroform - CHCl3"),
        ("CCl4", "carbon tetrachloride", "Czterochlorek węgla - trujący!"),
        ("benzen", "benzene", "Benzen - rakotwórczy!"),
        ("toluen", "toluene", "Toluen"),
        ("ksylen", "xylene", "Ksylen"),
        ("heksan", "hexane", "Heksan"),
        ("cykloheksan", "cyclohexane", "Cykloheksan"),
        ("octan_etylu", "ethyl acetate", "Octan etylu - rozpuszczalnik"),
        ("DMSO", "dimethyl sulfoxide", "DMSO - przenika przez skórę!"),
        ("DMF", "dimethylformamide", "DMF - rozpuszczalnik polarny"),
        ("aceton_nitryl", "acetonitrile", "Acetonitryl"),
        ("piperydyna", "piperidine", "Piperydyna - zasada"),
        ("pirydyna", "pyridine", "Pirydyna - zasada"),
        ("dioxan", "dioxane", "Dioksan"),
        ("glikol_etylenowy", "ethylene glycol", "Glikol etylenowy - antyfriz"),
        ("gliceryna", "glycerol", "Gliceryna"),
        ("formamid", "formamide", "Formamid"),
        ("NMP", "n-methylpyrrolidone", "N-metylopirolidon"),
    ],
    
    # ===== ORGANICZNE =====
    "Organiczne": [
        ("formaldehyd", "formaldehyde", "Formaldehyd - konserwant"),
        ("acetaldehyd", "acetaldehyde", "Acetaldehyd"),
        ("benzaldehyd", "benzaldehyde", "Benzaldehyd - zapach migdałów"),
        ("fenol", "phenol", "Fenol - żrący!"),
        ("rezorcyna", "resorcinol", "Rezorcyna"),
        ("hydrochinon", "hydroquinone", "Hydrochinon - wywoływacz"),
        ("anilina", "aniline", "Anilina - barwniki"),
        ("nitrobenzen", "nitrobenzene", "Nitrobenzen - zapach migdałów"),
        ("nitrotoluen", "nitrotoluene", "Nitrotoluen"),
        ("mocznik", "urea", "Mocznik - nawóz"),
        ("tiomocznik", "thiourea", "Tiomocznik"),
        ("sacharoza", "sucrose", "Sacharoza - cukier"),
        ("fruktoza", "fructose", "Fruktoza - cukier owocowy"),
        ("skrobia", "starch", "Skrobia"),
        ("celuloza", "cellulose", "Celuloza"),
        ("kwas_askorbinowy", "ascorbic acid", "Kwas askorbinowy - witamina C"),
        ("nikotyna", "nicotine", "Nikotyna - trująca!"),
        ("chinina", "quinine", "Chinina - lek na malarię"),
        ("morfina", "morphine", "Morfina - narkotyk!"),
        ("strychnina", "strychnine", "Strychnina - trucizna!"),
        ("cyjanek_potasu", "potassium cyanide", "Cyjanek potasu - ŚMIERTELNIE TRUJĄCY!"),
        ("cyjanek_sodu", "sodium cyanide", "Cyjanek sodu - ŚMIERTELNIE TRUJĄCY!"),
        ("nafta", "naphtha", "Nafta"),
        ("parafina", "paraffin", "Parafina"),
        ("wazelina", "petroleum jelly", "Wazelina"),
        ("kwas_pikrynowy", "picric acid", "Kwas pikrynowy - wybuchowy!"),
        ("TNT", "trinitrotoluene", "Trinitrotoluen - wybuchowy!"),
        ("nitrogliceryna", "nitroglycerin", "Nitrogliceryna - wybuchowa!"),
        ("chloral", "chloral", "Chloral - nasenny"),
        ("eter_koronowy", "crown ether", "Eter koronowy 18-crown-6"),
    ],
    
    # ===== WSKAŹNIKI =====
    "Wskaźniki": [
        ("fenoloftaleina", "phenolphthalein", "Fenoloftaleina - różowy w zasadach"),
        ("oranz_metylowy", "methyl orange", "Oranż metylowy"),
        ("czerwien_metylowa", "methyl red", "Czerwień metylowa"),
        ("bleki_bromtymolowy", "bromothymol blue", "Błękit bromotymolowy"),
        ("bleki_tymolowy", "thymol blue", "Błękit tymolowy"),
        ("lakmus", "litmus", "Lakmus - papierek lakmusowy"),
        ("uniwersalny", "universal indicator", "Wskaźnik uniwersalny"),
    ],
    
    # ===== KATALIZATORY =====
    "Katalizatory": [
        ("Pd_C", "palladium on carbon", "Palad na węglu - uwodornienie"),
        ("Pt_C", "platinum on carbon", "Platyna na węglu"),
        ("Ni_Raney", "raney nickel", "Nikiel Raneya"),
        ("Al2O3", "aluminum oxide", "Tlenek glinu - alumina"),
        ("SiO2", "silicon dioxide", "Dwutlenek krzemu - silikażel"),
        ("TiO2", "titanium dioxide", "Dwutlenek tytanu"),
        ("MnO2", "manganese dioxide", "Dwutlenek manganu"),
        ("V2O5", "vanadium pentoxide", "Pięciotlenek wanadu"),
        ("zeolity", "zeolite", "Zeolity - sita molekularne"),
        ("FeCl3_kat", "iron(III) chloride", "Chlorek żelaza(III) - katalizator Friedla-Craftsa"),
        ("AlCl3_kat", "aluminum chloride", "Chlorek glinu - katalizator"),
        ("BF3", "boron trifluoride", "Trójfluorek boru - kwas Lewisa"),
        ("ZnCl2_kat", "zinc chloride", "Chlorek cynku - katalizator"),
    ],
}


def fetch_from_pubchem(compound_name: str) -> dict:
    """Pobierz dane z PubChem API"""
    try:
        # Najpierw znajdź CID
        search_url = f"https://pubchem.ncbi.nlm.nih.gov/rest/pug/compound/name/{compound_name}/cids/JSON"
        response = requests.get(search_url, timeout=10)
        
        if response.status_code != 200:
            return None
            
        data = response.json()
        cid = data.get('IdentifierList', {}).get('CID', [None])[0]
        
        if not cid:
            return None
        
        # Pobierz szczegóły
        props_url = f"https://pubchem.ncbi.nlm.nih.gov/rest/pug/compound/cid/{cid}/property/MolecularFormula,MolecularWeight,CanonicalSMILES,IUPACName/JSON"
        props_response = requests.get(props_url, timeout=10)
        
        if props_response.status_code != 200:
            return None
            
        props_data = props_response.json()
        props = props_data.get('PropertyTable', {}).get('Properties', [{}])[0]
        
        return {
            'cid': cid,
            'formula': props.get('MolecularFormula', ''),
            'smiles': props.get('CanonicalSMILES', ''),
            'weight': props.get('MolecularWeight', 0),
            'iupac': props.get('IUPACName', '')
        }
        
    except Exception as e:
        print(f"    ❌ Błąd: {e}")
        return None


def main():
    print("="*70)
    print("🧪 UZUPEŁNIANIE BAZY ODCZYNNIKÓW - PubChem API")
    print("="*70)
    
    all_reagents = {}
    total = sum(len(compounds) for compounds in COMPOUNDS_TO_FETCH.values())
    current = 0
    found = 0
    failed = []
    
    for category, compounds in COMPOUNDS_TO_FETCH.items():
        print(f"\n📁 {category} ({len(compounds)} związków)")
        print("-"*50)
        
        for key, pubchem_name, description in compounds:
            current += 1
            print(f"  [{current}/{total}] {key}: ", end="", flush=True)
            
            data = fetch_from_pubchem(pubchem_name)
            
            if data:
                all_reagents[key] = {
                    'smiles': data['smiles'],
                    'formula': data['formula'],
                    'description': description,
                    'category': category,
                    'molarMass': data['weight'],
                    'iupac': data['iupac'],
                    'pubchem_cid': data['cid']
                }
                print(f"✅ {data['formula']} | {data['smiles'][:30]}...")
                found += 1
            else:
                print("❌ Nie znaleziono")
                failed.append((key, pubchem_name, category))
            
            # Nie przeciążaj API
            time.sleep(0.3)
    
    # Zapisz wyniki
    output_file = "E:/chemlab-ai-studio/databases/reagents_complete.json"
    with open(output_file, 'w', encoding='utf-8') as f:
        json.dump(all_reagents, f, indent=2, ensure_ascii=False)
    
    print("\n" + "="*70)
    print(f"✅ GOTOWE! Znaleziono: {found}/{total}")
    print(f"📄 Zapisano do: {output_file}")
    
    if failed:
        print(f"\n⚠️  Nie znaleziono ({len(failed)}):")
        for key, name, cat in failed:
            print(f"   - {key} ({name}) [{cat}]")
    
    # Wygeneruj kod TypeScript
    print("\n" + "="*70)
    print("📝 Generuję kod TypeScript...")
    
    ts_output = "E:/chemlab-ai-studio/databases/reagents_typescript.ts"
    with open(ts_output, 'w', encoding='utf-8') as f:
        f.write("// AUTO-GENERATED - Pełna baza odczynników\n")
        f.write("// Wygenerowano przez fill_reagents_database.py\n\n")
        f.write("export const COMPLETE_REAGENTS: Record<string, {\n")
        f.write("  smiles: string;\n")
        f.write("  formula: string;\n")
        f.write("  description: string;\n")
        f.write("  category: string;\n")
        f.write("  molarMass?: number;\n")
        f.write("}> = {\n")
        
        for key, data in all_reagents.items():
            f.write(f"  '{key}': {{\n")
            f.write(f"    smiles: '{data['smiles']}',\n")
            f.write(f"    formula: '{data['formula']}',\n")
            f.write(f"    description: '{data['description']}',\n")
            f.write(f"    category: '{data['category']}',\n")
            if data.get('molarMass'):
                f.write(f"    molarMass: {data['molarMass']},\n")
            f.write(f"  }},\n")
        
        f.write("};\n")
    
    print(f"📄 Kod TypeScript: {ts_output}")
    print("\n🎉 Możesz teraz skopiować zawartość do ReactionLab.tsx!")


if __name__ == "__main__":
    main()
