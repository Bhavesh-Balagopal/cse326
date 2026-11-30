# download_veg_images.ps1 – fetches real‑time images for vegetable products
# Usage: Run this script from the project root (Ecom/Ecom) to populate public/images/ with fresh photos.
# It uses Unsplash's free source endpoint, which returns a random image for a given query.
# No API key required; images are 640×480.

$VegKeywords = @(
    "tomato",
    "carrot",
    "broccoli",
    "spinach",
    "capsicum",
    "cucumber"
)

$ImageDir = "public/images"
if (-not (Test-Path $ImageDir)) {
    New-Item -ItemType Directory -Path $ImageDir | Out-Null
}

foreach ($kw in $VegKeywords) {
    $url = "https://picsum.photos/seed/${kw}/640/480"
    $outfile = Join-Path $ImageDir "$kw.jpg"
    Write-Host "Downloading $kw image..."
    try {
        Invoke-WebRequest -Uri $url -OutFile $outfile -Headers @{'User-Agent'='Mozilla/5.0'} -UseBasicParsing -ErrorAction Stop
        Write-Host "Saved to $outfile"
    } catch {
        Write-Warning "Failed to download ${kw}: $_"
    }
}

Write-Host "All done. Images are stored in $ImageDir"

