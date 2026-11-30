# download_all_images.ps1 – fetch real images for every product
# Run from the project root (Ecom/Ecom) to fill public/images/ with pictures.
# Uses https://picsum.photos/seed/<keyword>/640/480 – free, no API key.

$Keywords = @(
    # Vegetables
    "tomato","carrot","broccoli","spinach","capsicum","cucumber",
    # Fruits
    "apple","banana","strawberry","mango","orange","grapes",
    # Bakery
    "croissant","sourdough","cupcake","cookies","cake","baguette",
    # Honey & Pantry
    "honey","jam","spices","oliveoil","tea","almonds",
    # Pottery (generic placeholder – a single image works for all pottery items)
    "pottery",
    # Sculptures
    "buddha","bust","woodcarving","sculpture","statue","ganesha",
    # Art
    "painting","watercolor","abstract","mandala","canvas","calligraphy",
    # Handicrafts
    "basket","macrame","candle","embroidery","lantern","rug"
)

$ImageDir = "public/images"
if (-not (Test-Path $ImageDir)) {
    New-Item -ItemType Directory -Path $ImageDir | Out-Null
}

foreach ($kw in $Keywords) {
    $url = "https://picsum.photos/seed/${kw}/640/480"
    $outfile = Join-Path $ImageDir "$kw.jpg"
    Write-Host "Downloading image for $kw..."
    try {
        Invoke-WebRequest -Uri $url -OutFile $outfile -Headers @{'User-Agent'='Mozilla/5.0'} -UseBasicParsing -ErrorAction Stop
        Write-Host "Saved to $outfile"
    } catch {
        Write-Warning "Failed to download ${kw}: $_"
    }
}

Write-Host "All done. Images are stored in $ImageDir"
