# AI Texture Layers — Blender Addon

Workspace texturing 3D bertenaga AI: prompt + reference image → layer tekstur di atas model.

## Fitur

- Panel **N sidebar → AI Texture** di 3D Viewport
- Mode **Single** / **Multiview** (4 view konsisten)
- Reference image (bisa lebih dari satu; yang pertama dipakai sebagai input image-to-image)
- **Layer stack**: visibility, opacity, blend mode, urutan, satin/lightness, mask paint
- **Paint mask**: masuk Texture Paint dengan mask layer sebagai canvas
- **Save layer PNG**
- Provider AI: **MOCK** (offline, tanpa API key), **Replicate**, **fal.ai**

## Instal

1. Salin `ai_texture_layers.py` ke:
   `C:\Users\<user>\AppData\Roaming\Blender Foundation\Blender\4.2\scripts\addons\`
2. Di Blender: **Edit → Preferences → Add-ons → Install…** lalu pilih file ini, aktifkan
   (atau jalankan script ini langsung dari Text Editor → Run Script untuk uji cepat).
3. Panel muncul di **N panel → tab AI Texture**.

## Pakai

1. Pilih objek mesh yang sudah punya UV (contoh: `falcon.fbx`).
2. Prefs addon: pilih provider, isi API key bila pakai cloud.
3. Tulis prompt di panel, tambahkan reference image, klik **Generate image**.
4. Tiap hasil jadi layer baru; atur opacity/blend/saturation/lightness.
5. Klik **Paint mask** untuk menghapus bagian tertentu dari layer.
6. **Save layer PNG** untuk export.

## Catatan GPU

Mesin ini memakai AMD Radeon iGPU ~512 MB — **tidak cukup** untuk self-hosted
Stable Diffusion / FLUX. Pakai provider cloud (Replicate / fal.ai), atau mode MOCK
untuk menguji alur layer tanpa biaya.

## Konfigurasi API (contoh Replicate)

- Provider: `Replicate`
- API key: token dari https://replicate.com/account/api-tokens
- Model: `black-forest-labs/flux-kontext-pro` (mendukung `prompt` + `input_image`)

Model lain bisa dicoba dengan mengubah field input di fungsi `replicate_generate()`.
