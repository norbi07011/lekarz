#!/usr/bin/env python3
"""
Lokalny serwer generowania obrazów AI dla ChemLab AI Studio
Używa Stable Diffusion przez HuggingFace Diffusers
RTX 3090 - wystarczy na szybkie generowanie

Uruchom: python local_image_server.py
API: http://localhost:5001/generate
"""

from flask import Flask, request, jsonify, send_file
from flask_cors import CORS
import torch
from diffusers import StableDiffusionPipeline, DPMSolverMultistepScheduler
from PIL import Image
import io
import base64
import os
import time
import hashlib

app = Flask(__name__)
CORS(app)

# Globalny pipeline
pipe = None

# Model - wybierz jeden z poniższych:
# OPCJA 1: runwayml/stable-diffusion-v1-5 - klasyczny, bez logowania (~4GB VRAM)
# OPCJA 2: stabilityai/stable-diffusion-2-1 - lepszy ale wymaga HF token (~5GB)
# OPCJA 3: CompVis/stable-diffusion-v1-4 - najstarszy, bez restrykcji (~4GB)

MODEL_ID = "runwayml/stable-diffusion-v1-5"  # NIE wymaga logowania!

# Alternatywne modele (wymagają HF_TOKEN):
# MODEL_ID = "stabilityai/stable-diffusion-2-1"  # Wymaga zalogowania na HuggingFace
# MODEL_ID = "stabilityai/stable-diffusion-xl-base-1.0"  # Najlepszy, ~12GB VRAM

# Cache dla wygenerowanych obrazów
CACHE_DIR = os.path.join(os.path.dirname(__file__), "generated_images")
os.makedirs(CACHE_DIR, exist_ok=True)

def load_model():
    """Załaduj model Stable Diffusion"""
    global pipe
    
    if pipe is not None:
        return True
    
    print("🔄 Ładowanie modelu Stable Diffusion...")
    print(f"   Model: {MODEL_ID}")
    print(f"   GPU: {torch.cuda.get_device_name(0)}")
    
    try:
        # Załaduj pipeline z optymalizacjami
        pipe = StableDiffusionPipeline.from_pretrained(
            MODEL_ID,
            torch_dtype=torch.float16,  # FP16 dla oszczędności VRAM
            safety_checker=None,  # Wyłącz dla szybkości (to naukowe obrazy)
            requires_safety_checker=False
        )
        
        # Użyj szybszego schedulera
        pipe.scheduler = DPMSolverMultistepScheduler.from_config(pipe.scheduler.config)
        
        # Przenieś na GPU
        pipe = pipe.to("cuda")
        
        # Włącz optymalizacje pamięci
        pipe.enable_attention_slicing()
        
        # xformers jeśli dostępne (znacznie szybsze)
        try:
            pipe.enable_xformers_memory_efficient_attention()
            print("   ✅ xformers włączone")
        except:
            print("   ⚠️ xformers niedostępne (instaluj: pip install xformers)")
        
        print("✅ Model załadowany!")
        return True
        
    except Exception as e:
        print(f"❌ Błąd ładowania modelu: {e}")
        return False

def generate_image(prompt: str, negative_prompt: str = "", 
                   width: int = 512, height: int = 512,
                   steps: int = 20, guidance: float = 7.5,
                   seed: int = None) -> Image.Image:
    """Generuj obraz z promptu"""
    
    if pipe is None:
        if not load_model():
            return None
    
    # Ustaw seed dla powtarzalności
    if seed is None:
        seed = int(time.time() * 1000) % (2**32)
    
    generator = torch.Generator("cuda").manual_seed(seed)
    
    # Domyślny negative prompt dla lepszej jakości
    if not negative_prompt:
        negative_prompt = "blurry, low quality, distorted, ugly, bad anatomy, text, watermark"
    
    # Generuj
    with torch.inference_mode():
        result = pipe(
            prompt=prompt,
            negative_prompt=negative_prompt,
            width=width,
            height=height,
            num_inference_steps=steps,
            guidance_scale=guidance,
            generator=generator
        )
    
    return result.images[0]

@app.route('/health', methods=['GET'])
def health():
    """Sprawdź status serwera"""
    return jsonify({
        "status": "ok",
        "model_loaded": pipe is not None,
        "model_id": MODEL_ID,
        "gpu": torch.cuda.get_device_name(0) if torch.cuda.is_available() else None,
        "vram_total": f"{torch.cuda.get_device_properties(0).total_memory / 1e9:.1f} GB" if torch.cuda.is_available() else None
    })

@app.route('/generate', methods=['POST'])
def generate():
    """
    Generuj obraz
    
    Body JSON:
    {
        "prompt": "opis obrazu",
        "negative_prompt": "czego unikać" (opcjonalne),
        "width": 512,
        "height": 512,
        "steps": 20,
        "guidance": 7.5,
        "seed": 12345 (opcjonalne),
        "format": "base64" | "url" | "file"
    }
    """
    try:
        data = request.get_json()
        prompt = data.get('prompt', '')
        
        if not prompt:
            return jsonify({"error": "Brak promptu"}), 400
        
        negative_prompt = data.get('negative_prompt', '')
        width = min(data.get('width', 512), 1024)  # Max 1024
        height = min(data.get('height', 512), 1024)
        steps = min(data.get('steps', 20), 50)  # Max 50 kroków
        guidance = data.get('guidance', 7.5)
        seed = data.get('seed')
        output_format = data.get('format', 'base64')
        
        print(f"🎨 Generowanie: {prompt[:50]}...")
        start_time = time.time()
        
        # Generuj obraz
        image = generate_image(
            prompt=prompt,
            negative_prompt=negative_prompt,
            width=width,
            height=height,
            steps=steps,
            guidance=guidance,
            seed=seed
        )
        
        if image is None:
            return jsonify({"error": "Błąd generowania obrazu"}), 500
        
        elapsed = time.time() - start_time
        print(f"   ✅ Wygenerowano w {elapsed:.1f}s")
        
        # Zwróć w żądanym formacie
        if output_format == 'base64':
            # Base64 encoded image
            buffer = io.BytesIO()
            image.save(buffer, format='PNG')
            buffer.seek(0)
            img_base64 = base64.b64encode(buffer.getvalue()).decode('utf-8')
            
            return jsonify({
                "success": True,
                "image": f"data:image/png;base64,{img_base64}",
                "width": width,
                "height": height,
                "seed": seed,
                "time": round(elapsed, 2)
            })
            
        elif output_format == 'url':
            # Zapisz do pliku i zwróć URL
            filename = hashlib.md5(f"{prompt}{seed}{time.time()}".encode()).hexdigest()[:16] + ".png"
            filepath = os.path.join(CACHE_DIR, filename)
            image.save(filepath)
            
            return jsonify({
                "success": True,
                "url": f"http://localhost:5001/images/{filename}",
                "filename": filename,
                "width": width,
                "height": height,
                "seed": seed,
                "time": round(elapsed, 2)
            })
            
        else:  # file
            buffer = io.BytesIO()
            image.save(buffer, format='PNG')
            buffer.seek(0)
            return send_file(buffer, mimetype='image/png')
            
    except Exception as e:
        print(f"❌ Błąd: {e}")
        return jsonify({"error": str(e)}), 500

@app.route('/images/<filename>', methods=['GET'])
def get_image(filename):
    """Pobierz zapisany obraz"""
    filepath = os.path.join(CACHE_DIR, filename)
    if os.path.exists(filepath):
        return send_file(filepath, mimetype='image/png')
    return jsonify({"error": "Nie znaleziono obrazu"}), 404

@app.route('/generate/batch', methods=['POST'])
def generate_batch():
    """
    Generuj serię obrazów (dla etapów)
    
    Body JSON:
    {
        "prompts": ["prompt1", "prompt2", ...],
        "width": 512,
        "height": 512,
        "steps": 15
    }
    """
    try:
        data = request.get_json()
        prompts = data.get('prompts', [])
        
        if not prompts:
            return jsonify({"error": "Brak promptów"}), 400
        
        width = min(data.get('width', 512), 768)
        height = min(data.get('height', 512), 768)
        steps = min(data.get('steps', 15), 30)  # Mniej kroków dla serii
        
        print(f"🎨 Generowanie serii {len(prompts)} obrazów...")
        
        images = []
        total_start = time.time()
        
        for i, prompt in enumerate(prompts):
            print(f"   [{i+1}/{len(prompts)}] {prompt[:40]}...")
            
            image = generate_image(
                prompt=prompt,
                width=width,
                height=height,
                steps=steps,
                seed=int(time.time() * 1000 + i) % (2**32)
            )
            
            if image:
                # Konwertuj do base64
                buffer = io.BytesIO()
                image.save(buffer, format='PNG')
                buffer.seek(0)
                img_base64 = base64.b64encode(buffer.getvalue()).decode('utf-8')
                
                images.append({
                    "index": i,
                    "prompt": prompt,
                    "image": f"data:image/png;base64,{img_base64}"
                })
        
        total_time = time.time() - total_start
        print(f"✅ Seria zakończona w {total_time:.1f}s ({total_time/len(prompts):.1f}s/obraz)")
        
        return jsonify({
            "success": True,
            "images": images,
            "count": len(images),
            "total_time": round(total_time, 2),
            "avg_time": round(total_time / len(prompts), 2)
        })
        
    except Exception as e:
        print(f"❌ Błąd: {e}")
        return jsonify({"error": str(e)}), 500

@app.route('/preload', methods=['POST'])
def preload():
    """Załaduj model do pamięci (opcjonalne, automatyczne przy pierwszym użyciu)"""
    success = load_model()
    return jsonify({"success": success, "model": MODEL_ID})

if __name__ == '__main__':
    print("="*60)
    print("🎨 ChemLab AI Studio - Lokalny Generator Obrazów")
    print("="*60)
    print(f"GPU: {torch.cuda.get_device_name(0)}")
    print(f"VRAM: {torch.cuda.get_device_properties(0).total_memory / 1e9:.1f} GB")
    print(f"Model: {MODEL_ID}")
    print("="*60)
    print("API dostępne pod: http://localhost:5002")
    print("  POST /generate - generuj pojedynczy obraz")
    print("  POST /generate/batch - generuj serię obrazów")
    print("  GET /health - status serwera")
    print("="*60)
    
    # Preload modelu przy starcie dla szybszego pierwszego generowania
    load_model()
    
    # Port 5003 - aby nie kolidować z BioLab Server (5002)
    app.run(host='0.0.0.0', port=5003, debug=False)
