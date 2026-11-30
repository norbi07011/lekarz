"""
Skrypt do ekstrakcji wiedzy z PDF-ów o krystalizacji.
Tworzy bazę wiedzy w formacie JSON.
"""

import os
import json
import re
from pathlib import Path

try:
    import fitz  # PyMuPDF
except ImportError:
    print("Instaluję PyMuPDF...")
    os.system("pip install pymupdf")
    import fitz

PDF_DIR = Path(r"E:\chemlab-ai-studio\public\databases\pdf")
OUTPUT_DIR = Path(r"E:\chemlab-ai-studio\knowledge")
OUTPUT_DIR.mkdir(exist_ok=True)

def extract_text_from_pdf(pdf_path: Path) -> str:
    """Wyciąga tekst z PDF"""
    try:
        doc = fitz.open(pdf_path)
        text = ""
        for page in doc:
            text += page.get_text()
        doc.close()
        return text
    except Exception as e:
        print(f"Błąd przy {pdf_path.name}: {e}")
        return ""

def extract_all_pdfs():
    """Wyciąga tekst ze wszystkich PDF-ów"""
    results = {}
    
    for pdf_file in PDF_DIR.glob("*.pdf"):
        print(f"📄 Przetwarzam: {pdf_file.name}")
        text = extract_text_from_pdf(pdf_file)
        if text:
            results[pdf_file.name] = {
                "filename": pdf_file.name,
                "text_length": len(text),
                "text_preview": text[:2000],  # Pierwsze 2000 znaków
                "full_text": text
            }
            print(f"   ✅ {len(text)} znaków")
        else:
            print(f"   ❌ Pusty lub błąd")
    
    return results

def search_crystallization_keywords(text: str) -> dict:
    """Szuka kluczowych słów związanych z krystalizacją"""
    keywords = {
        "rozpuszczalność": [],
        "temperatura": [],
        "krystalizacja": [],
        "chłodzenie": [],
        "rozpuszczalnik": [],
        "etanol": [],
        "metanol": [],
        "aceton": [],
        "woda": [],
        "wydajność": [],
        "uzysk": [],
        "kryształy": [],
        "straty": [],
    }
    
    lines = text.split('\n')
    for i, line in enumerate(lines):
        line_lower = line.lower()
        for keyword in keywords:
            if keyword in line_lower:
                # Zapisz linię i kontekst (3 linie przed i po)
                context_start = max(0, i - 2)
                context_end = min(len(lines), i + 3)
                context = '\n'.join(lines[context_start:context_end])
                if len(context) > 20:  # Ignoruj bardzo krótkie
                    keywords[keyword].append({
                        "line": i,
                        "context": context.strip()
                    })
    
    return keywords

def extract_solubility_data(text: str) -> list:
    """Próbuje wyciągnąć dane o rozpuszczalności"""
    patterns = [
        # Wzorzec: "X g/L" lub "X g/100mL"
        r'(\d+[,.]?\d*)\s*(g/L|g/100\s*mL|mg/mL|g/mL)',
        # Wzorzec: rozpuszczalność ... liczba
        r'rozpuszczalność[^\d]*(\d+[,.]?\d*)',
        # Wzorzec z temperaturą
        r'(\d+[,.]?\d*)\s*°?C[^\d]*(\d+[,.]?\d*)\s*(g|mg)',
    ]
    
    results = []
    for pattern in patterns:
        matches = re.findall(pattern, text, re.IGNORECASE)
        if matches:
            results.extend(matches)
    
    return results

def main():
    print("="*60)
    print("📚 EKSTRAKCJA WIEDZY Z PDF-ów O KRYSTALIZACJI")
    print("="*60)
    
    # 1. Wyciągnij tekst ze wszystkich PDF-ów
    all_pdfs = extract_all_pdfs()
    
    # 2. Zapisz surowe teksty
    raw_output = OUTPUT_DIR / "pdf_raw_texts.json"
    with open(raw_output, 'w', encoding='utf-8') as f:
        # Zapisz bez full_text żeby nie było za duży plik
        summary = {k: {
            "filename": v["filename"],
            "text_length": v["text_length"],
            "text_preview": v["text_preview"]
        } for k, v in all_pdfs.items()}
        json.dump(summary, f, ensure_ascii=False, indent=2)
    print(f"\n✅ Zapisano podgląd tekstów: {raw_output}")
    
    # 3. Szukaj słów kluczowych w każdym PDF
    print("\n🔍 Szukam słów kluczowych...")
    all_keywords = {}
    for filename, data in all_pdfs.items():
        keywords = search_crystallization_keywords(data["full_text"])
        # Policz ile znaleziono
        total = sum(len(v) for v in keywords.values())
        if total > 0:
            all_keywords[filename] = {
                "total_matches": total,
                "keywords": keywords
            }
            print(f"   📄 {filename}: {total} dopasowań")
    
    keywords_output = OUTPUT_DIR / "pdf_keywords.json"
    with open(keywords_output, 'w', encoding='utf-8') as f:
        json.dump(all_keywords, f, ensure_ascii=False, indent=2)
    print(f"✅ Zapisano słowa kluczowe: {keywords_output}")
    
    # 4. Zapisz pełne teksty do osobnych plików
    texts_dir = OUTPUT_DIR / "pdf_full_texts"
    texts_dir.mkdir(exist_ok=True)
    for filename, data in all_pdfs.items():
        txt_file = texts_dir / f"{filename}.txt"
        with open(txt_file, 'w', encoding='utf-8') as f:
            f.write(data["full_text"])
    print(f"✅ Zapisano pełne teksty: {texts_dir}")
    
    print("\n" + "="*60)
    print("✅ GOTOWE! Sprawdź folder: knowledge/")
    print("="*60)

if __name__ == "__main__":
    main()
